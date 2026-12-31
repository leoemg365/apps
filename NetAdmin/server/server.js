import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb, exportFullData, importFullData } from './migrate.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STATIC_DIR = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
};

const db = openDb();

function sendJson(res, status, payload) {
    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Pass',
    });
    res.end(JSON.stringify(payload));
}

function readBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', (chunk) => {
            body += chunk;
            if (body.length > 10 * 1024 * 1024) {
                reject(new Error('Payload demasiado grande'));
                req.destroy();
            }
        });
        req.on('end', () => resolve(body));
        req.on('error', reject);
    });
}

function getAdminPass() {
    const row = db.prepare("SELECT value FROM config WHERE key = 'adminPass'").get();
    return row ? row.value : '';
}

// ===== Tasa BCV (actualización 3 veces al día + caché SQLite + rate limit) =====
const BCV_API_URL = 'https://ve.dolarapi.com/v1/dolares/oficial';
const BCV_SLOTS_HOURS_VE = [8, 13, 18]; // 3 franjas/día (hora Venezuela, America/Caracas)
const BCV_REFRESH_COOLDOWN_MS = 60 * 1000; // Máx. 1 consulta forzada por minuto al API externo
const BCV_MAX_AGE_MS = 8 * 60 * 60 * 1000; // 8h = 3 veces al día
const BCV_IP_WINDOW_MS = 60 * 1000;
const BCV_IP_MAX_REQ = 20;

const bcvIpHits = new Map();
let bcvLastUpstreamAt = 0;
let bcvInFlight = null;

function getConfigVal(key) {
    const row = db.prepare('SELECT value FROM config WHERE key = ?').get(key);
    return row ? row.value : '';
}

function setConfigVal(key, value) {
    db.prepare('INSERT INTO config (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, String(value ?? ''));
}

function getVeDateSlot(date = new Date()) {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Caracas',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        hour12: false,
    }).formatToParts(date);
    const get = (t) => (parts.find((p) => p.type === t) || {}).value || '00';
    const dayKey = `${get('year')}-${get('month')}-${get('day')}`;
    const hour = Number(get('hour')) % 24;
    let slot = '00';
    for (const h of BCV_SLOTS_HOURS_VE) {
        if (hour >= h) slot = String(h).padStart(2, '0');
    }
    return `${dayKey}_${slot}`;
}

function readCachedBcv() {
    const rate = Number(getConfigVal('bcvRate'));
    const updatedAt = getConfigVal('bcvUpdatedAt') || '';
    const sourceDate = getConfigVal('bcvSourceDate') || '';
    const slot = getConfigVal('bcvSlot') || '';
    if (!Number.isFinite(rate) || rate <= 0) return null;
    return { rate, updatedAt, sourceDate, slot, source: 'BCV (DolarApi)' };
}

function isBcvStale(cached) {
    if (!cached) return true;
    const currentSlot = getVeDateSlot();
    if (cached.slot !== currentSlot) return true;
    const age = Date.now() - Date.parse(cached.updatedAt || '');
    return !Number.isFinite(age) || age > BCV_MAX_AGE_MS;
}

function checkBcvIpRateLimit(ip) {
    const now = Date.now();
    const list = (bcvIpHits.get(ip) || []).filter((t) => now - t < BCV_IP_WINDOW_MS);
    if (list.length >= BCV_IP_MAX_REQ) {
        bcvIpHits.set(ip, list);
        const retryAfterSec = Math.max(1, Math.ceil((BCV_IP_WINDOW_MS - (now - list[0])) / 1000));
        return { limited: true, retryAfterSec };
    }
    list.push(now);
    bcvIpHits.set(ip, list);
    return { limited: false, retryAfterSec: 0 };
}

async function fetchBcvFromApi() {
    if (bcvInFlight) return bcvInFlight;
    bcvInFlight = (async () => {
        bcvLastUpstreamAt = Date.now();
        const res = await fetch(BCV_API_URL, {
            headers: { 'Accept': 'application/json' },
            signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) throw new Error(`DolarApi HTTP ${res.status}`);
        const data = await res.json();
        const rate = Number(data?.promedio);
        if (!Number.isFinite(rate) || rate <= 0) throw new Error('Respuesta inválida del API BCV');
        const updatedAt = new Date().toISOString();
        const sourceDate = String(data?.fechaActualizacion || updatedAt);
        const slot = getVeDateSlot();
        setConfigVal('bcvRate', rate.toFixed(2));
        setConfigVal('bcvUpdatedAt', updatedAt);
        setConfigVal('bcvSourceDate', sourceDate);
        setConfigVal('bcvSlot', slot);
        return { rate: Number(rate.toFixed(2)), updatedAt, sourceDate, slot, source: 'BCV (DolarApi)' };
    })();
    try {
        return await bcvInFlight;
    } finally {
        bcvInFlight = null;
    }
}

// Revisa cada 30 min si corresponde actualizar la franja (8:00, 13:00, 18:00 VE)
function scheduleBcvSync() {
    const tick = async () => {
        try {
            const cached = readCachedBcv();
            if (isBcvStale(cached)) {
                await fetchBcvFromApi();
            }
        } catch (err) {
            console.error('BCV sync error:', err.message);
        }
    };
    tick();
    setInterval(tick, 30 * 60 * 1000).unref();
}
scheduleBcvSync();

const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (req.method === 'OPTIONS') {
        res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Pass',
        });
        res.end();
        return;
    }

    if (url.pathname === '/api/health' && req.method === 'GET') {
        sendJson(res, 200, { ok: true, time: new Date().toISOString() });
        return;
    }

    if (url.pathname === '/api/bcv' && req.method === 'GET') {
        const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();
        const ipLimit = checkBcvIpRateLimit(ip);
        if (ipLimit.limited) {
            res.setHeader('Retry-After', String(ipLimit.retryAfterSec));
            sendJson(res, 429, { error: 'Demasiadas consultas. Intenta en unos segundos.', retryAfterSec: ipLimit.retryAfterSec, cached: true, ...readCachedBcv() });
            return;
        }

        const forceRefresh = url.searchParams.get('refresh') === '1';
        let cached = readCachedBcv();

        if (forceRefresh || isBcvStale(cached)) {
            const elapsed = Date.now() - bcvLastUpstreamAt;
            if (bcvLastUpstreamAt > 0 && elapsed < BCV_REFRESH_COOLDOWN_MS) {
                const retryAfterSec = Math.max(1, Math.ceil((BCV_REFRESH_COOLDOWN_MS - elapsed) / 1000));
                if (cached) {
                    res.setHeader('Retry-After', String(retryAfterSec));
                    sendJson(res, forceRefresh ? 429 : 200, { ...cached, cached: true, rateLimited: forceRefresh, retryAfterSec });
                    return;
                }
            }
            try {
                const fresh = await fetchBcvFromApi();
                sendJson(res, 200, { ...fresh, cached: false, rateLimited: false });
                return;
            } catch (err) {
                if (cached) {
                    sendJson(res, 200, { ...cached, cached: true, warning: err.message });
                    return;
                }
                sendJson(res, 502, { error: `No se pudo obtener la tasa BCV: ${err.message}` });
                return;
            }
        }

        sendJson(res, 200, { ...cached, cached: true, rateLimited: false });
        return;
    }

    if (url.pathname === '/api/db' && req.method === 'GET') {
        sendJson(res, 200, exportFullData(db));
        return;
    }

    if (url.pathname === '/api/db' && req.method === 'PUT') {
        const expected = getAdminPass();
        const provided = req.headers['x-admin-pass'] || '';
        if (expected && provided !== expected) {
            sendJson(res, 401, { error: 'No autorizado' });
            return;
        }
        try {
            const raw = await readBody(req);
            const data = JSON.parse(raw);
            importFullData(db, data);
            sendJson(res, 200, { ok: true, savedAt: new Date().toISOString() });
        } catch (err) {
            sendJson(res, 400, { error: err.message });
        }
        return;
    }

    // Serve NetAdmin static files (blocking access to /server)
    let filePath = path.join(STATIC_DIR, url.pathname === '/' ? 'index.html' : url.pathname);
    filePath = path.normalize(filePath);
    if (!filePath.startsWith(STATIC_DIR) || filePath.startsWith(path.join(STATIC_DIR, 'server'))) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }

    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
        return;
    }

    res.writeHead(404);
    res.end('Not Found');
});

server.listen(PORT, HOST, () => {
    console.log(`NetAdmin SQLite server corriendo en http://${HOST}:${PORT}`);
});

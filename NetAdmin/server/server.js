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

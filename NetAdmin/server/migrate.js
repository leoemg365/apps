import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'netadmin.db');
const JSON_PATH = process.env.JSON_PATH || path.resolve(__dirname, '../../db.json');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

export function openDb() {
    const db = new DatabaseSync(DB_PATH);
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA foreign_keys = ON;');
    const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
    db.exec(schema);

    // Non-destructive migration for existing netadmin.db files
    const cols = db.prepare('PRAGMA table_info(response_cards)').all();
    if (!cols.some((c) => c.name === 'variant_group')) {
        db.exec("ALTER TABLE response_cards ADD COLUMN variant_group TEXT NOT NULL DEFAULT '';");
    }
    return db;
}

export function importFullData(db, data) {
    db.exec('BEGIN IMMEDIATE');
    try {
        // Clear existing data in dependency order
        db.exec(`
            DELETE FROM clipboard_cards;
            DELETE FROM clipboard_groups;
            DELETE FROM password_cards;
            DELETE FROM password_groups;
            DELETE FROM response_cards;
            DELETE FROM response_groups;
            DELETE FROM news;
            DELETE FROM electrical_nodes;
            DELETE FROM config;
        `);

        // Config
        const insConfig = db.prepare('INSERT INTO config (key, value) VALUES (?, ?)');
        const cfg = data.config || {};
        for (const [key, value] of Object.entries(cfg)) {
            insConfig.run(key, String(value ?? ''));
        }

        // Clipboard
        const insClipGroup = db.prepare('INSERT INTO clipboard_groups (id, title, sort_order) VALUES (?, ?, ?)');
        const insClipCard = db.prepare('INSERT INTO clipboard_cards (id, group_id, label, content, sort_order) VALUES (?, ?, ?, ?, ?)');
        (data.clipboard || []).forEach((g, gi) => {
            const gid = String(g.id ?? `clip_${gi}`);
            insClipGroup.run(gid, String(g.title ?? ''), gi);
            (g.cards || []).forEach((c, ci) => {
                const cid = String(c.id ?? `${gid}_${ci}`);
                insClipCard.run(cid, gid, String(c.label ?? ''), String(c.content ?? ''), ci);
            });
        });

        // Passwords
        const insPassGroup = db.prepare('INSERT INTO password_groups (id, title, sort_order) VALUES (?, ?, ?)');
        const insPassCard = db.prepare('INSERT INTO password_cards (id, group_id, label, user, pass, sort_order) VALUES (?, ?, ?, ?, ?, ?)');
        (data.passwords || []).forEach((g, gi) => {
            const gid = String(g.id ?? `pass_${gi}`);
            insPassGroup.run(gid, String(g.title ?? ''), gi);
            (g.cards || []).forEach((c, ci) => {
                const cid = String(c.id ?? `${gid}_${ci}`);
                insPassCard.run(cid, gid, String(c.label ?? ''), String(c.user ?? ''), String(c.pass ?? ''), ci);
            });
        });

        // Responses
        const insRespGroup = db.prepare('INSERT INTO response_groups (id, title, sort_order) VALUES (?, ?, ?)');
        const insRespCard = db.prepare('INSERT INTO response_cards (id, group_id, label, content, color, subcat, variant_group, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        (data.responses || []).forEach((g, gi) => {
            const gid = String(g.id ?? `resp_${gi}`);
            insRespGroup.run(gid, String(g.title ?? ''), gi);
            (g.cards || []).forEach((c, ci) => {
                const cid = String(c.id ?? `${gid}_${ci}`);
                insRespCard.run(
                    cid,
                    gid,
                    String(c.label ?? ''),
                    String(c.content ?? ''),
                    String(c.color ?? ''),
                    String(c.subcat ?? ''),
                    String(c.variantGroup ?? c.variant_group ?? ''),
                    ci
                );
            });
        });

        // News
        const insNews = db.prepare('INSERT INTO news (id, title, cat, content, date, sort_order) VALUES (?, ?, ?, ?, ?, ?)');
        (data.news || []).forEach((n, ni) => {
            insNews.run(
                String(n.id ?? `news_${ni}`),
                String(n.title ?? ''),
                String(n.cat ?? ''),
                String(n.content ?? ''),
                String(n.date ?? ''),
                ni
            );
        });

        // Electrical nodes
        const insNode = db.prepare('INSERT OR IGNORE INTO electrical_nodes (name, sort_order) VALUES (?, ?)');
        (data.electricalNodes || []).forEach((name, idx) => {
            insNode.run(String(name), idx);
        });

        db.exec('COMMIT');
    } catch (err) {
        db.exec('ROLLBACK');
        throw err;
    }
}

export function exportFullData(db) {
    const configRows = db.prepare('SELECT key, value FROM config').all();
    const config = {};
    for (const row of configRows) config[row.key] = row.value;

    const clipGroups = db.prepare('SELECT id, title FROM clipboard_groups ORDER BY sort_order, id').all();
    const clipCards = db.prepare('SELECT id, group_id, label, content FROM clipboard_cards ORDER BY sort_order, id').all();
    const clipboard = clipGroups.map((g) => ({
        id: g.id,
        title: g.title,
        cards: clipCards
            .filter((c) => c.group_id === g.id)
            .map((c) => ({ id: c.id, label: c.label, content: c.content })),
    }));

    const passGroups = db.prepare('SELECT id, title FROM password_groups ORDER BY sort_order, id').all();
    const passCards = db.prepare('SELECT id, group_id, label, user, pass FROM password_cards ORDER BY sort_order, id').all();
    const passwords = passGroups.map((g) => ({
        id: g.id,
        title: g.title,
        cards: passCards
            .filter((c) => c.group_id === g.id)
            .map((c) => ({ id: c.id, label: c.label, user: c.user, pass: c.pass })),
    }));

    const respGroups = db.prepare('SELECT id, title FROM response_groups ORDER BY sort_order, id').all();
    const respCards = db.prepare('SELECT id, group_id, label, content, color, subcat, variant_group FROM response_cards ORDER BY sort_order, id').all();
    const responses = respGroups.map((g) => ({
        id: g.id,
        title: g.title,
        cards: respCards
            .filter((c) => c.group_id === g.id)
            .map((c) => ({
                id: c.id,
                label: c.label,
                content: c.content,
                color: c.color,
                subcat: c.subcat,
                variantGroup: c.variant_group || '',
            })),
    }));

    const news = db.prepare('SELECT id, title, cat, content, date FROM news ORDER BY sort_order, id').all();
    const electricalNodes = db.prepare('SELECT name FROM electrical_nodes ORDER BY sort_order, id').all().map((r) => r.name);

    return { config, clipboard, passwords, responses, news, electricalNodes };
}

// Run directly from CLI: node migrate.js
if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const raw = fs.readFileSync(JSON_PATH, 'utf8');
    const data = JSON.parse(raw);
    const db = openDb();
    importFullData(db, data);
    db.close();
    console.log(`Migración completada: ${JSON_PATH} -> ${DB_PATH}`);
    console.log(
        `Resumen: clipboard=${(data.clipboard || []).length}, passwords=${(data.passwords || []).length}, ` +
        `responses=${(data.responses || []).length}, news=${(data.news || []).length}, ` +
        `electricalNodes=${(data.electricalNodes || []).length}`
    );
}

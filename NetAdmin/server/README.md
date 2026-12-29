# NetAdmin — Servidor SQLite (Linux Mint / Node.js)

Servidor ligero en Node.js usando el módulo nativo `node:sqlite` (sin dependencias externas ni `node-gyp`).

## Archivos
- `schema.sql` — Estructura de tablas SQLite equivalente a `db.json`.
- `migrate.js` — Script que importa `../../db.json` hacia `netadmin.db`.
- `server.js` — API REST (`/api/health`, `GET /api/db`, `PUT /api/db`) + archivos estáticos de `NetAdmin`.

## Uso rápido en Linux Mint

```bash
cd NetAdmin/server

# 1. Crear y poblar netadmin.db desde ../../db.json
node migrate.js

# 2. Iniciar el servidor
node server.js
```

El servidor quedará escuchando en `http://0.0.0.0:3000`:
- En tu PC: `http://localhost:3000`
- En tu red local (LAN): `http://IP-DE-TU-PC:3000`

## Mantenerlo siempre encendido (PM2)

```bash
npm install -g pm2
pm2 start server.js --name netadmin-db
pm2 save
pm2 startup
```

## Respaldo diario automático (`cron`)

Ejecuta `crontab -e` y agrega (ajusta las rutas a tu usuario):

```cron
0 3 * * * cp /ruta/a/NetAdmin/server/netadmin.db /ruta/a/respaldos/netadmin-$(date +\%F).db
```

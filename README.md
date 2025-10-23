# Entrega 1 + 2 — Servidor Node.js + Express + Handlebars + Socket.io

## Instalación
```bash
npm install
npm run dev   # o npm start
```

## Uso
- API REST sobre `/api/products` y `/api/carts` (mismos endpoints que en la Entrega 1).
- Vistas:
  - `/` -> home (lista de productos renderizada con Handlebars)
  - `/realtimeproducts` -> vista en tiempo real usando socket.io

## Persistencia
- Archivos JSON en `data/products.json` y `data/carts.json`


const express = require('express');
const exphbs = require('express-handlebars');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

const productsRouter = require('./routes/products.router');
const cartsRouter = require('./routes/carts.router');
const viewsRouter = require('./routes/views.router');
const ProductManager = require('./managers/ProductManager');

const app = express();
const PORT = 8080;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

app.engine('handlebars', exphbs.engine());
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'handlebars');

app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter);
app.use('/', viewsRouter);

const httpServer = http.createServer(app);
const io = new Server(httpServer);

const pm = new ProductManager(path.join(__dirname, '../data/products.json'));

io.on('connection', async (socket) => {
  console.log('Nuevo cliente conectado (socket id:', socket.id, ')');
  socket.emit('products', await pm.getProducts());

  socket.on('newProduct', async (data) => {
    await pm.addProduct(data);
    io.emit('products', await pm.getProducts());
  });

  socket.on('deleteProduct', async (id) => {
    await pm.deleteProduct(id);
    io.emit('products', await pm.getProducts());
  });
});

httpServer.listen(PORT, () => {
  console.log(`Servidor escuchando en puerto ${PORT}`);
});

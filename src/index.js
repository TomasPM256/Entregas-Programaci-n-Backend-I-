const express = require('express');
const exphbs = require('express-handlebars');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');

const productsRouter = require('./routes/products.router');
const cartsRouter = require('./routes/carts.router');
const viewsRouter = require('./routes/views.router');

const ProductModel = require('./src/models/product.model');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.engine('handlebars', exphbs.engine());
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'handlebars');

app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter);
app.use('/', viewsRouter);

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');

    const httpServer = http.createServer(app);
    const io = new Server(httpServer);

    io.on('connection', async (socket) => {
      console.log('Nuevo cliente conectado:', socket.id);

      socket.emit('products', await ProductModel.find().lean());

      socket.on('newProduct', async (productData) => {
        await ProductModel.create(productData);
        io.emit('products', await ProductModel.find().lean());
      });

      socket.on('deleteProduct', async (id) => {
        await ProductModel.findByIdAndDelete(id);
        io.emit('products', await ProductModel.find().lean());
      });
    });

    httpServer.listen(PORT, () => {
      console.log(`Servidor escuchando en puerto ${PORT}`);
    });

  })
  .catch(err => {
    console.error('Error conectando a MongoDB:', err);
  });

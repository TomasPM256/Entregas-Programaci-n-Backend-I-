const express = require('express');
const router = express.Router();
const CartManager = require('../managers/CartManager');
const ProductManager = require('../managers/ProductManager');

const cm = new CartManager();
const pm = new ProductManager();

router.post('/', async (req, res) => {
  try {
    const cart = await cm.createCart();
    res.status(201).json({ status: 'success', cart });
  } catch (err) {
    res.status(500).json({ status: 'error', error: err.message });
  }
});

router.get('/:cid', async (req, res) => {
  try {
    const cart = await cm.getCartById(req.params.cid);
    if (!cart) return res.status(404).json({ status: 'error', error: 'Carrito no encontrado' });
    res.json({ status: 'success', payload: cart });
  } catch (err) {
    res.status(500).json({ status: 'error', error: err.message });
  }
});

router.post('/:cid/product/:pid', async (req, res) => {
  try {
    const product = await pm.getProductById(req.params.pid);
    if (!product) return res.status(404).json({ status: 'error', error: 'Producto no encontrado (en productos)' });

    const updatedCart = await cm.addProductToCart(req.params.cid, req.params.pid);
    if (!updatedCart) return res.status(404).json({ status: 'error', error: 'Carrito no encontrado' });
    res.json({ status: 'success', cart: updatedCart });
  } catch (err) {
    res.status(500).json({ status: 'error', error: err.message });
  }
});

router.delete('/:cid/products/:pid', async (req, res) => {
  try {
    const updated = await cm.deleteProductFromCart(req.params.cid, req.params.pid);
    if (!updated) return res.status(404).json({ status: 'error', error: 'Carrito o producto no encontrado' });
    res.json({ status: 'success', cart: updated });
  } catch (err) {
    res.status(500).json({ status: 'error', error: err.message });
  }
});

router.put('/:cid', async (req, res) => {
  try {
    const productsArray = req.body;
    const updated = await cm.updateCartProducts(req.params.cid, productsArray);
    if (!updated) return res.status(404).json({ status: 'error', error: 'Carrito no encontrado' });
    res.json({ status: 'success', cart: updated });
  } catch (err) {
    res.status(500).json({ status: 'error', error: err.message });
  }
});

router.put('/:cid/products/:pid', async (req, res) => {
  try {
    const { quantity } = req.body;
    if (quantity === undefined) return res.status(400).json({ status: 'error', error: 'Falta quantity en body' });

    const updated = await cm.updateProductQuantity(req.params.cid, req.params.pid, quantity);
    if (!updated) return res.status(404).json({ status: 'error', error: 'Carrito o producto no encontrado' });
    res.json({ status: 'success', cart: updated });
  } catch (err) {
    res.status(500).json({ status: 'error', error: err.message });
  }
});

router.delete('/:cid', async (req, res) => {
  try {
    const emptied = await cm.emptyCart(req.params.cid);
    if (!emptied) return res.status(404).json({ status: 'error', error: 'Carrito no encontrado' });
    res.json({ status: 'success', cart: emptied });
  } catch (err) {
    res.status(500).json({ status: 'error', error: err.message });
  }
});

module.exports = router;

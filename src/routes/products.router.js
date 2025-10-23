const express = require('express');
const router = express.Router();
const ProductManager = require('../managers/ProductManager');
const pm = new ProductManager();

router.get('/', async (req, res) => {
  try {
    const products = await pm.getProducts();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Error leyendo productos', details: err.message });
  }
});

router.get('/:pid', async (req, res) => {
  try {
    const product = await pm.getProductById(req.params.pid);
    if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: 'Error', details: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const body = req.body;
    if (!body.title || !body.price) {
      return res.status(400).json({ error: 'Faltan campos requeridos: title y price' });
    }
    const newProduct = await pm.addProduct(body);
    res.status(201).json(newProduct);
  } catch (err) {
    res.status(500).json({ error: 'Error creando producto', details: err.message });
  }
});

router.put('/:pid', async (req, res) => {
  try {
    const updated = await pm.updateProduct(req.params.pid, req.body);
    if (!updated) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Error actualizando', details: err.message });
  }
});

router.delete('/:pid', async (req, res) => {
  try {
    const deleted = await pm.deleteProduct(req.params.pid);
    if (!deleted) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Error eliminando', details: err.message });
  }
});

module.exports = router;

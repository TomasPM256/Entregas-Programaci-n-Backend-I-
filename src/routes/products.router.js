const express = require('express');
const router = express.Router();
const ProductManager = require('../managers/ProductManager');
const pm = new ProductManager();

router.get('/', async (req, res) => {
  try {
    const { limit = 10, page = 1, sort, query } = req.query;

    const result = await pm.getProducts({ limit, page, sort, query });

    const buildLink = (p) => {
      const base = '/api/products';
      const params = new URLSearchParams();
      if (limit) params.append('limit', limit);
      if (p) params.append('page', p);
      if (sort) params.append('sort', sort);
      if (query) params.append('query', query);
      return `${base}?${params.toString()}`;
    };

    res.json({
      status: 'success',
      payload: result.docs,
      totalPages: result.totalPages,
      prevPage: result.prevPage || null,
      nextPage: result.nextPage || null,
      page: result.page,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevLink: result.hasPrevPage ? buildLink(result.prevPage) : null,
      nextLink: result.hasNextPage ? buildLink(result.nextPage) : null
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error', error: err.message });
  }
});

router.get('/:pid', async (req, res) => {
  try {
    const product = await pm.getProductById(req.params.pid);
    if (!product) return res.status(404).json({ status: 'error', error: 'Producto no encontrado' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ status: 'error', error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const body = req.body;
    if (!body.title || body.price === undefined) {
      return res.status(400).json({ status: 'error', error: 'Faltan campos requeridos: title y price' });
    }
    const newP = await pm.addProduct(body);
    res.status(201).json(newP);
  } catch (err) {
    res.status(500).json({ status: 'error', error: err.message });
  }
});

router.put('/:pid', async (req, res) => {
  try {
    const updated = await pm.updateProduct(req.params.pid, req.body);
    if (!updated) return res.status(404).json({ status: 'error', error: 'Producto no encontrado' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ status: 'error', error: err.message });
  }
});

router.delete('/:pid', async (req, res) => {
  try {
    const deleted = await pm.deleteProduct(req.params.pid);
    if (!deleted) return res.status(404).json({ status: 'error', error: 'Producto no encontrado' });
    res.json({ status: 'success' });
  } catch (err) {
    res.status(500).json({ status: 'error', error: err.message });
  }
});

module.exports = router;


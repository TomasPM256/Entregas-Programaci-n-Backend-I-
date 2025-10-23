const fs = require('fs').promises;
const path = require('path');

class ProductManager {
  constructor(filename = 'data/products.json') {
    this.path = path.resolve(filename);
  }

  async _readFile() {
    try {
      const content = await fs.readFile(this.path, 'utf8');
      return JSON.parse(content || '[]');
    } catch (err) {
      if (err.code === 'ENOENT') return [];
      throw err;
    }
  }

  async _writeFile(data) {
    await fs.mkdir(path.dirname(this.path), { recursive: true });
    await fs.writeFile(this.path, JSON.stringify(data, null, 2));
  }

  _generateId() {
    return `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  }

  async getProducts() {
    return await this._readFile();
  }

  async getProductById(id) {
    const products = await this._readFile();
    return products.find(p => String(p.id) === String(id)) || null;
  }

  async addProduct(productData) {
    const products = await this._readFile();
    const newProduct = {
      id: this._generateId(),
      title: String(productData.title || ''),
      description: String(productData.description || ''),
      code: String(productData.code || ''),
      price: Number(productData.price || 0),
      status: productData.status === undefined ? true : Boolean(productData.status),
      stock: Number(productData.stock || 0),
      category: String(productData.category || ''),
      thumbnails: Array.isArray(productData.thumbnails) ? productData.thumbnails : []
    };
    products.push(newProduct);
    await this._writeFile(products);
    return newProduct;
  }

  async updateProduct(id, updateFields) {
    const products = await this._readFile();
    const idx = products.findIndex(p => String(p.id) === String(id));
    if (idx === -1) return null;
    const { id: _ignore, ...rest } = updateFields;
    products[idx] = { ...products[idx], ...rest };
    await this._writeFile(products);
    return products[idx];
  }

  async deleteProduct(id) {
    const products = await this._readFile();
    const idx = products.findIndex(p => String(p.id) === String(id));
    if (idx === -1) return false;
    products.splice(idx, 1);
    await this._writeFile(products);
    return true;
  }
}

module.exports = ProductManager;

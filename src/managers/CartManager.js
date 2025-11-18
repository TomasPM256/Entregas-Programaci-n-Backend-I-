const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const cartProductSchema = new Schema({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, default: 1 }
}, { _id: false });

const cartSchema = new Schema({
  products: { type: [cartProductSchema], default: [] }
}, { timestamps: true });

const CartModel = mongoose.models.Cart || mongoose.model('Cart', cartSchema);

class CartManager {
  constructor() {
  }

  async createCart() {
    const newCart = await CartModel.create({ products: [] });
    return newCart.toObject();
  }

  async getCartById(id) {
    if (!id) return null;
    return await CartModel.findById(id).populate('products.product').lean();
  }

  async addProductToCart(cartId, productId) {
    const cart = await CartModel.findById(cartId);
    if (!cart) return null;

    const existing = cart.products.find(p => String(p.product) === String(productId));
    if (existing) {
      existing.quantity = Number(existing.quantity || 0) + 1;
    } else {
      cart.products.push({ product: productId, quantity: 1 });
    }
    await cart.save();
    return await CartModel.findById(cartId).populate('products.product').lean();
  }

  async updateCartProducts(cartId, productsArray) {
    const cart = await CartModel.findById(cartId);
    if (!cart) return null;

    cart.products = (productsArray || []).map(p => ({
      product: p.product,
      quantity: Number(p.quantity || 1)
    }));
    await cart.save();
    return await CartModel.findById(cartId).populate('products.product').lean();
  }

  async updateProductQuantity(cartId, productId, quantity) {
    const cart = await CartModel.findById(cartId);
    if (!cart) return null;

    const prod = cart.products.find(p => String(p.product) === String(productId));
    if (!prod) return null;

    prod.quantity = Number(quantity);
    await cart.save();
    return await CartModel.findById(cartId).populate('products.product').lean();
  }

  async deleteProductFromCart(cartId, productId) {
    const cart = await CartModel.findById(cartId);
    if (!cart) return null;

    cart.products = cart.products.filter(p => String(p.product) !== String(productId));
    await cart.save();
    return await CartModel.findById(cartId).populate('products.product').lean();
  }

  async emptyCart(cartId) {
    const cart = await CartModel.findById(cartId);
    if (!cart) return null;
    cart.products = [];
    await cart.save();
    return await CartModel.findById(cartId).lean();
  }
}

module.exports = CartManager;


const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  code: { type: String, default: '' },
  price: { type: Number, required: true, default: 0 },
  status: { type: Boolean, default: true },
  stock: { type: Number, default: 0 },
  category: { type: String, default: '' },
  thumbnails: { type: [String], default: [] }
}, { timestamps: true });

productSchema.plugin(mongoosePaginate);

const ProductModel = mongoose.models.Product || mongoose.model('Product', productSchema);

class ProductManager {
  constructor() {
  }

  async getProducts({ limit = 10, page = 1, sort, query } = {}) {
    const filter = {};

    if (query) {
      if (query === 'true' || query === 'false') {
        filter.status = query === 'true';
      } else {
        filter.category = query;
      }
    }

    let sortOption = {};
    if (sort === 'asc') sortOption = { price: 1 };
    if (sort === 'desc') sortOption = { price: -1 };

    const options = {
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      sort: Object.keys(sortOption).length ? sortOption : undefined,
      lean: true
    };

    const result = await ProductModel.paginate(filter, options);
    return result;
  }

  async getAll() {
    return await ProductModel.find({}).lean();
  }

  async getProductById(id) {
    if (!id) return null;
    return await ProductModel.findById(id).lean();
  }

  async addProduct(productData) {
    const doc = await ProductModel.create(productData);
    return doc.toObject();
  }

  async updateProduct(id, updateFields) {
    const updated = await ProductModel.findByIdAndUpdate(id, updateFields, { new: true }).lean();
    return updated;
  }

  async deleteProduct(id) {
    const res = await ProductModel.findByIdAndDelete(id);
    return res !== null;
  }
}

module.exports = ProductManager;


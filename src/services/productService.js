const Product = require("../models/product");
const HttpError = require("../utils/httpError");

const DUPLICATE_MESSAGE = "This product already exists in the catalogue";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const createProduct = async (data, userId) => {
  try {
    return await Product.create({ ...data, createdBy: userId });
  } catch (error) {
    if (error.code === 11000) throw new HttpError(409, DUPLICATE_MESSAGE);
    throw error;
  }
};

const listProducts = async ({
  search,
  prescriptionClass,
  dosageForm,
  page,
  limit,
}) => {
  const filter = { isActive: true };

  if (prescriptionClass) filter.prescriptionClass = prescriptionClass;
  if (dosageForm) filter.dosageForm = dosageForm;

  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ genericName: regex }, { brandName: regex }];
  }

  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort({ genericName: 1, strength: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

const getProductById = async (id) => {
  const product = await Product.findOne({ _id: id, isActive: true }).lean();
  if (!product) throw new HttpError(404, "Product not found");
  return product;
};

const updateProduct = async (id, data, userId) => {
  try {
    const product = await Product.findByIdAndUpdate(
      id,
      { ...data, updatedBy: userId },
      { new: true, runValidators: true }
    );
    if (!product) throw new HttpError(404, "Product not found");
    return product;
  } catch (error) {
    if (error.code === 11000) throw new HttpError(409, DUPLICATE_MESSAGE);
    throw error;
  }
};

// Soft delete: inventory records reference products, so never hard delete.
const deactivateProduct = async (id, userId) => {
  const product = await Product.findByIdAndUpdate(
    id,
    { isActive: false, updatedBy: userId },
    { new: true }
  );
  if (!product) throw new HttpError(404, "Product not found");
  return product;
};

module.exports = {
  createProduct,
  listProducts,
  getProductById,
  updateProduct,
  deactivateProduct,
};

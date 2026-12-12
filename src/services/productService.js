const Product = require("../models/product");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const createProduct = async (data, userId) => {
  return Product.create({ ...data, createdBy: userId });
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
  return Product.findOne({ _id: id, isActive: true }).lean();
};

const updateProduct = async (id, data, userId) => {
  return Product.findByIdAndUpdate(id, { ...data, updatedBy: userId }, {
    new: true,
    runValidators: true,
  });
};

// Soft delete: inventory records reference products, so never hard delete.
const deactivateProduct = async (id, userId) => {
  return Product.findByIdAndUpdate(
    id,
    { isActive: false, updatedBy: userId },
    { new: true }
  );
};

module.exports = {
  createProduct,
  listProducts,
  getProductById,
  updateProduct,
  deactivateProduct,
};

const Pharmacy = require("../models/pharmacy");
const Product = require("../models/product");
const PharmacyInventory = require("../models/pharmacyInventory");
const InventoryBatch = require("../models/inventoryBatch");
const HttpError = require("../utils/httpError");
const { LOW_STOCK_THRESHOLD } = require("../constants/inventoryConstants");

// The pharmacy owned by the logged-in user (one pharmacy per owner for now).
// Writes also require the pharmacy to be verified and active.
const getOwnPharmacy = async (userId, { requireVerified = false } = {}) => {
  const pharmacy = await Pharmacy.findOne({ owner: userId });
  if (!pharmacy) {
    throw new HttpError(404, "Pharmacy profile not found. Register your pharmacy first");
  }
  if (
    requireVerified &&
    (pharmacy.verificationStatus !== "verified" || !pharmacy.isActive)
  ) {
    throw new HttpError(
      403,
      "Your pharmacy must be verified and active before you can manage listings"
    );
  }
  return pharmacy;
};

// Only returns the listing if it belongs to this pharmacy (ownership check).
const getOwnListing = async (listingId, pharmacyId) => {
  const listing = await PharmacyInventory.findOne({
    _id: listingId,
    pharmacy: pharmacyId,
  });
  if (!listing) throw new HttpError(404, "Listing not found");
  return listing;
};

const stockStatusFor = (quantity) => {
  if (quantity <= 0) return "out_of_stock";
  if (quantity <= LOW_STOCK_THRESHOLD) return "low_stock";
  return "in_stock";
};

// Quantity in unexpired batches, per listing. Expired batches are excluded.
const availableQuantities = async (listingIds) => {
  if (listingIds.length === 0) return new Map();
  const rows = await InventoryBatch.aggregate([
    { $match: { inventory: { $in: listingIds }, expiryDate: { $gt: new Date() } } },
    { $group: { _id: "$inventory", quantity: { $sum: "$quantity" } } },
  ]);
  return new Map(rows.map((row) => [String(row._id), row.quantity]));
};

const touchListing = (listingId) =>
  PharmacyInventory.updateOne({ _id: listingId }, { lastUpdatedAt: new Date() });

const createListing = async (userId, { productId, price }) => {
  const pharmacy = await getOwnPharmacy(userId, { requireVerified: true });

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) throw new HttpError(404, "Product not found in the catalogue");

  try {
    return await PharmacyInventory.create({
      pharmacy: pharmacy._id,
      product: product._id,
      price,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw new HttpError(409, "This product is already in your inventory");
    }
    throw error;
  }
};

const listOwnListings = async (userId, { page, limit }) => {
  const pharmacy = await getOwnPharmacy(userId);
  const filter = { pharmacy: pharmacy._id };

  const [listings, total] = await Promise.all([
    PharmacyInventory.find(filter)
      .populate(
        "product",
        "genericName brandName strength dosageForm packSize manufacturer prescriptionClass"
      )
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    PharmacyInventory.countDocuments(filter),
  ]);

  const quantities = await availableQuantities(listings.map((l) => l._id));
  const items = listings.map((listing) => {
    const availableQuantity = quantities.get(String(listing._id)) || 0;
    return { ...listing, availableQuantity, stockStatus: stockStatusFor(availableQuantity) };
  });

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

const updateListing = async (userId, listingId, data) => {
  const pharmacy = await getOwnPharmacy(userId, { requireVerified: true });
  const listing = await getOwnListing(listingId, pharmacy._id);

  if (data.price !== undefined && data.price !== listing.price) {
    listing.price = data.price;
    listing.lastUpdatedAt = new Date();
  }
  if (data.listingStatus !== undefined) listing.listingStatus = data.listingStatus;

  return listing.save();
};

const addBatch = async (userId, listingId, data) => {
  const pharmacy = await getOwnPharmacy(userId, { requireVerified: true });
  const listing = await getOwnListing(listingId, pharmacy._id);

  let batch;
  try {
    batch = await InventoryBatch.create({ inventory: listing._id, ...data });
  } catch (error) {
    if (error.code === 11000) {
      throw new HttpError(409, "A batch with this number already exists for this listing");
    }
    throw error;
  }

  await touchListing(listing._id);
  return batch;
};

const listBatches = async (userId, listingId) => {
  const pharmacy = await getOwnPharmacy(userId);
  const listing = await getOwnListing(listingId, pharmacy._id);

  const batches = await InventoryBatch.find({ inventory: listing._id })
    .sort({ expiryDate: 1 })
    .lean();
  const now = Date.now();
  return batches.map((batch) => ({ ...batch, isExpired: batch.expiryDate.getTime() <= now }));
};

const updateBatch = async (userId, listingId, batchId, data) => {
  const pharmacy = await getOwnPharmacy(userId, { requireVerified: true });
  const listing = await getOwnListing(listingId, pharmacy._id);

  const batch = await InventoryBatch.findOneAndUpdate(
    { _id: batchId, inventory: listing._id },
    data,
    { new: true, runValidators: true }
  );
  if (!batch) throw new HttpError(404, "Batch not found");

  await touchListing(listing._id);
  return batch;
};

module.exports = {
  createListing,
  listOwnListings,
  updateListing,
  addBatch,
  listBatches,
  updateBatch,
  // exported for the search and comparison modules
  availableQuantities,
  stockStatusFor,
};

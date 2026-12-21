const Pharmacy = require("../models/pharmacy");
const Product = require("../models/product");
const PharmacyInventory = require("../models/pharmacyInventory");
const HttpError = require("../utils/httpError");
const { distanceKm, boundingBox } = require("../utils/geo");
const { availableQuantities, stockStatusFor } = require("./inventoryService");

const MAX_PRODUCT_MATCHES = 200;

const PRODUCT_FIELDS =
  "genericName brandName strength dosageForm packSize manufacturer prescriptionClass nafdacNumber";

// Public pharmacy fields only. Never expose documents, PCN or superintendent details.
const PUBLIC_PHARMACY_FIELDS =
  "pharmacyName address state lga latitude longitude contactNumber email verificationStatus";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const exactIgnoreCase = (value) => new RegExp(`^${escapeRegex(value)}$`, "i");

// Only verified, active pharmacies are ever visible to customers.
const buildPharmacyFilter = ({ state, lga, lat, lng, radiusKm }) => {
  const filter = { verificationStatus: "verified", isActive: true };
  if (state) filter.state = exactIgnoreCase(state);
  if (lga) filter.lga = exactIgnoreCase(lga);
  if (lat !== undefined && lng !== undefined) {
    const box = boundingBox(lat, lng, radiusKm);
    filter.latitude = { $gte: box.minLat, $lte: box.maxLat };
    filter.longitude = { $gte: box.minLng, $lte: box.maxLng };
  }
  return filter;
};

const paginate = (items, page, limit) => ({
  items: items.slice((page - 1) * limit, page * limit),
  pagination: {
    page,
    limit,
    total: items.length,
    totalPages: Math.ceil(items.length / limit),
  },
});

const withDistance = (pharmacy, lat, lng) => {
  if (lat === undefined || lng === undefined) return null;
  if (pharmacy.latitude == null || pharmacy.longitude == null) return null;
  return distanceKm(lat, lng, pharmacy.latitude, pharmacy.longitude);
};

const toPublicPharmacy = (pharmacy) => ({
  id: pharmacy._id,
  name: pharmacy.pharmacyName,
  address: pharmacy.address,
  state: pharmacy.state,
  lga: pharmacy.lga,
  latitude: pharmacy.latitude ?? null,
  longitude: pharmacy.longitude ?? null,
  contactNumber: pharmacy.contactNumber,
  email: pharmacy.email,
  verificationStatus: pharmacy.verificationStatus,
});

// 1. Medicine search: catalogue products matching a name, with how many pharmacies
//    stock each one (unexpired stock only) and the price range.
const searchMedicines = async ({
  q,
  prescriptionClass,
  dosageForm,
  includeUnavailable,
  page,
  limit,
  ...locationFilters
}) => {
  const regex = new RegExp(escapeRegex(q), "i");
  const productFilter = {
    isActive: true,
    $or: [{ genericName: regex }, { brandName: regex }],
  };
  if (prescriptionClass) productFilter.prescriptionClass = prescriptionClass;
  if (dosageForm) productFilter.dosageForm = dosageForm;

  const products = await Product.find(productFilter)
    .select(PRODUCT_FIELDS)
    .limit(MAX_PRODUCT_MATCHES)
    .lean();
  if (products.length === 0) return paginate([], page, limit);

  const pharmacies = await Pharmacy.find(buildPharmacyFilter(locationFilters))
    .select("_id")
    .lean();

  const listings = await PharmacyInventory.find({
    product: { $in: products.map((product) => product._id) },
    pharmacy: { $in: pharmacies.map((pharmacy) => pharmacy._id) },
    listingStatus: "active",
  })
    .select("product pharmacy price")
    .lean();

  const quantities = await availableQuantities(listings.map((listing) => listing._id));

  const statsByProduct = new Map();
  for (const listing of listings) {
    if ((quantities.get(String(listing._id)) || 0) <= 0) continue; // out of stock or all expired
    const key = String(listing.product);
    const stats = statsByProduct.get(key) || {
      pharmacyIds: new Set(),
      lowestPrice: Infinity,
      highestPrice: 0,
    };
    stats.pharmacyIds.add(String(listing.pharmacy));
    stats.lowestPrice = Math.min(stats.lowestPrice, listing.price);
    stats.highestPrice = Math.max(stats.highestPrice, listing.price);
    statsByProduct.set(key, stats);
  }

  let items = products.map((product) => {
    const stats = statsByProduct.get(String(product._id));
    return {
      ...product,
      pharmacyCount: stats ? stats.pharmacyIds.size : 0,
      lowestPrice: stats ? stats.lowestPrice : null,
      highestPrice: stats ? stats.highestPrice : null,
    };
  });

  if (!includeUnavailable) items = items.filter((item) => item.pharmacyCount > 0);

  items.sort(
    (a, b) =>
      b.pharmacyCount - a.pharmacyCount ||
      a.genericName.localeCompare(b.genericName) ||
      a.strength.localeCompare(b.strength)
  );

  return paginate(items, page, limit);
};

// 2. Price comparison for ONE catalogue product, so only equivalent products are compared.
const comparePharmaciesForProduct = async (
  productId,
  { sortBy, page, limit, ...locationFilters }
) => {
  const product = await Product.findOne({ _id: productId, isActive: true })
    .select(PRODUCT_FIELDS)
    .lean();
  if (!product) throw new HttpError(404, "Product not found");

  const { lat, lng, radiusKm } = locationFilters;

  const pharmacies = await Pharmacy.find(buildPharmacyFilter(locationFilters))
    .select(PUBLIC_PHARMACY_FIELDS)
    .lean();
  const pharmacyById = new Map(pharmacies.map((pharmacy) => [String(pharmacy._id), pharmacy]));

  const listings = await PharmacyInventory.find({
    product: product._id,
    pharmacy: { $in: pharmacies.map((pharmacy) => pharmacy._id) },
    listingStatus: "active",
  }).lean();

  const quantities = await availableQuantities(listings.map((listing) => listing._id));

  let rows = [];
  for (const listing of listings) {
    const availableQuantity = quantities.get(String(listing._id)) || 0;
    if (availableQuantity <= 0) continue; // expired or out of stock

    const pharmacy = pharmacyById.get(String(listing.pharmacy));
    const distance = withDistance(pharmacy, lat, lng);
    // With GPS, drop pharmacies without coordinates and those inside the box but outside the circle.
    if (lat !== undefined && (distance === null || distance > radiusKm)) continue;

    rows.push({
      listingId: listing._id,
      pharmacy: toPublicPharmacy(pharmacy),
      price: listing.price,
      availableQuantity,
      stockStatus: stockStatusFor(availableQuantity),
      lastUpdatedAt: listing.lastUpdatedAt,
      distanceKm: distance,
    });
  }

  rows.sort((a, b) =>
    sortBy === "distance"
      ? a.distanceKm - b.distanceKm || a.price - b.price
      : a.price - b.price || (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity)
  );

  const prices = rows.map((row) => row.price);
  const summary = {
    pharmacyCount: rows.length,
    lowestPrice: prices.length ? Math.min(...prices) : null,
    highestPrice: prices.length ? Math.max(...prices) : null,
    averagePrice: prices.length
      ? Math.round((prices.reduce((sum, price) => sum + price, 0) / prices.length) * 100) / 100
      : null,
  };

  return { product, summary, ...paginate(rows, page, limit) };
};

// 3. Pharmacy discovery by GPS and/or State/LGA.
const discoverPharmacies = async ({ page, limit, ...locationFilters }) => {
  const { lat, lng, radiusKm } = locationFilters;

  const pharmacies = await Pharmacy.find(buildPharmacyFilter(locationFilters))
    .select(PUBLIC_PHARMACY_FIELDS)
    .lean();

  let rows = pharmacies.map((pharmacy) => ({
    ...toPublicPharmacy(pharmacy),
    distanceKm: withDistance(pharmacy, lat, lng),
  }));

  if (lat !== undefined) {
    rows = rows.filter((row) => row.distanceKm !== null && row.distanceKm <= radiusKm);
    rows.sort((a, b) => a.distanceKm - b.distanceKm);
  } else {
    rows.sort((a, b) => a.name.localeCompare(b.name));
  }

  return paginate(rows, page, limit);
};

const getPharmacyById = async (id) => {
  if (!/^[0-9a-fA-F]{24}$/.test(id)) throw new HttpError(400, "Invalid pharmacy id");
  const pharmacy = await Pharmacy.findOne({
    _id: id,
    verificationStatus: "verified",
    isActive: true,
  }).select(PUBLIC_PHARMACY_FIELDS).lean();
  if (!pharmacy) throw new HttpError(404, "Pharmacy not found");

  const listings = await PharmacyInventory.find({ pharmacy: pharmacy._id, listingStatus: "active" })
    .populate("product", PRODUCT_FIELDS)
    .sort({ lastUpdatedAt: -1 })
    .lean();
  const quantities = await availableQuantities(listings.map((listing) => listing._id));
  const medicines = listings.flatMap((listing) => {
    const availableQuantity = quantities.get(String(listing._id)) || 0;
    if (availableQuantity <= 0 || !listing.product) return [];
    return [{
      listingId: listing._id,
      product: listing.product,
      price: listing.price,
      availableQuantity,
      stockStatus: stockStatusFor(availableQuantity),
      lastUpdatedAt: listing.lastUpdatedAt,
    }];
  });
  return { pharmacy: toPublicPharmacy(pharmacy), medicines };
};

module.exports = {
  searchMedicines,
  comparePharmaciesForProduct,
  discoverPharmacies,
  getPharmacyById,
};

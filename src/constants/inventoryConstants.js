const LISTING_STATUSES = ["active", "inactive"];

// A listing with this many units (or fewer) in unexpired batches shows as low stock.
// Confirm the threshold with the team / pharmacy adviser.
const LOW_STOCK_THRESHOLD = 10;

module.exports = { LISTING_STATUSES, LOW_STOCK_THRESHOLD };

/**
 * Calculate remaining days and expiry status from an ExpiryDate.
 * Normalizes dates to calendar day boundaries (UTC) to prevent timezone drift.
 *
 * Rules:
 * - Fresh: More than 7 days remaining (daysRemaining > 7)
 * - Expiring Soon: Between 0 and 7 days remaining (0 <= daysRemaining <= 7)
 * - Expired: Expiry date has passed (daysRemaining < 0)
 */
const MS_PER_DAY = 1000 * 60 * 60 * 24;

function getExpiryDetails(expiryDate) {
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

  const exp = new Date(expiryDate);
  const expiryUtc = Date.UTC(exp.getUTCFullYear(), exp.getUTCMonth(), exp.getUTCDate());

  const daysRemaining = Math.round((expiryUtc - todayUtc) / MS_PER_DAY);

  let status = 'Fresh';
  if (daysRemaining < 0) {
    status = 'Expired';
  } else if (daysRemaining <= 7) {
    status = 'Expiring Soon';
  }

  return {
    daysRemaining,
    status,
  };
}

/**
 * Enrich a Mongoose product document or plain object with dynamic expiry fields.
 */
function enrichProductWithExpiry(productDoc) {
  const obj = typeof productDoc.toObject === 'function' ? productDoc.toObject() : { ...productDoc };
  const { daysRemaining, status } = getExpiryDetails(obj.ExpiryDate);
  return {
    ...obj,
    daysRemaining,
    expiryStatus: status,
  };
}

module.exports = {
  getExpiryDetails,
  enrichProductWithExpiry,
};

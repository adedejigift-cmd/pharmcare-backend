// Allowed values for catalogue products.
// Confirm the prescription classes and dosage forms with Product Management / the pharmacy adviser.

const PRESCRIPTION_CLASSES = ["otc", "pharmacy_only", "prescription_only", "controlled", "unclassified"];

const DOSAGE_FORMS = [
  "tablet",
  "capsule",
  "syrup",
  "suspension",
  "injection",
  "cream",
  "ointment",
  "gel",
  "drops",
  "inhaler",
  "suppository",
  "powder",
  "other",
];

module.exports = { PRESCRIPTION_CLASSES, DOSAGE_FORMS };

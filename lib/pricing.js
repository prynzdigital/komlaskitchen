// Shared price math for menu items — legacy flat-price items use a "$14.99"
// string; tiered items use a `sizes` array plus optional protein selection.
//
// Protein add-ons (party trays): each protein is picked on its own, at any portion size,
// independent of the tray size — e.g. a Small tray with Large chicken and Small goat.
// `portions` is [{ name: "Chicken", size: "<one of item.sizes labels>" }].
export function computeUnitPrice(item, { size, protein, portions } = {}) {
  if (item.sizes && item.sizes.length > 0) {
    const sizeObj = item.sizes.find((s) => s.label === size) || item.sizes[0];
    let total = sizeObj.price;
    if (item.proteinAddOns) {
      const picked = portions ?? (protein ? [{ name: protein, size: sizeObj.label }] : []);
      for (const p of picked) {
        const addOn = item.proteinAddOns.find((a) => a.name === p.name);
        if (addOn) total += addOn.prices[p.size] || 0;
      }
    }
    return total;
  }
  return parseFloat(String(item.price).replace(/[^0-9.]/g, "")) || 0;
}

export function formatCurrency(amount) {
  return `$${amount.toFixed(2)}`;
}

// Cart-item selections (base, size, single protein, and/or an
// included-proteins list) rendered as one human-readable string.
// Short portion name for a size label: "Large (Full Tray)" → "Large".
export const portionLabel = (label = "") => String(label).replace(/\s*\(.*\)\s*$/, "") || label;

// Protein add-ons a customer can pick (a zero-priced "No Protein" entry is implied by picking none).
export const pickableProteins = (item) =>
  (item.proteinAddOns || []).filter((a) => Object.values(a.prices || {}).some((v) => Number(v) > 0));

export function describeCartItemSelections(item, separator = " · ") {
  const portions = Array.isArray(item.selectedProteinPortions)
    ? item.selectedProteinPortions.length
      ? item.selectedProteinPortions.map((p) => `${portionLabel(p.size)} ${p.name}`).join(" + ")
      : "No protein"
    : item.selectedProtein;
  const parts = [item.selectedBase, item.selectedSize, portions];
  if (Array.isArray(item.selectedProteins)) {
    parts.push(
      item.selectedProteins.length > 0 ? `with ${item.selectedProteins.join(", ")}` : "no protein"
    );
  }
  return parts.filter(Boolean).join(separator);
}

// Sides, extras and drinks that can be added straight from a dish (single price, no choices).
export const EXTRA_CATEGORIES = ["sides", "beverages"];
export const menuExtras = (items = [], excludeId) =>
  items.filter(
    (m) =>
      EXTRA_CATEGORIES.includes(m.category) &&
      m.id !== excludeId &&
      !m.hidden &&
      m.available !== false &&
      !m.callOnly &&
      !(m.sizes && m.sizes.length) &&
      !m.proteinOptions &&
      !m.proteinAddOns &&
      !m.includedProteins &&
      computeUnitPrice(m) > 0
  );

// Cart line for a single-price extra.
export const extraCartItem = (m, quantity = 1) => ({
  menuItemId: m.id,
  name: m.name,
  image: m.image,
  unitPrice: computeUnitPrice(m),
  quantity,
  selectedSize: null,
  selectedBase: null,
  selectedProtein: null,
});

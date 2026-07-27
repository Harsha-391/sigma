export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function formatPrice(value) {
  const n = Number(value || 0);
  return "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

export function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function discountPercent(price, comparePrice) {
  if (!comparePrice || comparePrice <= price) return 0;
  return Math.round(((comparePrice - price) / comparePrice) * 100);
}

export const PLACEHOLDER_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><rect width="600" height="800" fill="#f1efea"/><text x="50%" y="50%" font-family="serif" font-size="34" fill="#b9b3a8" text-anchor="middle">SIGMA</text></svg>`
  );

export function sanitizeImageUrl(url) {
  if (!url || typeof url !== "string") return null;
  let cleaned = url.trim().replace(/^[~^]+/, "").replace(/[~^]+$/, "").trim();
  if (!cleaned) return null;
  if (cleaned.startsWith("data:")) return cleaned;
  if (cleaned.startsWith("http://") || cleaned.startsWith("https://")) {
    try {
      new URL(cleaned);
      return cleaned;
    } catch {
      return null;
    }
  }
  if (cleaned.startsWith("/")) return cleaned;
  if (/^[a-zA-Z0-9_\-\.\/]+$/.test(cleaned) && !cleaned.includes(":")) {
    return "/" + cleaned;
  }
  return null;
}

export function cleanImageUrls(images) {
  if (!images) return [];
  const list = Array.isArray(images) ? images : [images];
  const result = [];
  for (const item of list) {
    if (!item) continue;
    if (typeof item === "string" && item.includes("~^")) {
      const subItems = item.split("~^").map((s) => s.trim()).filter(Boolean);
      for (const sub of subItems) {
        const valid = sanitizeImageUrl(sub);
        if (valid && !result.includes(valid)) result.push(valid);
      }
    } else {
      const valid = sanitizeImageUrl(item);
      if (valid && !result.includes(valid)) result.push(valid);
    }
  }
  return result;
}


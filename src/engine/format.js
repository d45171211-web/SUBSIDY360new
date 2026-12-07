import { APPLICANTS } from "../data/constants.js";

export const fmtL = (l) => {
  if (l == null) return "Not reported";
  if (l > 0 && l < 1) return `₹${Math.round(l * 100000).toLocaleString("en-IN")}`;
  if (l >= 100) return `₹${(l / 100).toFixed(l % 100 ? 2 : 0)} Cr`;
  return `₹${l % 1 ? l.toFixed(2) : l} lakh`;
};
export const fmtCr = (c) => c == null ? "Not reported" : `₹${c.toLocaleString("en-IN")} Cr`;
export const appLabel = (id) => (APPLICANTS.find(a => a.id === id) || { label: id }).label;

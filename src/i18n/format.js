/**
 * Fills "{name}" placeholders. A template can also be a set of plural forms
 * ({ one, few, many, other }) picked by `vars.count`; non-numeric counts such as
 * "2-3" use "few" when present (Russian), otherwise "other".
 */
export function translate(template, vars = {}, locale = "az") {
  let text = template;

  if (template && typeof template === "object") {
    const count = Number(vars.count);
    const form = Number.isFinite(count)
      ? new Intl.PluralRules(locale).select(count)
      : "few";
    text = template[form] ?? template.other;
  }

  return String(text ?? "").replace(/\{(\w+)\}/g, (match, key) =>
    key in vars ? String(vars[key]) : match,
  );
}

const areaNumber = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  useGrouping: false,
});

// Pin the separator: Node and browsers can use different decimal symbols for "az".
// Stored areas and filter inputs keep their numeric format.
export function formatArea(value, locale = "az") {
  const text = String(value ?? "");
  if (locale !== "az" || !text.trim()) return text;
  const number = Number(text);
  return Number.isFinite(number) ? areaNumber.format(number).replace(".", ",") : text;
}

const azRoomNames = new Map([
  ["Holl", "Hol"],
  ["Zal", "Qonaq otağı"],
  ["Zal + mətbəx", "Qonaq otağı + mətbəx"],
  ["Sanitar qovşağı", "Sanitar qovşaq"],
  ["Sanitar qovşağı 1", "Sanitar qovşaq 1"],
  ["Sanitar qovşağı 2", "Sanitar qovşaq 2"],
]);

// Standardize public room labels for sample and admin-saved apartment plans.
export function formatRoomName(value, locale = "az") {
  return locale === "az" ? azRoomNames.get(value) ?? value : value;
}

// Azerbaijani ordinal suffix: 1-ci, 3-cü, 6-cı, 9-cu, 40-cı, 100-cü …
const unitSuffix = { 1: "ci", 2: "ci", 3: "cü", 4: "cü", 5: "ci", 6: "cı", 7: "ci", 8: "ci", 9: "cu" };
const tensSuffix = { 1: "cu", 2: "ci", 3: "cu", 4: "cı", 5: "ci", 6: "cı", 7: "ci", 8: "ci", 9: "cı" };

export function ordinal(value) {
  const n = Math.abs(Math.trunc(Number(value)));
  if (n % 10) return `${n}-${unitSuffix[n % 10]}`;
  if (n % 100) return `${n}-${tensSuffix[(n % 100) / 10]}`;
  return `${n}-cü`;
}

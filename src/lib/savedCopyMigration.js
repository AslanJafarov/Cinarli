import fs from "node:fs";
import { migrateSavedContent } from "./store.js";
import { isTranslatable } from "./translatable.js";
import { formatRoomName } from "../i18n/format.js";
import ru from "../i18n/translations/ru.js";
import en from "../i18n/translations/en.js";

const manifest = JSON.parse(fs.readFileSync(new URL("../data/migrations/2026-11-27-excel-copy.json", import.meta.url), "utf8"));
const get = (value, path) => path.reduce((item, key) => item?.[key], value);
const set = (value, path, next) => { get(value, path.slice(0, -1))[path.at(-1)] = next; };
const correctBrand = (text) => text.replaceAll("Çınarlı", "Çinarlı");

// Only known legacy wording changes. Unexpected edits stop the migration before any file is written.
export function updateSavedCopy(data, translations = {}) {
  const updated = structuredClone(data);
  const dictionaries = structuredClone(translations);
  const conflicts = [];
  const check = (path, before, after, optional = false) => {
    const current = get(updated, path);
    if (current === undefined || current === after) return;
    if (before.includes(current)) set(updated, path, after);
    else if (!optional) conflicts.push(path.join("."));
  };

  // These card roles guard against assigning identical old descriptions to a reordered card.
  const cardLabels = [
    ["Yeraltı parking", "Yeraltı parkinq"], ["Təhlükəsizlik"],
    ["Uşaq və istirahət məkanları"], ["Həyətin əsas elementi", "Yaşıl sahələr"],
  ];
  updated.advantages?.items?.forEach((item, index) => {
    if (index < cardLabels.length && !cardLabels[index].includes(item.label)) conflicts.push(`advantages.items.${index}.label`);
  });
  for (const edit of manifest.edits) check(edit.path, edit.before, edit.after, edit.optional);

  // The live list has an additional phone entry. Find hours/address by label, not array index.
  for (const item of updated.contactPage?.office?.details ?? []) {
    if (/^İş saatları:?$/.test(item.label)) {
      if (["10:00 - 19:00", "9:00 - 18:00", "09:00–18:00"].includes(item.value)) {
        item.label = "İş saatları:";
        item.value = "09:00–18:00";
      } else conflicts.push("contactPage.office.hours");
    }
    if (/^Ünvan:?$/.test(item.label)) {
      if (["3121 Abay Kunanbayev St, Baku", "Bakı şəhəri, Abay Kunanbayev küçəsi"].includes(item.value)) {
        item.label = "Ünvan:";
        item.value = "Bakı şəhəri, Abay Kunanbayev küçəsi";
      } else conflicts.push("contactPage.office.address");
    }
  }

  const fixBrand = (value, path = []) => {
    if (typeof value === "string") return isTranslatable(value, String(path.at(-1)), path) ? correctBrand(value) : value;
    if (Array.isArray(value)) return value.map((item, index) => fixBrand(item, [...path, index]));
    if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, fixBrand(inner, [...path, key])]));
    return value;
  };
  const branded = fixBrand(updated);
  for (const [locale, terms] of [["ru", ru.apartmentTerms], ["en", en.apartmentTerms]]) {
    const dictionary = dictionaries[locale] ??= {};
    for (const [key, value] of Object.entries({ ...dictionary })) {
      if (typeof value !== "string") continue;
      dictionary[key] = correctBrand(value);
      const correctedKey = correctBrand(key);
      if (correctedKey !== key && !Object.hasOwn(dictionary, correctedKey)) dictionary[correctedKey] = correctBrand(value);
    }
    for (const apartment of branded.apartments ?? []) {
      for (const room of apartment.layout ?? []) {
        const original = room.name;
        const renamed = formatRoomName(original, "az");
        if (renamed !== original && terms[original]) dictionary[renamed] = terms[original];
      }
    }
    Object.assign(dictionary, manifest.translations[locale]);
  }
  for (const apartment of branded.apartments ?? []) {
    for (const room of apartment.layout ?? []) room.name = formatRoomName(room.name, "az");
  }
  if (conflicts.length) throw new Error(`Copy update needs review: ${[...new Set(conflicts)].join(", ")}`);
  return { data: branded, translations: dictionaries };
}

export function applySavedCopyMigration() {
  return migrateSavedContent(manifest.id, updateSavedCopy);
}

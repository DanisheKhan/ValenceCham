export function hasValue(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "object") {
    return Object.values(value).some((v) => hasValue(v));
  }
  return Boolean(value);
}

export function hasItems(list) {
  return Array.isArray(list) && list.length > 0;
}

export function isPublished(record) {
  if (!record) return false;
  return record.status !== "draft";
}

export function isCurrentDoc(doc) {
  if (!doc) return false;
  return isPublished(doc) && !doc.supersededBy && doc.isCurrent !== false;
}

export function getLocalized(field, lang = "pl") {
  if (!field) return "";
  if (typeof field === "string") return field;
  return field[lang] ?? field.en ?? field.pl ?? "";
}

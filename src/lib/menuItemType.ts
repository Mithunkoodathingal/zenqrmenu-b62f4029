const NON_VEG_MARKER = "\u2063\u2060\u200B\u2060\u2063";

export function stripMenuItemTypeMarker(description?: string | null): string {
  if (!description) return "";
  return description.split(NON_VEG_MARKER).join("").trimEnd();
}

export function encodeMenuItemDescription(description: string, isVeg?: boolean): string {
  const cleanDescription = stripMenuItemTypeMarker(description);
  return isVeg === false ? `${cleanDescription}${NON_VEG_MARKER}` : cleanDescription;
}

export function extractMenuItemType(description?: string | null) {
  const rawDescription = description ?? "";
  return {
    description: stripMenuItemTypeMarker(rawDescription),
    isVeg: !rawDescription.includes(NON_VEG_MARKER),
  };
}
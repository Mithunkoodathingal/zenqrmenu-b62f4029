import { beforeEach, describe, it, expect } from "vitest";
import { parseCuisines, isGoogleBusinessUrl } from "@live/lib/restaurantApi";
import { loadDB, saveDB } from "@live/lib/demo/owner/db";
import { ownerPublicMenu } from "@live/lib/demo/owner/routes";

beforeEach(() => localStorage.clear());

describe("restaurant profile rules", () => {
  it("parses comma-separated cuisines without duplicates", () => {
    expect(parseCuisines("Kerala, Chinese , kerala,")).toEqual(["Kerala", "Chinese"]);
  });
  it("trims array entries and ignores invalid values", () => {
    expect(parseCuisines([" Kerala ", "", null, undefined, 42, false, {}, "kerala", " Biryani "])).toEqual(["Kerala", "Biryani"]);
    expect(parseCuisines([{ name: " Chinese " }, { name: null }])).toEqual(["Chinese"]);
  });
  it.each([null, undefined, 42, false, {}])("defaults unsupported cuisine input %j to an empty list", (raw) => {
    expect(parseCuisines(raw)).toEqual([]);
  });
  it.each(["Kerala, Biryani, North Indian, Turkish", [" Kerala ", "Biryani", "North Indian", "Turkish"]])("normalizes saved restaurant cuisines for every branch menu: %j", (raw) => {
    const db = loadDB();
    db.restaurant.cuisines = raw;
    saveDB(db);
    const saved = loadDB();
    expect(saved.tables.length).toBeGreaterThan(0);
    for (const table of saved.tables) {
      const menu = ownerPublicMenu(saved, table.id);
      expect(menu.restaurant.cuisines).toEqual(["Kerala", "Biryani", "North Indian", "Turkish"]);
      expect(menu.branch_id).toBe(table.branch_id);
      expect(menu.items.length).toBeGreaterThan(0);
    }
  });
  it("falls back to cuisine_type when saved cuisines are missing", () => {
    const db = loadDB();
    db.restaurant.cuisines = null;
    db.restaurant.cuisine_type = "Kerala, Biryani";
    const table = db.tables[0];
    if (!table) throw new Error("Expected a demo table");
    expect(ownerPublicMenu(db, table.id).restaurant.cuisines).toEqual(["Kerala", "Biryani"]);
  });
  it("accepts Google Maps share links only", () => {
    expect(isGoogleBusinessUrl("https://maps.app.goo.gl/abc")).toBe(true);
    expect(isGoogleBusinessUrl("https://www.google.com/maps/place/x")).toBe(true);
    expect(isGoogleBusinessUrl("https://evil.com/google.com")).toBe(false);
    expect(isGoogleBusinessUrl("http://maps.app.goo.gl/abc")).toBe(false);
  });
});

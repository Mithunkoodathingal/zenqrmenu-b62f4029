import type { CateringEnquiry, CateringPackage } from "@live/lib/api/catering";
import { loadDB } from "./owner/db";
const PACKAGES = "zen_demo_catering_packages";
const ENQUIRIES = "zen_demo_catering";
function read<T>(key: string, fallback: T): T { try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; } catch { return fallback; } }
export function ownerCateringPackages(id: number): CateringPackage[] {
  const all = read<Record<number, CateringPackage[]>>(PACKAGES, {});
  if (all[id]) return all[id];
  const db = loadDB();
  return [{ id: id * 10 + 1, restaurant: id, name: "Malabar gathering buffet", description: "Biryani, curry, breads and dessert for celebrations.", pricing: "per_guest", price: 420, min_guests: 20, items: db.items.slice(0, 5).map(i => i.name), is_veg: false }];
}
export function savedCateringPackages(id: number): CateringPackage[] | undefined { return read<Record<number, CateringPackage[]>>(PACKAGES, {})[id]; }
export function saveDemoCateringPackage(id: number, body: CateringPackage) {
  if (!body.name.trim() || !Number.isFinite(body.price) || body.price <= 0) throw new Error("Enter a package name and a positive price.");
  const all = read<Record<number, CateringPackage[]>>(PACKAGES, {});
  const rows = all[id] ?? ownerCateringPackages(id);
  const row = { ...body, restaurant: id, id: body.id || Date.now() };
  all[id] = rows.filter(p => p.id !== row.id).concat(row); localStorage.setItem(PACKAGES, JSON.stringify(all)); return row;
}
export function deleteDemoCateringPackage(id: number, packageId: number) {
  const all = read<Record<number, CateringPackage[]>>(PACKAGES, {}); all[id] = (all[id] ?? ownerCateringPackages(id)).filter(p => p.id !== packageId);
  localStorage.setItem(PACKAGES, JSON.stringify(all));
}
export function demoOwnerEnquiries(id: number): CateringEnquiry[] { return read<CateringEnquiry[]>(ENQUIRIES, []).filter(e => e.restaurant === id); }
export function updateDemoEnquiry(id: number, enquiryId: number, body: { status: CateringEnquiry["status"]; quoted_total?: number }) {
  const all = read<CateringEnquiry[]>(ENQUIRIES, []); const row = all.find(e => e.id === enquiryId && e.restaurant === id);
  if (!row) throw new Error("Enquiry not found.");
  const allowed: Record<CateringEnquiry["status"], CateringEnquiry["status"][]> = { requested: ["quoted", "cancelled"], quoted: ["quoted", "confirmed", "cancelled"], confirmed: ["preparing", "cancelled"], preparing: ["completed", "cancelled"], completed: [], cancelled: [] };
  if (!allowed[row.status].includes(body.status)) throw new Error("This enquiry cannot move to that status.");
  if (body.status === "quoted" && (!Number.isFinite(body.quoted_total) || Number(body.quoted_total) <= 0)) throw new Error("Enter a positive quote amount.");
  Object.assign(row, body); localStorage.setItem(ENQUIRIES, JSON.stringify(all)); return row;
}
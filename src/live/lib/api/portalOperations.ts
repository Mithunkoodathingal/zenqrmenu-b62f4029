import { plannedApi, NotAvailableYet } from "./planned";
import { DEMO_ENABLED, demoConfirmHandover } from "@live/lib/demo/demoData";
import { isDemoOwnerSession, loadDB, DEMO_OWNER_RESTAURANT_ID } from "@live/lib/demo/owner/db";
import { getDemoDispatch, selectDemoProvider, startDemoTrip, type DemoDispatch } from "@live/lib/demo/owner/dispatch";
import { demoOwnerEnquiries, saveDemoCateringPackage, deleteDemoCateringPackage, updateDemoEnquiry } from "@live/lib/demo/cateringStore";
import { demoCateringPackages } from "@live/lib/demo/demoData";
import type { CateringPackage, CateringEnquiry } from "./catering";
import { otpApi } from "./otp";
const demo = () => DEMO_ENABLED && isDemoOwnerSession();
const order = (id: number) => { const row = loadDB().orders.find(o => o.id === id); if (!row) throw new Error("Order not found."); return row; };
export const portalOperations = {
  dispatch: (id: number) => demo() ? getDemoDispatch(id) : undefined,
  selectProvider: async (id: number, provider: "own" | "porter", scenario: DemoDispatch["scenario"]) => {
    if (!demo()) throw new NotAvailableYet("Delivery provider orchestration — contract pending");
    selectDemoProvider(order(id), provider, scenario);
  },
  startTrip: async (id: number) => { if (!demo()) throw new NotAvailableYet("Delivery lifecycle — contract pending"); startDemoTrip(order(id)); },
  confirmHandover: async (id: number, code: string) => {
    if (demo()) { const r = demoConfirmHandover(id, code); if (!r.ok) throw new Error(r.message); return; }
    const r = await otpApi.verify({ order_id: id, code });
    if (r.verified !== true) throw new Error(r.message || "The server has not confirmed this code.");
    await otpApi.complete({ order_id: id });
  },
  enquiries: () => demo() ? Promise.resolve(demoOwnerEnquiries(DEMO_OWNER_RESTAURANT_ID)) : plannedApi.ownerCateringEnquiries(),
  packages: () => demo() ? Promise.resolve(demoCateringPackages(DEMO_OWNER_RESTAURANT_ID)) : plannedApi.ownerCateringPackages(),
  savePackage: (p: CateringPackage) => demo() ? Promise.resolve(saveDemoCateringPackage(DEMO_OWNER_RESTAURANT_ID, p)) : plannedApi.saveOwnerCateringPackage(p),
  deletePackage: (id: number) => demo() ? Promise.resolve(deleteDemoCateringPackage(DEMO_OWNER_RESTAURANT_ID, id)) : plannedApi.deleteOwnerCateringPackage(id),
  updateEnquiry: (id: number, b: { status: CateringEnquiry["status"]; quoted_total?: number }) => demo() ? Promise.resolve(updateDemoEnquiry(DEMO_OWNER_RESTAURANT_ID, id, b)) : plannedApi.updateOwnerCateringEnquiry(id, b),
};
import { describe, it, expect } from "vitest";
import { formatServerError } from "@live/lib/api/serverError";
import { toStaffPayload, STAFF_ROLES } from "@live/lib/api/staff";
import { toPartnerPayload, splitName, mapPartner } from "@live/lib/api/deliveryPartners";

describe("server error formatting", () => {
  it("shows Django field errors instead of a status code", () => {
    expect(formatServerError({ first_name: ["This field is required."], employee_id: ["This field is required."] }))
      .toBe("first_name: This field is required.; employee_id: This field is required.");
  });
  it("prefers the message key used by custom views", () => {
    expect(formatServerError({ success: false, message: "Required fields: first_name." })).toBe("Required fields: first_name.");
  });
  it("ignores HTML error pages", () => {
    expect(formatServerError("<html>500</html>", "fallback")).toBe("fallback");
  });
});

describe("staff payload", () => {
  it("only offers roles the backend accepts", () => {
    expect(STAFF_ROLES).not.toContain("kitchen");
    expect(STAFF_ROLES).not.toContain("delivery");
    expect(STAFF_ROLES).toContain("chef");
  });
  it("sends first_name, last_name and an upper-cased employee_id, never name", () => {
    const p = toStaffPayload({ first_name: " Asha ", last_name: "Nair", employee_id: "emp01", phone: "9876543210", role: "chef" });
    expect(p).toEqual({ first_name: "Asha", last_name: "Nair", employee_id: "EMP01", phone: "9876543210", role: "chef" });
    expect(p).not.toHaveProperty("name");
  });
});

describe("delivery partner payload", () => {
  it("maps to backend field names", () => {
    expect(toPartnerPayload({ first_name: "Ravi", last_name: "Kumar", phone: "9000000000", vehicle_type: "scooter", vehicle_number: "ka05xy1234" }))
      .toEqual({ first_name: "Ravi", last_name: "Kumar", phone: "9000000000", vehicle_type: "scooter", vehicle_number: "KA05XY1234" });
  });
  it("splits a full name", () => {
    expect(splitName("Ravi Kumar Das")).toEqual({ first_name: "Ravi", last_name: "Kumar Das" });
  });
  it("reads is_available from the server response", () => {
    expect(mapPartner({ id: 1, first_name: "R", is_active: true, is_available: false }).available).toBe(false);
  });
});

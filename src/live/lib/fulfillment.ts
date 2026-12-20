import { format } from "date-fns";
import { generateSlots, isRestaurantOpen, type WorkingHours } from "./workingHours";
import type { ScheduleChoice } from "@live/components/customer/ScheduledOrderPicker";

export function nextAvailableSlot(hours: WorkingHours, now = new Date()): ScheduleChoice | null {
  for (let i = 0; i < 8; i++) {
    const date = new Date(now); date.setDate(date.getDate() + i);
    const time = generateSlots(hours, date, 30, 30)[0];
    if (time) return { mode: "later", date: format(date, "yyyy-MM-dd"), time };
  }
  return null;
}
export function validSchedule(hours: WorkingHours | null | undefined, choice: ScheduleChoice) {
  if (choice.mode === "asap") return isRestaurantOpen(hours).open;
  if (!choice.date || !choice.time) return false;
  const date = new Date(`${choice.date}T${choice.time}`);
  if (!Number.isFinite(date.getTime()) || date <= new Date()) return false;
  return !hours || generateSlots(hours, date).includes(choice.time);
}
export const tipRecipient = (mode: "pickup" | "delivery") => mode === "delivery" ? "driver" : "restaurant";
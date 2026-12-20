import { SavedAddresses } from "./SavedAddresses";
import { useCart } from "@live/context/CartContext";
import { customerSession, type CustomerAddress } from "@live/lib/api/planned";
import { Link, useLocation } from "@live/router-compat";
import { Textarea } from "@live/components/ui/textarea";
import { Label } from "@live/components/ui/label";
import { useState } from "react";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@live/components/ui/dialog";
import { Button } from "@live/components/ui/button";
import { ScheduledOrderPicker, type ScheduleChoice } from "./ScheduledOrderPicker";
import { isRestaurantOpen, type WorkingHours } from "@live/lib/workingHours";
import { nextAvailableSlot, validSchedule } from "@live/lib/fulfillment";
export function FulfillmentDialog({ open, onClose, mode, hours, onConfirm }: { open: boolean; onClose: () => void; mode: "pickup" | "delivery"; hours?: WorkingHours | null; onConfirm: (v: ScheduleChoice, details: { address: CustomerAddress | null; instructions: string }) => void }) {
  const cart = useCart();
  const location = useLocation();
  const [address, setAddress] = useState(cart.fulfillment?.address ?? null);
  const [instructions, setInstructions] = useState(cart.fulfillment?.instructions ?? "");
  const confirm = (v: ScheduleChoice) => { cart.setFulfillment({ schedule: v, address, instructions }); onConfirm(v, { address, instructions }); };
  const [editing, setEditing] = useState(false);
  const next = hours ? nextAvailableSlot(hours) : null;
  const closed = !!hours && !isRestaurantOpen(hours).open;
  const [value, setValue] = useState<ScheduleChoice>(next ?? { mode: "asap" });
  const label = mode === "pickup" ? "pick-up" : "delivery";
  return <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}><DialogContent className="max-w-md max-h-[85vh] overflow-y-auto"><DialogHeader><DialogTitle>{closed && !editing ? `Next available ${label}` : `${mode === "pickup" ? "Pick-up" : "Delivery"} details`}</DialogTitle></DialogHeader>
    {closed && !editing ? <div className="space-y-4 py-3">{next?.mode === "later" ? <><p className="font-semibold text-primary">{format(new Date(`${next.date}T${next.time}`), "EEE, d MMM · h:mm a")}</p><Button className="w-full" onClick={() => mode === "delivery" ? (setValue(next), setEditing(true)) : confirm(next)}>Start order</Button></> : <p>No available times in the published schedule.</p>}<Button variant="outline" className="w-full" onClick={() => setEditing(true)}>Select another time</Button></div> : <><ScheduledOrderPicker hours={hours} value={value} onChange={setValue} />{mode === "delivery" && <div className="space-y-3"><h3 className="font-medium">Deliver to</h3>{customerSession.get() ? <SavedAddresses selectable selectedId={address?.id ?? null} onSelect={setAddress} /> : <Button variant="outline" asChild><Link to={`/account/login?next=${encodeURIComponent(location.pathname + location.search)}`}>Sign in to choose a delivery address</Link></Button>}<Label htmlFor="dialog-instructions">Delivery instructions</Label><Textarea id="dialog-instructions" value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Gate, landmark or handover instructions" /></div>}<Button disabled={!validSchedule(hours, value) || (mode === "delivery" && (!address || !instructions.trim()))} onClick={() => confirm(value)}>Update {label} details</Button></>}
  </DialogContent></Dialog>;
}
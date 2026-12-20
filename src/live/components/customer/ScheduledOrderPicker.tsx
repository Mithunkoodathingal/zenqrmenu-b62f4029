// ASAP / Schedule Later picker — uses working hours utility to enumerate slots.
import { useMemo, useState } from "react";
import { Calendar as CalendarIcon, Clock, Zap } from "lucide-react";
import { format } from "date-fns";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Calendar } from "@live/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@live/components/ui/popover";
import { cn } from "@live/lib/utils";
import { generateSlots, isRestaurantOpen, type WorkingHours } from "@live/lib/workingHours";

export type ScheduleChoice = { mode: "asap" } | { mode: "later"; date: string; time: string };

interface Props {
  hours?: WorkingHours | null;
  value: ScheduleChoice;
  onChange: (v: ScheduleChoice) => void;
  leadMinutes?: number;
}

export function ScheduledOrderPicker({ hours, value, onChange, leadMinutes = 30 }: Props) {
  const [date, setDate] = useState<Date>(value.mode === "later" ? new Date(value.date) : new Date());

  const slots = useMemo(() => (
    hours ? generateSlots(hours, date, 30, leadMinutes) : []
  ), [hours, date, leadMinutes]);

  return (
    <Card className="p-4 space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button" variant={value.mode === "asap" ? "default" : "outline"}
          disabled={!!hours && !isRestaurantOpen(hours).open}
          onClick={() => onChange({ mode: "asap" })}
          className="justify-start gap-2"
        >
          <Zap className="h-4 w-4" /> ASAP
        </Button>
        <Button
          type="button" variant={value.mode === "later" ? "default" : "outline"}
          onClick={() => onChange({ mode: "later", date: format(date, "yyyy-MM-dd"), time: slots[0] ?? "" })}
          className="justify-start gap-2"
        >
          <Clock className="h-4 w-4" /> Schedule Later
        </Button>
      </div>
      {value.mode === "later" && (
        <div className="space-y-3">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start text-left font-normal">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {format(date, "PPP")}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single" selected={date}
                onSelect={(d) => {
                  if (!d) return;
                  setDate(d);
                  onChange({ mode: "later", date: format(d, "yyyy-MM-dd"), time: "" });
                }}
                disabled={(d) => d < new Date(new Date().setHours(0,0,0,0))}
                initialFocus
                className={cn("p-3 pointer-events-auto")}
              />
            </PopoverContent>
          </Popover>
          <div>
            <div className="text-xs text-muted-foreground mb-1">Available slots</div>
            {slots.length === 0 ? (
              <p className="text-sm text-muted-foreground">No slots available for this date.</p>
            ) : (
              <div className="grid grid-cols-4 gap-2 max-h-40 overflow-auto">
                {slots.map((s) => {
                  const active = value.mode === "later" && value.time === s;
                  return (
                    <Button
                      key={s} type="button"
                      variant={active ? "default" : "outline"}
                      onClick={() => onChange({ mode: "later", date: format(date, "yyyy-MM-dd"), time: s })}
                      className={cn(
                        "text-xs rounded-md border px-2 py-1.5 transition-colors",
                        active ? "bg-primary text-primary-foreground border-primary" : "hover:border-primary/40"
                      )}
                    >{s}</Button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}

import { useState } from "react";
import { Card } from "@live/components/ui/card";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Switch } from "@live/components/ui/switch";
import { Button } from "@live/components/ui/button";
import { Badge } from "@live/components/ui/badge";
import { X, Plus } from "lucide-react";
import {
  DEFAULT_WORKING_HOURS, WEEKDAYS, normalizeWorkingHours, WEEKDAY_LABELS,
  type WorkingHours, type DaySchedule,
} from "@live/lib/workingHours";

interface Props {
  value: WorkingHours | null;
  onChange: (v: WorkingHours) => void;
}

export function WorkingHoursEditor({ value, onChange }: Props) {
  const hours: WorkingHours = normalizeWorkingHours(value) ?? DEFAULT_WORKING_HOURS;
  const [holidayInput, setHolidayInput] = useState("");

  const setDay = (day: keyof WorkingHours, patch: Partial<DaySchedule>) => {
    if (day === "holidays" || day === "timezone") return;
    onChange({ ...hours, [day]: { ...(hours[day] as DaySchedule), ...patch } });
  };

  const addHoliday = () => {
    if (!holidayInput) return;
    if (hours.holidays.includes(holidayInput)) return;
    onChange({ ...hours, holidays: [...hours.holidays, holidayInput].sort() });
    setHolidayInput("");
  };

  return (
    <Card className="p-5 space-y-4">
      <h3 className="font-semibold text-foreground">Weekly Working Hours</h3>
      <div className="space-y-2">
        {WEEKDAYS.map((k) => {
          const d = hours[k];
          return (
            <div key={k} className="grid grid-cols-12 gap-2 items-center">
              <div className="col-span-4 sm:col-span-3 text-sm font-medium">{WEEKDAY_LABELS[k]}</div>
              <div className="col-span-3 sm:col-span-2 flex items-center gap-2">
                <Switch checked={d.open} onCheckedChange={(v) => setDay(k, { open: v })} />
                <span className="text-xs text-muted-foreground">{d.open ? "Open" : "Closed"}</span>
              </div>
              <div className="col-span-5 sm:col-span-7 flex items-center gap-2">
                <Input
                  type="time" value={d.opens}
                  onChange={(e) => setDay(k, { opens: e.target.value })}
                  disabled={!d.open}
                  className="h-9"
                />
                <span className="text-muted-foreground text-xs">to</span>
                <Input
                  type="time" value={d.closes}
                  onChange={(e) => setDay(k, { closes: e.target.value })}
                  disabled={!d.open}
                  className="h-9"
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="pt-3 border-t space-y-2">
        <Label>Holidays</Label>
        <div className="flex gap-2">
          <Input type="date" value={holidayInput} onChange={(e) => setHolidayInput(e.target.value)} className="h-9 max-w-[180px]" />
          <Button type="button" variant="outline" size="sm" onClick={addHoliday}>
            <Plus className="h-3.5 w-3.5 mr-1" /> Add
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {hours.holidays.length === 0 && (
            <span className="text-xs text-muted-foreground">No holidays scheduled.</span>
          )}
          {hours.holidays.map((h) => (
            <Badge key={h} variant="secondary" className="gap-1">
              {h}
              <button
                type="button"
                onClick={() => onChange({ ...hours, holidays: hours.holidays.filter((x) => x !== h) })}
                className="hover:text-destructive"
              ><X className="h-3 w-3" /></button>
            </Badge>
          ))}
        </div>
      </div>
    </Card>
  );
}

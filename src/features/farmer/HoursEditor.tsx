// Collection days and hours (F-05, F-71): the same opening and closing time
// on every chosen day, which is how farms describe rider collection.
import { View } from "react-native";
import { T } from "@/components/design/primitives";
import { SelectField } from "@/components/ui";
import { DayChips } from "@/features/farm/ui";
import { formatHours, formatTime } from "@/lib/hours";

export type Hours = { day: number; opens: string; closes: string }[];

const TIMES = Array.from({ length: 17 }, (_, i) => {
  const hhmm = `${String(i + 5).padStart(2, "0")}:00`; // 5 AM … 9 PM
  return { value: hhmm, label: formatTime(hhmm) };
});

type Props = { value: Hours; onChange: (hours: Hours) => void; error?: string | null };

export function HoursEditor({ value, onChange, error }: Props) {
  const days = value.map((h) => h.day);
  const opens = value[0]?.opens ?? "08:00";
  const closes = value[0]?.closes ?? "17:00";
  const build = (d: number[], o: string, c: string) => d.map((day) => ({ day, opens: o, closes: c }));
  const timeError = value.length > 0 && opens >= closes ? "Closing time must be after opening time." : null;

  return (
    <View style={{ gap: 14 }}>
      <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: 6 }}>
        Collection days
      </T>
      <DayChips value={days} onChange={(d) => onChange(build(d, opens, closes))} />
      {error ? (
        <T size={13} lh={18} color="danger">
          {error}
        </T>
      ) : null}
      <View style={{ flexDirection: "row", gap: 12 }}>
        <View style={{ flex: 1 }}>
          <SelectField label="From" placeholder="Opens" options={TIMES} value={opens} onChange={(o) => onChange(build(days, o, closes))} />
        </View>
        <View style={{ flex: 1 }}>
          <SelectField label="To" placeholder="Closes" options={TIMES} value={closes} onChange={(c) => onChange(build(days, opens, c))} error={timeError} />
        </View>
      </View>
      {value.length > 0 && !timeError ? (
        <T size={14} lh={19} color="secondary">
          {formatHours(value)}
        </T>
      ) : null}
    </View>
  );
}

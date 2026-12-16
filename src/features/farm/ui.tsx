// Building blocks for farmer mode, in the Dec 2026 redesign (067–095): the
// canvas page, 20/700 section heads with an accent link, soft cards, rows with
// a 42pt initial or icon well over an inset rule, underline tabs, and the
// dark illustrated card for the one figure that matters on a screen.
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { Card as DCardBox, NavRow, SectionHead, T, UnderlineTabs } from "@/components/design/primitives";
import { DRight } from "@/components/icons/design";
import { Clock, type IconComponent } from "@/components/icons";
import type { BadgeTone } from "@/components/ui";
import { formatNaira } from "@/lib/money";
import { palettes, statusCard, useScheme, useTheme } from "@/theme/theme";

/** Kept for callers that colour their own screens. */
export const farmColors = {
  get canvas() {
    return palettes.light.canvas;
  },
  get card() {
    return palettes.light.card;
  },
  get hero() {
    return statusCard.surface;
  },
};

/** The page title: an optional eyebrow and the 32pt title, with something on the right. */
export function FarmHeader({ eyebrow, title, right }: { eyebrow?: string; title: string; right?: ReactNode }) {
  return (
    <View style={styles.header}>
      <View style={styles.flex}>
        {eyebrow ? (
          <T size={10} weight={700} lh={13} ls={12} color="accent" style={styles.upper}>
            {eyebrow}
          </T>
        ) : null}
        <T size={32} weight={700} lh={35} ls={-3} accessibilityRole="header" numberOfLines={1}>
          {title}
        </T>
      </View>
      {right}
    </View>
  );
}

/** A section heading (20/700) with an optional accent link ("See all"). */
export function Section({ title, action, onAction, children }: { title: string; action?: string; onAction?: () => void; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <SectionHead title={title} link={action && onAction ? action : undefined} onLink={onAction} />
      {children}
    </View>
  );
}

/** A soft card. */
export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  return (
    <DCardBox tone="soft" border={false} radius={20} onPress={onPress} style={[styles.card, style]}>
      {children}
    </DCardBox>
  );
}

/** The selection-tinted figure card (Expected from Farmkeke, 067): a big amount, a bold line and a quiet one, then figures. */
export function Hero({ label, value, sub, stats, children }: { label: string; value: string; sub?: string; stats?: { label: string; value: string }[]; children?: ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={[styles.hero, { backgroundColor: c.selection }]}>
      <T size={14} weight={500} lh={19} color="secondary">
        {label}
      </T>
      <T size={33} weight={700} lh={38} ls={-3} numberOfLines={1} adjustsFontSizeToFit style={styles.heroValue}>
        {value}
      </T>
      {sub ? (
        <T size={14} lh={19} color="secondary" style={styles.heroSub}>
          {sub}
        </T>
      ) : null}
      {stats && stats.length > 0 ? (
        <View style={[styles.heroStats, { borderTopColor: c.rule }]}>
          {stats.map((s) => (
            <View key={s.label} style={styles.flex}>
              <T size={12} lh={16} color="secondary" numberOfLines={1}>
                {s.label}
              </T>
              <T size={15} weight={700} lh={20} numberOfLines={1}>
                {s.value}
              </T>
            </View>
          ))}
        </View>
      ) : null}
      {children}
    </View>
  );
}

/** A soft tile: an icon over a short label (Add listing, Messages · 3). */
export function Tile({ icon: Icon, value, label, tone = "plain", onPress }: { icon: IconComponent; value: string; label: string; tone?: "plain" | "alert"; onPress?: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={`${label}: ${value}`}
      style={({ pressed }) => [styles.tile, { backgroundColor: tone === "alert" ? c.warning : c.soft, opacity: pressed ? 0.8 : 1 }]}
    >
      <Icon size={22} color={tone === "alert" ? c.gold : c.text} />
      <T size={14} weight={600} lh={19} numberOfLines={1} align="center" style={styles.tileLabel}>
        {value ? `${label} · ${value}` : label}
      </T>
    </Pressable>
  );
}

/** "2h 14m" left to reply, in the accent; amber under 6 hours and red under 2. */
export function Countdown({ until, now }: { until: number; now: number }) {
  useScheme();
  const ms = until - now;
  const h = Math.floor(ms / 3_600_000);
  const m = Math.max(0, Math.floor((ms % 3_600_000) / 60_000));
  const label = ms <= 0 ? "Time's up" : h > 0 ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m`;
  const tone = ms < 2 * 3_600_000 ? "danger" : ms < 6 * 3_600_000 ? "gold" : "accent";
  return (
    <T size={13} weight={600} lh={17} color={tone} accessibilityLabel={ms <= 0 ? "Time's up" : `${label} left to reply`}>
      {label}
    </T>
  );
}

type OrderRowLike = {
  _id: string;
  number: string;
  fulfilment: "delivery" | "pickup";
  summary: string;
  itemCount: number;
  imageUrl: string | null;
  itemsTotalKobo: number;
  placedAt: number;
  respondBy?: number | null;
  consumerFirstName?: string;
  area?: string | null;
};

/** One order: the buyer's initial, "FK-10234 · Adaeze", items · how · amount, and the time left or its status. */
export function FarmOrderRow({ o, now, badge, onPress, showCountdown = false }: { o: OrderRowLike; now: number; badge?: { label: string; tone: BadgeTone }; onPress: () => void; showCountdown?: boolean }) {
  const { c } = useTheme();
  const name = o.consumerFirstName?.trim();
  const how = o.fulfilment === "pickup" ? "Pickup" : o.area ? `Delivery to ${o.area}` : "Delivery";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Order ${o.number}${name ? `, ${name}` : ""}`}
      onPress={onPress}
      style={({ pressed }) => [styles.order, { opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={[styles.initial, { backgroundColor: c.soft }]}>
        <T size={17} weight={600} lh={23} color="accent">
          {(name?.charAt(0) || o.number.slice(-1)).toUpperCase()}
        </T>
      </View>
      <View style={[styles.orderBody, { borderBottomColor: c.rule }]}>
        <View style={styles.flex}>
          <T size={16} weight={600} lh={21} numberOfLines={1}>
            {name ? `${o.number} · ${name}` : o.number}
          </T>
          <T size={13} lh={19} color="secondary" numberOfLines={2} style={styles.orderLine}>
            {`${o.summary}   ·   ${how}   ·   ${formatNaira(o.itemsTotalKobo)}`}
          </T>
        </View>
        <View style={styles.orderRight}>
          {showCountdown && o.respondBy ? (
            <Countdown until={o.respondBy} now={now} />
          ) : badge ? (
            <T size={13} weight={600} lh={17} color={badge.tone === "error" ? "danger" : badge.tone === "pending" ? "gold" : "accent"}>
              {badge.label}
            </T>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

/** A settings row: an icon well, the label with an optional value under it, and a chevron. */
export function LinkRow({ icon, label, value, onPress, last = false }: { icon: IconComponent; label: string; value?: string; onPress: () => void; last?: boolean }) {
  return <NavRow compact icon={icon} title={label} subtitle={value} onPress={onPress} last={last} />;
}

/** A label and an amount on one line ("Farmkeke fee (10%)  −₦1,140"). */
export function MoneyLine({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.moneyLine}>
      <T size={14} weight={strong ? 600 : 400} lh={19} color={strong ? "text" : "secondary"} style={styles.flex}>
        {label}
      </T>
      <T size={strong ? 18 : 15} weight={strong ? 700 : 600} lh={strong ? 24 : 20}>
        {value}
      </T>
    </View>
  );
}

/** Nothing here yet: a soft note with an icon. */
export function EmptyCard({ icon: Icon, title, note }: { icon: IconComponent; title: string; note?: string }) {
  const { c } = useTheme();
  return (
    <View style={[styles.empty, { backgroundColor: c.soft }]}>
      <View style={[styles.emptyIcon, { backgroundColor: c.canvas }]}>
        <Icon size={22} color={c.accent} />
      </View>
      <T size={16} weight={600} lh={21} align="center">
        {title}
      </T>
      {note ? (
        <T size={14} lh={19} color="secondary" align="center">
          {note}
        </T>
      ) : null}
    </View>
  );
}

/** Underline tabs with counts ("New 3"), scrolling when there are many. */
export function TabStrip<K extends string>({ tabs, value, onChange, counts }: { tabs: readonly { key: K; label: string }[]; value: K; onChange: (key: K) => void; counts?: Partial<Record<K, number>> }) {
  return (
    <UnderlineTabs
      tabs={tabs.map((t) => ({ key: t.key, label: counts?.[t.key] ? `${t.label} ${counts[t.key]! > 999 ? "999+" : counts[t.key]}` : t.label }))}
      value={value}
      onChange={onChange}
      scroll={tabs.length > 3}
      style={styles.strip}
    />
  );
}

/** A 44pt round control on the soft surface (bell, message), with an optional dot. */
export function RoundButton({ icon: Icon, label, onPress, dot = false }: { icon: IconComponent; label: string; onPress: () => void; tone?: "white" | "tint"; dot?: boolean }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={6} onPress={onPress} style={({ pressed }) => [styles.round, { backgroundColor: c.soft, opacity: pressed ? 0.7 : 1 }]}>
      <Icon size={21} color={c.text} />
      {dot ? <View style={[styles.roundDot, { backgroundColor: c.accent, borderColor: c.canvas }]} /> : null}
    </Pressable>
  );
}

/** A quiet label over a value, for fact grids ("Buyer  Ada"). */
export function Fact({ label, value, style }: { label: string; value: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.fact, style]}>
      <T size={13} lh={17} color="secondary">
        {label}
      </T>
      <T size={15} weight={600} lh={20} numberOfLines={2}>
        {value}
      </T>
    </View>
  );
}

/** A chevron for rows built by hand. */
export function Chevron() {
  const { c } = useTheme();
  return <DRight size={18} color={c.secondary} />;
}

export { Clock };

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  upper: { textTransform: "uppercase", marginBottom: 10 },
  header: { flexDirection: "row", alignItems: "flex-end", gap: 12, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  section: { gap: 8 },
  card: { padding: 16, gap: 8, overflow: "hidden" },
  hero: { borderRadius: 22, paddingTop: 12, paddingHorizontal: 15, paddingBottom: 18 },
  heroValue: { marginTop: 2 },
  heroSub: { marginTop: 6 },
  heroStats: { flexDirection: "row", gap: 12, marginTop: 14, paddingTop: 12, borderTopWidth: 1 },
  tile: { flex: 1, height: 82, borderRadius: 17, alignItems: "center", paddingTop: 13 },
  tileLabel: { marginTop: 11, paddingHorizontal: 6 },
  order: { flexDirection: "row", alignItems: "center", minHeight: 70 },
  initial: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  orderBody: { flex: 1, marginLeft: 13, alignSelf: "stretch", flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1 },
  orderLine: { marginTop: 3 },
  orderRight: { marginLeft: 12, alignItems: "flex-end" },
  moneyLine: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 41 },
  empty: { alignItems: "center", gap: 6, paddingVertical: 24, paddingHorizontal: 20, borderRadius: 20 },
  emptyIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  strip: { marginHorizontal: 20 },
  round: { width: 45, height: 45, borderRadius: 23, alignItems: "center", justifyContent: "center" },
  roundDot: { position: "absolute", top: 9, right: 10, width: 9, height: 9, borderRadius: 5, borderWidth: 2 },
  fact: { flex: 1, gap: 2, minWidth: "40%" },
  days: { flexDirection: "row", justifyContent: "space-between", gap: 6 },
  day: { flex: 1, height: 40, borderRadius: 12, borderWidth: 1, alignItems: "center", justifyContent: "center" },
});

/** Seven day chips, Monday first (087, 088): action fill when chosen. */
export const WEEK = [
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
  { value: 0, label: "Sun" },
] as const;

export function DayChips({ value, onChange, multiple = true }: { value: number[]; onChange: (days: number[]) => void; multiple?: boolean }) {
  const { c } = useTheme();
  return (
    <View style={styles.days} accessibilityRole={multiple ? undefined : "radiogroup"}>
      {WEEK.map((d) => {
        const on = value.includes(d.value);
        return (
          <Pressable
            key={d.value}
            accessibilityRole={multiple ? "checkbox" : "radio"}
            accessibilityState={{ checked: on }}
            accessibilityLabel={d.label}
            onPress={() => onChange(multiple ? (on ? value.filter((x) => x !== d.value) : [...value, d.value]) : [d.value])}
            style={({ pressed }) => [styles.day, { backgroundColor: on ? c.action : c.canvas, borderColor: on ? c.action : c.rule, opacity: pressed ? 0.8 : 1 }]}
          >
            <T size={13} weight={600} lh={17} color={on ? c.onAction : "text"}>
              {d.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

// Shared pieces of the order screens (017, 030, 031, 106–117, 072): the
// numbered stage list, the illustrated order ticket, item lines and the
// receipt box.
import { Image } from "expo-image";
import { useEffect, type ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { duration, ease } from "@/theme/motion";
import { DArrow, DCheck } from "@/components/icons/design";
import { PressableScale } from "@/components/ui/PressableScale";
import type { ArtworkId } from "@/theme/artwork.generated";
import { statusCard, useTheme } from "@/theme/theme";
import { ArtworkCard } from "./Artwork";
import { Rule, T } from "./primitives";

export type Stage = { title: string; note?: string; state: "done" | "current" | "todo" };

/** When the mark of stage `i` fills in (ms): one after another, all within 400 ms. */
const fillAt = (i: number) => Math.min(120 + i * 70, 400);

/**
 * A stage's mark filling in: the dot grows in, then the line below it draws
 * down to the next stage. Plays once, when the timeline first shows.
 */
function Fill({ i, line, children }: { i: number; line: string | null; children: ReactNode }) {
  const p = useSharedValue(0);
  const stem = useSharedValue(0);
  useEffect(() => {
    const t = { duration: duration.reveal, easing: ease.out, reduceMotion: ReduceMotion.System };
    p.value = withDelay(fillAt(i), withTiming(1, t));
    stem.value = withDelay(fillAt(i) + 60, withTiming(1, t));
    // Plays once, when the timeline first shows
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const dot = useAnimatedStyle(() => ({ opacity: 0.35 + 0.65 * p.value, transform: [{ scale: 0.7 + 0.3 * p.value }] }));
  const drawn = useAnimatedStyle(() => ({ transform: [{ scaleY: stem.value }] }));
  return (
    <>
      <Animated.View style={dot}>{children}</Animated.View>
      {line !== null && (
        <View style={styles.stemTrack}>
          <Animated.View style={[StyleSheet.absoluteFill, styles.stemFill, { backgroundColor: line }, drawn]} />
        </View>
      )}
    </>
  );
}

/** A vertical list of numbered stages: done ones ticked, the current one filled; they fill in one after another. */
export function Stages({ stages, style }: { stages: Stage[]; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return (
    <View style={style} accessibilityRole="list">
      {stages.map((s, i) => {
        const last = i === stages.length - 1;
        const label = `${s.title}${s.note ? `, ${s.note}` : ""}${s.state === "done" ? ", done" : s.state === "current" ? ", now" : ""}`;
        return (
          <View key={`${s.title}-${i}`} style={styles.stage} accessible accessibilityLabel={label}>
            <View style={styles.mark}>
              {s.state === "todo" ? (
                <>
                  <View style={[styles.dot, { backgroundColor: c.soft }]}>
                    <T size={12} weight={700} lh={16} color="secondary">
                      {String(i + 1)}
                    </T>
                  </View>
                  {!last && <View style={[styles.stem, { backgroundColor: c.rule }]} />}
                </>
              ) : (
                <Fill i={i} line={last ? null : s.state === "done" ? c.accent : c.rule}>
                  <View style={[styles.dot, { backgroundColor: s.state === "done" ? c.selection : c.action }]}>
                    {s.state === "done" ? (
                      <DCheck size={18} color={c.accent} strokeWidth={2} />
                    ) : (
                      <T size={12} weight={700} lh={16} color={c.onAction}>
                        {String(i + 1)}
                      </T>
                    )}
                  </View>
                </Fill>
              )}
            </View>
            <View style={styles.stageText}>
              <T size={16} weight={600} lh={21}>
                {s.title}
              </T>
              {s.note ? (
                <T size={13} lh={17} color="secondary" style={styles.note}>
                  {s.note}
                </T>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

/**
 * The illustrated order ticket: the dark status card with its artwork, an
 * eyebrow and the status title, then the adjoining lower section with a line
 * of detail and an optional lime action.
 */
export function OrderTicket({
  art,
  eyebrow,
  title,
  detail,
  action,
  children,
  style,
}: {
  art: ArtworkId;
  eyebrow: string;
  title: string;
  detail?: string;
  action?: { label: string; onPress: () => void; loading?: boolean };
  /** Extra content in the lower section (a code, a second action). */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <ArtworkCard id={art} style={style}>
      <View style={styles.top}>
        <T size={10} weight={700} lh={13} ls={12} color={statusCard.accent} style={styles.eyebrow}>
          {eyebrow.toUpperCase()}
        </T>
        <T size={27} weight={700} lh={30} ls={-3} color="#FFFFFF" numberOfLines={2} accessibilityRole="header" style={styles.title}>
          {title}
        </T>
      </View>
      {detail !== undefined || action !== undefined || children !== undefined ? (
        <View style={styles.lower}>
          {detail ? (
            <T size={14} lh={21} color={statusCard.text}>
              {detail}
            </T>
          ) : null}
          {children}
          {action ? (
            <PressableScale accessibilityRole="button" accessibilityLabel={action.label} onPress={action.onPress} disabled={action.loading} style={styles.action}>
              <T size={15} weight={600} lh={20} color="#1E3B16">
                {action.label}
              </T>
              <View style={styles.arrow}>
                <DArrow size={20} color="#1E3B16" />
              </View>
            </PressableScale>
          ) : null}
        </View>
      ) : null}
    </ArtworkCard>
  );
}

/** An item line: the 86pt photo, name and price, the quantity, and a rule. */
export function ItemLine({
  name,
  detail,
  price,
  imageUrl,
  last = false,
  trailing,
}: {
  name: string;
  detail: string;
  price: string;
  imageUrl?: string | null;
  last?: boolean;
  /** Under the price, beside the detail (a "Select" link on 034). */
  trailing?: ReactNode;
}) {
  const { c } = useTheme();
  return (
    <View style={styles.item}>
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={[styles.thumb, { backgroundColor: c.soft }]} contentFit="cover" />
      ) : (
        <View style={[styles.thumb, { backgroundColor: c.soft }]} />
      )}
      <View style={styles.itemText}>
        <View style={styles.itemRow}>
          <T size={16} weight={600} lh={21} numberOfLines={1} style={styles.flex}>
            {name}
          </T>
          <T size={15} weight={700} lh={20}>
            {price}
          </T>
        </View>
        <View style={styles.itemRow}>
          <T size={14} lh={19} color="secondary" style={[styles.itemDetail, styles.flex]}>
            {detail}
          </T>
          {trailing}
        </View>
      </View>
      {!last && <Rule style={styles.itemRule} />}
    </View>
  );
}

/** The soft receipt box: label and amount rows split by rules; the last row can be the bold total. */
export function Receipt({ rows, style, dense = false }: { rows: { label: string; value: string; total?: boolean }[]; style?: StyleProp<ViewStyle>; /** 42pt rows in a padded box (035, 042, 053, 064) instead of 50pt. */ dense?: boolean }) {
  const { c } = useTheme();
  return (
    <View style={[styles.receipt, { backgroundColor: c.soft }, dense && styles.receiptDense, style]}>
      {rows.map((r, i) => (
        <View key={r.label}>
          {i > 0 && <View style={[styles.receiptRule, { backgroundColor: c.rule }]} />}
          <View style={[styles.receiptRow, dense && styles.receiptRowDense]}>
            <T size={14} weight={r.total ? 600 : 400} lh={19} color={r.total ? "text" : "secondary"} style={styles.flex}>
              {r.label}
            </T>
            <T size={r.total ? 18 : 15} weight={r.total ? 700 : 600} lh={r.total ? 24 : 20}>
              {r.value}
            </T>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  stage: { flexDirection: "row", gap: 18, minHeight: 64 },
  mark: { width: 38, alignItems: "center", paddingTop: 1 },
  dot: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  stem: { width: 2, flex: 1, marginTop: 1 },
  stemTrack: { width: 2, flex: 1, marginTop: 1 },
  // Draws down from the top as the stage fills in
  stemFill: { transformOrigin: "top" },
  stageText: { flex: 1, paddingBottom: 10 },
  note: { marginTop: 2 },
  top: { height: 126, paddingHorizontal: 20 },
  eyebrow: { marginTop: 20 },
  title: { marginTop: 17, marginLeft: -1, maxWidth: 300 },
  lower: { backgroundColor: "#193B2B", paddingTop: 15, paddingHorizontal: 20, paddingBottom: 18, gap: 16 },
  action: { height: 48, borderRadius: 17, backgroundColor: "#A9D654", alignItems: "center", justifyContent: "center", marginHorizontal: -2 },
  arrow: { position: "absolute", right: 20 },
  item: { minHeight: 108, flexDirection: "row", alignItems: "center", gap: 16 },
  thumb: { width: 86, height: 86, borderRadius: 18 },
  itemText: { flex: 1, minWidth: 0 },
  itemRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  itemDetail: { marginTop: 8 },
  itemRule: { position: "absolute", left: 102, right: 0, bottom: 0 },
  receipt: { borderRadius: 17, paddingHorizontal: 16 },
  receiptRow: { minHeight: 50, flexDirection: "row", alignItems: "center" },
  receiptRule: { height: 1 },
  receiptDense: { paddingVertical: 9 },
  receiptRowDense: { minHeight: 41 },
});

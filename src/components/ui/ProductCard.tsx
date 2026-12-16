// Product tile (designs 014, 015, 019, 021, 024): the photo in a 20pt
// rounded frame with the save heart on it, then the name, "Per unit ·
// Delivery", the price, and the round add button on the right of the text.
// Two columns with a 14pt gap where the screen allows.
import { Image } from "expo-image";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { T } from "@/components/design/primitives";
import { DPlus } from "@/components/icons/design";
import { formatNaira } from "@/lib/money";
import { useTheme } from "@/theme/theme";
import { PressableScale } from "./PressableScale";
import { Skeleton } from "./Skeleton";

type Props = {
  name: string;
  priceKobo: number;
  /** e.g. "basket" → "Per basket" */
  unit: string;
  imageUrl?: string | null;
  /** 188 on the 430pt frame */
  width?: number;
  // Without a handler the card (or its add button) is drawn but doesn't respond.
  onPress?: () => void;
  onAdd?: () => void;
  /** Kept for three-across grids; the card scales with its width. */
  compact?: boolean;
  soldOut?: boolean;
  freshness?: string | null;
  delivery?: boolean;
  pickup?: boolean;
  /** The save heart, top right of the photo. */
  heart?: ReactNode;
};

/** The fulfilment words after the unit. */
function how(delivery?: boolean, pickup?: boolean) {
  if (delivery && pickup) return "Delivery";
  if (delivery) return "Delivery";
  if (pickup) return "Pickup";
  return null;
}

export function ProductCard({ name, priceKobo, unit, imageUrl, width = 188, onPress, onAdd, soldOut, delivery, pickup, heart }: Props) {
  const { c } = useTheme();
  const price = formatNaira(priceKobo);
  const k = width / 188;
  const photo = Math.round(154 * k);
  const meta = [`Per ${unit}`, how(delivery, pickup)].filter(Boolean).join("  ·  ");
  // The card's tap area and its heart and add buttons are siblings, so no
  // button sits inside another (web) and each keeps its own action.
  return (
    <View style={{ width }}>
      <PressableScale
        accessibilityRole={onPress ? "button" : undefined}
        accessibilityLabel={`${name}, ${price} per ${unit}${soldOut ? ", sold out" : ""}`}
        disabled={onPress === undefined}
        onPress={onPress}
      >
        <View style={[styles.photo, { height: photo, backgroundColor: c.soft }]}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={[StyleSheet.absoluteFill, soldOut && styles.soldOutImage]} contentFit="cover" transition={150} />
          ) : null}
          {soldOut ? (
            <View style={[styles.soldOut, { backgroundColor: c.card }]}>
              <T size={11} weight={700} lh={14} color="secondary">
                Sold out
              </T>
            </View>
          ) : null}
        </View>
        <View style={styles.text}>
          <T size={16} weight={600} lh={21} numberOfLines={1} maxFontSizeMultiplier={1.3} style={styles.name}>
            {name}
          </T>
          <T size={12} lh={16} color="secondary" numberOfLines={1} maxFontSizeMultiplier={1.3} style={[styles.meta, styles.name]}>
            {meta}
          </T>
          <T size={18} weight={700} lh={24} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} maxFontSizeMultiplier={1.3} style={[styles.price, styles.name]}>
            {price}
          </T>
        </View>
      </PressableScale>
      {heart !== undefined && <View style={styles.heart}>{heart}</View>}
      {onAdd !== undefined && !soldOut ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Add ${name} to cart`}
          hitSlop={6}
          onPress={onAdd}
          style={({ pressed }) => [styles.add, { backgroundColor: c.action, opacity: pressed ? 0.8 : 1 }]}
        >
          <DPlus size={21} color={c.onAction} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function ProductCardSkeleton({ width = 188 }: { width?: number; compact?: boolean }) {
  const photo = Math.round(154 * (width / 188));
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width }}>
      <Skeleton height={photo} radius={20} />
      <View style={styles.body}>
        <View style={[styles.copy, styles.skeletonCopy, { flex: 1 }]}>
          <Skeleton width="70%" height={13} radius={4} />
          <Skeleton width="55%" height={10} radius={4} />
          <Skeleton width="40%" height={15} radius={4} />
        </View>
        <Skeleton width={42} height={42} radius={21} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  photo: { borderRadius: 20, overflow: "hidden" },
  soldOutImage: { opacity: 0.45 },
  soldOut: { position: "absolute", left: 9, top: 9, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  heart: { position: "absolute", top: 9, right: 9 },
  body: { flexDirection: "row", alignItems: "flex-end", marginTop: 10 },
  copy: { minWidth: 0 },
  text: { marginTop: 10, minWidth: 0 },
  // The text stops short of the add button
  name: { marginRight: 48 },
  meta: { marginTop: 2 },
  price: { marginTop: 4 },
  add: { position: "absolute", right: 0, bottom: 9, width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  skeletonCopy: { gap: 8, paddingBottom: 6 },
});

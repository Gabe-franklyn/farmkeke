// The product page body (designs 020 and 083): the photo in a 25pt frame
// with the save heart and photo count, the category and stock, the name, the
// price with the quantity stepper, the add-to-cart action, the farm, how to
// get it (delivery and pickup) and the buyer protection note. Used for the
// shopper's product page (M-17) and the farmer's listing preview (F-25),
// which leaves out the stepper, the action and the farm link.
import { Image } from "expo-image";
import { Stagger } from "@/components/motion/reveal";
import { RollingNumber } from "@/components/motion/feedback";
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import { Action, Eyebrow, IconWell, Link, Rule, T, Title } from "@/components/design/primitives";
import { DArrow, DHeart, DLeaf, DLock, DMinus, DPin, DPlus, DStore, DTruck } from "@/components/icons/design";
import { formatNaira } from "@/lib/money";
import { useTheme } from "@/theme/theme";
import { useScreenWidth } from "@/theme/useScreenSize";

type Unit = { unitId: string; priceKobo: number; stock: number; minOrder: number; singular: string; plural: string };

type Props = {
  name: string;
  photos: (string | null)[];
  units: Unit[];
  /** "Grains & Tubers" above the name */
  category?: string | null;
  description?: string;
  harvestedOn?: string;
  delivery: boolean;
  pickup: boolean;
  farm: { name: string; lga: string; state: string; photoUrl: string | null; rating?: number | null; ratingCount?: number };
  selectedUnitId?: string;
  onSelectUnit?: (unitId: string) => void;
  onPhotoPress?: (index: number) => void;
  onFarmPress?: () => void;
  /** e.g. "To New Owerri • Priced after acceptance" */
  deliveryNote?: string;
  pickupNote?: string;
  /** The quantity stepper beside the price; left out on the farmer's preview. */
  quantity?: { value: number; min: number; max: number; onChange: (next: number) => void };
  saved?: { value: boolean; onToggle: () => void };
  /** The add-to-cart action, or a note in its place (sold out, farm on a break). */
  buy?: { label: string; onPress?: () => void; disabled?: boolean } | { note: string };
};

function harvestLabel(day: string): string {
  const date = new Date(`${day}T12:00:00`);
  const today = new Date();
  const diff = Math.round((new Date(today.toDateString()).getTime() - new Date(date.toDateString()).getTime()) / 86_400_000);
  const short = date.toLocaleDateString("en-NG", { day: "numeric", month: "short" });
  if (diff <= 0) return `Picked today, ${short}`;
  if (diff === 1) return `Picked yesterday, ${short}`;
  return `Picked ${short}`;
}

/** The pill stepper (126 × 42) used on the product page, the cart and the add sheet. */
export function Stepper({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (next: number) => void; label: string }) {
  const { c } = useTheme();
  return (
    <View style={[styles.stepper, { backgroundColor: c.soft }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Fewer ${label}`}
        disabled={value <= min}
        hitSlop={6}
        onPress={() => onChange(value - 1)}
        style={[styles.step, value <= min && styles.stepOff]}
      >
        <DMinus size={20} color={c.text} />
      </Pressable>
      {/* The number rolls up or down as it changes */}
      <RollingNumber value={value} style={styles.qty}>
        <T size={16} weight={600} lh={21} align="center" accessibilityLiveRegion="polite">
          {String(value)}
        </T>
      </RollingNumber>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`More ${label}`}
        disabled={value >= max}
        hitSlop={6}
        onPress={() => onChange(value + 1)}
        style={[styles.step, value >= max && styles.stepOff]}
      >
        <DPlus size={20} color={c.text} />
      </Pressable>
    </View>
  );
}

export function ProductDetailView(props: Props) {
  const { c } = useTheme();
  const screen = useScreenWidth();
  const width = screen - 40;
  const [photoIndex, setPhotoIndex] = useState(0);
  const unit = props.units.find((u) => u.unitId === props.selectedUnitId) ?? props.units[0];
  const photos = props.photos.length > 0 ? props.photos : [null];
  const photoHeight = Math.round(width * (292 / 390));

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setPhotoIndex(Math.round(e.nativeEvent.contentOffset.x / width));

  return (
    <View style={styles.wrap}>
      <View style={[styles.gallery, { height: photoHeight, backgroundColor: c.soft }]}>
        <FlatList
          data={photos}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onScroll}
          keyExtractor={(_, i) => String(i)}
          renderItem={({ item, index }) =>
            item ? (
              <Pressable
                disabled={props.onPhotoPress === undefined}
                accessibilityRole={props.onPhotoPress ? "imagebutton" : undefined}
                accessibilityLabel={props.onPhotoPress ? `${props.name}, photo ${index + 1}. Open full screen` : props.name}
                onPress={() => props.onPhotoPress?.(index)}
              >
                <Image source={{ uri: item }} style={{ width, height: photoHeight }} contentFit="cover" cachePolicy="memory-disk" />
              </Pressable>
            ) : (
              <View style={[styles.placeholder, { width, height: photoHeight }]}>
                <DLeaf size={44} color={c.secondary} />
              </View>
            )
          }
        />
        {props.saved ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={props.saved.value ? "Remove from saved items" : "Save for later"}
            accessibilityState={{ selected: props.saved.value }}
            onPress={props.saved.onToggle}
            style={({ pressed }) => [styles.heart, { backgroundColor: c.card, opacity: pressed ? 0.8 : 1 }]}
          >
            <DHeart size={23} color={c.accent} fill={props.saved.value ? c.accent : "none"} />
          </Pressable>
        ) : null}
        <View style={styles.count} accessibilityLabel={`Photo ${photoIndex + 1} of ${photos.length}`}>
          <T size={13} weight={600} lh={17} color="#FFFFFF">
            {photos.length === 1 ? "1 photo" : `${photoIndex + 1} of ${photos.length} photos`}
          </T>
        </View>
      </View>
      {/* The photo shows at once (it is already on screen from the card); the rest reveals below it */}
      <Stagger from={2}>

      <View style={styles.metaRow}>
        <View style={styles.flex}>{props.category ? <Eyebrow>{props.category}</Eyebrow> : null}</View>
        {unit ? (
          <T size={13} weight={500} lh={17} color={unit.stock > 0 ? "accent" : "danger"}>
            {unit.stock > 0 ? `${unit.stock} ${unit.stock === 1 ? unit.singular : unit.plural} left` : "Sold out"}
          </T>
        ) : null}
      </View>
      <Title size={32} style={styles.name}>
        {props.name || "Untitled produce"}
      </Title>
      {props.harvestedOn ? (
        <T size={13} weight={500} lh={17} color="accent" style={styles.harvest}>
          {harvestLabel(props.harvestedOn)}
        </T>
      ) : null}

      {unit ? (
        <View style={styles.priceRow}>
          <View style={styles.price}>
            <T size={25} weight={700} lh={33} ls={-3} numberOfLines={1} adjustsFontSizeToFit>
              {formatNaira(unit.priceKobo)}
            </T>
            <T size={14} lh={19} color="secondary" style={styles.per}>
              {`per ${unit.singular}`}
            </T>
          </View>
          {props.quantity ? <Stepper {...props.quantity} label={unit.plural} /> : null}
        </View>
      ) : null}
      {unit && unit.minOrder > 1 ? (
        <T size={13} lh={17} color="secondary" style={styles.minOrder}>
          {`Minimum ${unit.minOrder} ${unit.plural}`}
        </T>
      ) : null}

      {props.units.length > 1 && (
        <View style={styles.units} accessibilityRole="radiogroup">
          {props.units.map((u) => {
            const selected = u.unitId === unit?.unitId;
            return (
              <Pressable
                key={u.unitId}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={`${u.singular}, ${formatNaira(u.priceKobo)}`}
                disabled={props.onSelectUnit === undefined}
                onPress={() => props.onSelectUnit?.(u.unitId)}
                style={[styles.unit, { backgroundColor: selected ? c.selection : c.soft, borderColor: selected ? c.accent : "transparent" }]}
              >
                <T size={13} weight={600} lh={17} color={selected ? "accent" : "secondary"}>
                  {`${u.singular} · ${formatNaira(u.priceKobo)}`}
                </T>
              </Pressable>
            );
          })}
        </View>
      )}

      {props.buy !== undefined &&
        ("note" in props.buy ? (
          <View style={[styles.note, { backgroundColor: c.warning }]}>
            <T size={14} weight={600} lh={19} color="gold" align="center">
              {props.buy.note}
            </T>
          </View>
        ) : (
          <Action label={props.buy.label} icon={DArrow} disabled={props.buy.disabled} onPress={props.buy.onPress} style={styles.buy} />
        ))}

      {props.description ? (
        <T size={15} lh={22} color="secondary" style={styles.description}>
          {props.description}
        </T>
      ) : null}

      <View style={styles.farm}>
        <IconWell icon={DStore} size={42} tone="soft" iconColor="accent" iconSize={20} />
        <View style={styles.flex}>
          <T size={16} weight={600} lh={21} numberOfLines={1}>
            {props.farm.name}
          </T>
          <T size={13} lh={17} color="secondary" numberOfLines={1} style={styles.farmArea}>
            {`${props.farm.lga}, ${props.farm.state}`}
          </T>
        </View>
        <Link label="View farm" size={13} onPress={props.onFarmPress} style={styles.center} />
        <Rule style={styles.rowRule} />
      </View>

      <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header" style={styles.how}>
        How to get it
      </T>
      <WayRow icon={DTruck} title="Home delivery" note={props.deliveryNote ?? "Priced after the farm accepts"} available={props.delivery} />
      <WayRow icon={DPin} title="Farm pickup" note={props.pickupNote ?? `${props.farm.lga}, ${props.farm.state} • No fee`} available={props.pickup} />
      <View style={[styles.protect, { backgroundColor: c.soft }]}>
        <DLock size={19} color={c.accent} />
        <T size={14} lh={19} style={styles.flex}>
          Buyer protection • We release payment after you confirm receipt.
        </T>
      </View>
      </Stagger>
    </View>
  );
}

function WayRow({ icon, title, note, available }: { icon: typeof DTruck; title: string; note: string; available: boolean }) {
  return (
    <View style={styles.way}>
      <IconWell icon={icon} size={42} tone="soft" iconColor="accent" iconSize={20} />
      <View style={styles.flex}>
        <T size={16} weight={600} lh={21}>
          {title}
        </T>
        <T size={13} lh={19} color="secondary" style={styles.wayNote}>
          {note}
        </T>
      </View>
      <T size={13} weight={600} lh={17} color={available ? "accent" : "secondary"}>
        {available ? "Available" : "Not offered"}
      </T>
      <Rule style={styles.rowRule} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 20 },
  flex: { flex: 1, minWidth: 0 },
  center: { alignSelf: "center" },
  gallery: { borderRadius: 25, overflow: "hidden" },
  placeholder: { alignItems: "center", justifyContent: "center" },
  heart: { position: "absolute", top: 15, right: 16, width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
  count: { position: "absolute", left: 15, bottom: 17, height: 35, minWidth: 84, borderRadius: 18, backgroundColor: "#163323", alignItems: "center", justifyContent: "center", paddingHorizontal: 14 },
  metaRow: { marginTop: 19, flexDirection: "row", alignItems: "center", minHeight: 17 },
  name: { marginTop: 8, lineHeight: 35 },
  harvest: { marginTop: 4 },
  priceRow: { marginTop: 22, flexDirection: "row", alignItems: "center", gap: 12 },
  price: { flex: 1, flexDirection: "row", alignItems: "baseline", gap: 9 },
  per: { marginBottom: 1 },
  minOrder: { marginTop: 6 },
  units: { marginTop: 14, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  unit: { borderRadius: 14, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8 },
  buy: { marginTop: 18 },
  note: { marginTop: 18, borderRadius: 17, padding: 16 },
  description: { marginTop: 18 },
  farm: { marginTop: 12, minHeight: 70, flexDirection: "row", alignItems: "center", gap: 13 },
  farmArea: { marginTop: 3 },
  rowRule: { position: "absolute", left: 55, right: 0, bottom: 0 },
  how: { marginTop: 14 },
  way: { minHeight: 70, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 13 },
  wayNote: { marginTop: 3 },
  protect: { marginTop: 4, borderRadius: 15, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 14 },
  stepper: { width: 126, height: 42, borderRadius: 21, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12 },
  step: { width: 24, height: 42, alignItems: "center", justifyContent: "center" },
  stepOff: { opacity: 0.35 },
  qty: { flex: 1 },
});

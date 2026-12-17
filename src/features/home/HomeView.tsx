// M-10 Home (design 014): the wordmark and delivery area with round cart and
// alert buttons, the search pill, the admin-featured product card, the round
// category buttons, then two-column product tiles. The first section's tiles
// sit around the "Farmers near you" card; the
// other sections follow (convex/lib/homeSections.ts).
// This file only draws: the route (app/(shop)/home.tsx) supplies the data.
import { preloaded, REDESIGN_PHOTOS } from "@/lib/preloadImages";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Fragment } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Brand } from "@/components/design/Brand";
import { Eyebrow, RoundButton, T } from "@/components/design/primitives";
import { Pop } from "@/components/motion/feedback";
import { Reveal, RevealItem } from "@/components/motion/reveal";
import type { IconComponent } from "@/components/icons";
import { DArrow, DBell, DCart, DCategories, DDown, DFilter, DPin, DRight, DSearch } from "@/components/icons/design";
import { PressableScale, ProductCard, Skeleton } from "@/components/ui";
import { initials } from "@/components/ui/Avatar";
import { ProductCardSkeleton } from "@/components/ui/ProductCard";
import { categoryIcon, shortCategoryName } from "@/features/design/categoryIcons";
import { SaveHeart } from "@/features/shop/SaveHeart";
import { useTheme } from "@/theme/theme";
import { useScreenWidth } from "@/theme/useScreenSize";

export type HomeCategory = { id: string; name: string; illustration: string };
export type HomeProduct = {
  id: string;
  name: string;
  priceKobo: number;
  unit: string;
  imageUrl: string | null;
  freshness?: string | null;
  delivery?: boolean;
  pickup?: boolean;
};
export type HomeBanner = { tag: string; title: string; subtitle: string; buttonLabel: string; imageUrl: string | null };
export type HomeFarm = { id: string; name: string; area: string; photoUrl: string | null };
/** One product section, as storefront.home sends it. */
export type HomeSection = { key: string; title: string; seeAll: boolean; items: (HomeProduct & { left?: number })[] };

type Props = {
  /** "Good evening" */
  name?: string;
  photoUrl?: string | null;
  areaLabel: string;
  unreadAlerts: number;
  onAlerts: () => void;
  cartCount?: number;
  onCart?: () => void;
  // `undefined` means still loading: the block shows placeholders.
  categories: HomeCategory[] | undefined;
  sections: HomeSection[] | undefined;
  banner: HomeBanner | null | undefined;
  farms: HomeFarm[] | undefined;
  onChangeArea: () => void;
  onSearch?: () => void;
  onCategory?: (category: HomeCategory) => void;
  onAllCategories?: () => void;
  onSeeAll?: () => void;
  onProduct?: (product: HomeProduct) => void;
  onAddToCart?: (product: HomeProduct) => void;
  onBanner?: () => void;
  onFarm?: (farm: HomeFarm) => void;
  onAllFarms?: () => void;
};

const HARVEST = REDESIGN_PHOTOS.harvest;
// Tiles per section; the first section's are split around the two cards
const PER_SECTION = 4;

export function HomeView(props: Props) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const width = useScreenWidth();
  const card = Math.floor((width - 40 - 14) / 2);
  const k = (width - 40) / 390;

  // Product tiles in screen order, so the first eight stagger in after the sections above them
  let tile = 0;
  const grid = (items: HomeProduct[] | undefined, key: string) => {
    const list = items ?? [];
    const rows: HomeProduct[][] = [];
    for (let i = 0; i < list.length; i += 2) rows.push(list.slice(i, i + 2));
    if (items === undefined)
      return (
        <View style={styles.row}>
          <ProductCardSkeleton width={card} />
          <ProductCardSkeleton width={card} />
        </View>
      );
    return (
      <View style={styles.rows} key={key}>
        {rows.map((pair, i) => (
          <View key={i} style={styles.row}>
            {pair.map((p) => (
              <RevealItem key={p.id} index={tile++} offset={5}>
              <ProductCard
                name={p.name}
                priceKobo={p.priceKobo}
                unit={p.unit}
                imageUrl={p.imageUrl}
                width={card}
                heart={<SaveHeart listingId={p.id} name={p.name} />}
                onPress={props.onProduct && (() => props.onProduct?.(p))}
                onAdd={props.onAddToCart && (() => props.onAddToCart?.(p))}
                delivery={p.delivery}
                pickup={p.pickup}
              />
              </RevealItem>
            ))}
          </View>
        ))}
      </View>
    );
  };

  const sectionHead = (title: string, link?: { label: string; onPress?: () => void }) => (
    <Reveal index={4}>
    <View style={styles.sectionHead}>
      <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header" style={styles.flex}>
        {title}
      </T>
      {link?.onPress !== undefined && (
        <Pressable accessibilityRole="link" accessibilityLabel={`${link.label}: ${title}`} hitSlop={12} onPress={link.onPress}>
          <T size={14} weight={600} lh={19} color="accent">
            {link.label}
          </T>
        </Pressable>
      )}
    </View>
    </Reveal>
  );

  const farms = props.farms ?? [];
  const farmsCard =
    farms.length > 0 ? (
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`Farmers near you: ${farms.map((f) => f.name).join(", ")}`}
        onPress={props.onAllFarms}
        disabled={props.onAllFarms === undefined}
        style={[styles.farms, { backgroundColor: c.soft }]}
      >
        <View style={styles.farmFaces}>
          {farms.slice(0, 2).map((farm, i) => (
            <View key={farm.id} style={[styles.face, { backgroundColor: c.card, left: i * 31 }]}>
              {farm.photoUrl ? (
                <Image source={{ uri: farm.photoUrl }} contentFit="cover" transition={150} style={styles.facePhoto} />
              ) : (
                <View style={[styles.facePhoto, styles.faceInitials, { backgroundColor: c.selection }]}>
                  <T size={14} weight={700} lh={18} color="accent">
                    {initials(farm.name)}
                  </T>
                </View>
              )}
            </View>
          ))}
        </View>
        <View style={styles.flex}>
          <T size={17} weight={700} lh={23}>
            Farmers near you
          </T>
          <T size={13} lh={17} color="secondary" numberOfLines={1} style={styles.farmNames}>
            {farms.length > 2 ? `${farms[0]!.name}, ${farms[1]!.name} and more` : farms.map((f) => f.name).join(" and ")}
          </T>
        </View>
        <DRight size={22} color={c.accent} />
      </PressableScale>
    ) : null;


  const sections = props.sections;
  const first = sections?.[0];

  return (
    <ScrollView style={{ backgroundColor: c.canvas }} showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scroll, { paddingTop: insets.top }]}>
      {/* Header: wordmark and area on the left, cart and alerts on the right.
          The screen reveals top to bottom: header, search, featured card,
          categories, then sections and their tiles (src/theme/motion.ts). */}
      <Reveal index={0}>
      <View style={styles.header}>
        <View style={styles.flex}>
          <Brand width={137} style={styles.brand} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Delivery area: ${props.areaLabel}. Change area`}
            hitSlop={8}
            onPress={props.onChangeArea}
            style={styles.area}
          >
            <DPin size={16} color={c.accent} />
            <T size={14} weight={600} lh={19} numberOfLines={1}>
              {props.areaLabel}
            </T>
            <DDown size={16} color={c.text} />
          </Pressable>
        </View>
        {props.onCart ? (
          // Adding to the cart pops the cart button
          <Pop trigger={props.cartCount ?? 0} scaleTo={1.15}>
            <RoundButton icon={DCart} iconSize={21} surface="soft" label={props.cartCount ? `Cart, ${props.cartCount} items` : "Cart"} onPress={props.onCart} />
          </Pop>
        ) : null}
        <View style={styles.bell}>
          <RoundButton icon={DBell} iconSize={21} surface="soft" label={props.unreadAlerts > 0 ? `Notifications, ${props.unreadAlerts} new` : "Notifications"} onPress={props.onAlerts} />
          {props.unreadAlerts > 0 ? <View pointerEvents="none" style={[styles.dot, { borderColor: c.soft }]} /> : null}
        </View>
      </View>
      </Reveal>

      <Reveal index={1}>
      <Pressable
        accessibilityRole="search"
        accessibilityLabel="Search produce"
        disabled={props.onSearch === undefined}
        onPress={props.onSearch}
        style={({ pressed }) => [styles.search, { backgroundColor: c.soft, opacity: pressed ? 0.8 : 1 }]}
      >
        <DSearch size={20} color={c.secondary} />
        <T size={15} weight={500} lh={20} color="secondary" numberOfLines={1} style={styles.flex}>
          Search tomatoes, yam, ugwu…
        </T>
        <DFilter size={20} color={c.secondary} />
      </Pressable>
      </Reveal>

      {/* The featured product the admin picks in the admin portal (none chosen: no card).
          Its photo fills the card under a dark wash so the copy reads on any photo. */}
      {props.banner != null ? (
        <Reveal index={2}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={`${props.banner.title}. ${props.banner.buttonLabel}`}
          disabled={props.onBanner === undefined}
          onPress={props.onBanner}
          pressedScale={0.985}
          style={[styles.feature, { minHeight: Math.round(203 * k) }]}
        >
          {props.banner.imageUrl ? (
            <Image source={{ uri: props.banner.imageUrl }} contentFit="cover" transition={0} style={StyleSheet.absoluteFill} accessible={false} />
          ) : (
            <Image source={preloaded(HARVEST)} contentFit="cover" style={[StyleSheet.absoluteFill, { left: -57 * k, width: 467 * k }]} accessible={false} />
          )}
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(16,41,32,0.92)", "rgba(16,41,32,0.6)", "rgba(16,41,32,0)"]}
            locations={[0, 0.5, 0.85]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
          <Eyebrow color="#C4EA85" style={styles.featureEyebrow}>
            {props.banner.tag}
          </Eyebrow>
          <T size={29} weight={700} lh={33} ls={-3} color="#FFFFFF" numberOfLines={2} accessibilityRole="header" style={styles.featureTitle}>
            {props.banner.title}
          </T>
          <T size={14} weight={500} lh={19} color="#FFFFFF" numberOfLines={1} style={styles.featureSub}>
            {props.banner.subtitle}
          </T>
          <View style={styles.featureButton}>
            <T size={15} weight={600} lh={20} color="#1E3B16" numberOfLines={1}>
              {props.banner.buttonLabel}
            </T>
          </View>
        </PressableScale>
        </Reveal>
      ) : null}

      <Reveal index={3}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesRow} contentContainerStyle={styles.categories}>
        {props.categories === undefined
          ? Array.from({ length: 6 }, (_, i) => (
              <View key={i} style={styles.category}>
                <Skeleton width={49} height={49} radius={25} />
              </View>
            ))
          : [
              <CategoryButton key="all" icon={DCategories} label="All" selected onPress={props.onAllCategories} />,
              ...props.categories.map((cat) => (
                <CategoryButton
                  key={cat.id}
                  icon={categoryIcon(cat.illustration)}
                  label={shortCategoryName(cat.illustration, cat.name)}
                  accessibilityLabel={cat.name}
                  onPress={() => props.onCategory?.(cat)}
                />
              )),
            ]}
      </ScrollView>
      </Reveal>

      {sections === undefined ? (
        <View style={styles.section}>
          {sectionHead("Fresh picks")}
          {grid(undefined, "loading")}
        </View>
      ) : sections.length === 0 ? (
        <View style={styles.section}>
          {sectionHead("Fresh picks")}
          <Reveal index={5}>
          <T size={15} weight={600} lh={20} color="accent">
            Fresh produce is on its way
          </T>
          <T size={14} lh={19} color="secondary" style={styles.emptyCopy}>
            Farms near you are setting up their stalls. Their produce will show up here.
          </T>
          </Reveal>
          {farmsCard !== null && <Reveal index={6} style={styles.card}>{farmsCard}</Reveal>}
        </View>
      ) : (
        <>
          <View style={styles.section}>
            {sectionHead(sentence(first!.title), { label: "All categories", onPress: props.onAllCategories })}
            {grid(first!.items.slice(0, 2), "first")}
            {farmsCard !== null && <Reveal index={7} style={styles.farmsGap}>{farmsCard}</Reveal>}
            {first!.items.length > 2 && <View style={styles.afterCards}>{grid(first!.items.slice(2, PER_SECTION), "first-more")}</View>}
          </View>
          {sections.slice(1).map((s) => (
            <Fragment key={s.key}>
              <View style={styles.section}>
                {sectionHead(sentence(s.title), s.seeAll || s.key !== "almost_gone" ? { label: "See all", onPress: props.onSeeAll } : undefined)}
                {grid(s.items.slice(0, PER_SECTION), s.key)}
              </View>
            </Fragment>
          ))}
        </>
      )}
    </ScrollView>
  );
}

/** "Fresh Picks" → "Fresh picks", as the design sets section titles. */
function sentence(title: string) {
  return title.charAt(0) + title.slice(1).toLowerCase();
}

function CategoryButton({
  icon: Icon,
  label,
  selected = false,
  onPress,
  accessibilityLabel,
}: {
  icon: IconComponent;
  label: string;
  selected?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} onPress={onPress} style={({ pressed }) => [styles.category, { opacity: pressed ? 0.7 : 1 }]}>
      <View style={[styles.categoryCircle, { backgroundColor: selected ? c.action : c.soft }]}>
        <Icon size={25} color={selected ? c.onAction : c.text} />
      </View>
      <T size={11} weight={600} lh={15} numberOfLines={1} align="center" style={styles.categoryLabel}>
        {label}
      </T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingBottom: 11 },
  header: { marginHorizontal: 20, marginTop: 9, flexDirection: "row", alignItems: "flex-start", gap: 11 },
  brand: { height: 25 },
  area: { marginTop: 11, flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", minHeight: 19 },
  bell: { marginTop: 3 },
  dot: { position: "absolute", top: 8, right: 8, width: 10, height: 10, borderRadius: 5, borderWidth: 1, backgroundColor: "#83B53F" },
  search: { marginHorizontal: 20, marginTop: 22, height: 54, borderRadius: 27, flexDirection: "row", alignItems: "center", gap: 13, paddingLeft: 17, paddingRight: 19 },
  feature: { marginHorizontal: 20, marginTop: 17, borderRadius: 26, overflow: "hidden", backgroundColor: "#102920" },
  featureEyebrow: { marginTop: 23, marginLeft: 18, lineHeight: 13 },
  featureTitle: { marginTop: 16, marginLeft: 17, marginRight: 120, lineHeight: 33 },
  featureSub: { marginTop: 4, marginLeft: 18, marginRight: 70, opacity: 0.85 },
  featureButton: { alignSelf: "flex-start", marginTop: 16, marginBottom: 19, marginLeft: 17, minWidth: 157, height: 45, paddingHorizontal: 20, borderRadius: 17, backgroundColor: "#A9D654", alignItems: "center", justifyContent: "center" },
  categoriesRow: { marginTop: 21, flexGrow: 0 },
  // 67pt per button: 49pt circles 18pt apart, labels centred under them
  categories: { paddingHorizontal: 13 },
  category: { width: 67, alignItems: "center" },
  categoryCircle: { width: 49, height: 49, borderRadius: 25, alignItems: "center", justifyContent: "center" },
  categoryLabel: { marginTop: 6, alignSelf: "stretch" },
  section: { marginHorizontal: 20, marginTop: 34 },
  sectionHead: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  rows: { gap: 11 },
  row: { flexDirection: "row", gap: 14 },
  farmsGap: { marginTop: 11 },
  bannerGap: { marginTop: 20 },
  afterCards: { marginTop: 20 },
  card: { marginTop: 16 },
  emptyCopy: { marginTop: 4 },
  farms: { height: 93, borderRadius: 21, flexDirection: "row", alignItems: "center", paddingLeft: 13, paddingRight: 13, gap: 13 },
  farmFaces: { width: 83, height: 52 },
  face: { position: "absolute", top: 0, width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center" },
  facePhoto: { width: 46, height: 46, borderRadius: 23 },
  faceInitials: { alignItems: "center", justifyContent: "center" },
  farmNames: { marginTop: 4 },
  banner: { minHeight: 144, borderRadius: 24, overflow: "hidden", flexDirection: "row" },
  bannerCopy: { flex: 1, paddingTop: 18, paddingBottom: 18, paddingLeft: 17, paddingRight: 8 },
  bannerTitle: { marginTop: 11, marginLeft: -1 },
  bannerSub: { marginTop: 3 },
  bannerLink: { marginTop: 13, flexDirection: "row", alignItems: "center", gap: 6 },
  bannerPhoto: { width: 146, alignSelf: "stretch" },
});

// M-14 All farms (design 022): the landscape header with the search on its
// edge, filter tabs, then every open farm: its photo, area, what it grows,
// delivery and pickup, product count and Visit farm. The
// shopper's own area comes first (storefront.farms).
import { api } from "@convex/_generated/api";
import { Reveal, RevealCell } from "@/components/motion/reveal";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Platform, Pressable, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Shop } from "@/components/icons";
import { Artwork } from "@/components/design/Artwork";
import { SectionHead, T, Title, TopBar, ts, UnderlineTabs } from "@/components/design/primitives";
import { DClose, DFilter, DPin, DSearch, DTruck } from "@/components/icons/design";
import { EmptyState, Skeleton } from "@/components/ui";
import { initials } from "@/components/ui/Avatar";
import { useShopContext } from "@/features/shop/useShopContext";
import { useTheme } from "@/theme/theme";

type Farm = FunctionReturnType<typeof api.storefront.farms>[number];

const FILTERS = [
  { key: "all", label: "All farms" },
  { key: "area", label: "In your area" },
  { key: "top", label: "Top rated" },
  { key: "delivery", label: "Delivers" },
  { key: "pickup", label: "Pickup" },
] as const;
type FilterKey = (typeof FILTERS)[number]["key"];

const keep: Record<FilterKey, (f: Farm) => boolean> = {
  all: () => true,
  area: (f) => f.inYourArea || f.inYourState,
  top: (f) => f.rating !== null && f.rating >= 4.5,
  delivery: (f) => f.delivery,
  pickup: (f) => f.pickup,
};

export default function AllFarms() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { today, area } = useShopContext();
  const farms = useQuery(api.storefront.farms, { today, state: area?.state, lga: area?.lga });
  const [text, setText] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");

  const shown = useMemo(() => {
    const words = text.trim().toLowerCase();
    return (farms ?? []).filter(
      (f) =>
        keep[filter](f) &&
        (words === "" || [f.name, f.lga, f.state, ...f.categories].some((s) => s.toLowerCase().includes(words))),
    );
  }, [farms, text, filter]);

  const back = () => (router.canGoBack() ? router.back() : router.replace("/home"));

  const header = (
    <View>
      {/* The landscape runs behind the status bar; the search sits on its lower edge */}
      <Artwork id="022">
        <View style={{ paddingTop: insets.top }}>
          <TopBar title="Farmkeke growers" onBack={back} />
          <Title size={34} style={styles.title}>
            {"Meet the\nfarms"}
          </Title>
        </View>
      </Artwork>
      <View style={[styles.search, { backgroundColor: c.card, borderColor: c.rule }]}>
        <DSearch size={20} color={c.secondary} />
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Search farms, areas or produce"
          placeholderTextColor={c.secondary}
          selectionColor={c.accent}
          returnKeyType="search"
          accessibilityLabel="Search farms, areas or produce"
          style={[ts(15, 400, 20), styles.searchInput, { color: c.text }]}
        />
        {text ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={8} onPress={() => setText("")}>
            <DClose size={20} color={c.secondary} />
          </Pressable>
        ) : (
          <DFilter size={22} color={c.secondary} />
        )}
      </View>
      <UnderlineTabs tabs={FILTERS.map((f) => ({ key: f.key, label: f.label }))} value={filter} onChange={setFilter} scroll style={styles.tabs} />
      {farms !== undefined && shown.length > 0 ? (
        <SectionHead
          title={`${shown.length} ${shown.length === 1 ? "farm" : "farms"}`}
          link={area ? `${area.name} first` : undefined}
          onLink={area ? () => setFilter("area") : undefined}
          style={styles.count}
        />
      ) : null}
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: c.canvas }]}>
      <FlatList
        CellRendererComponent={RevealCell}
        data={shown}
        keyExtractor={(f) => f.id}
        ListHeaderComponent={<Reveal index={0}>{header}</Reveal>}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        ListEmptyComponent={
          farms === undefined ? (
            <View style={styles.list}>
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} height={178} radius={21} />
              ))}
            </View>
          ) : (
            <View style={styles.empty}>
              <EmptyState
                icon={Shop}
                title={farms.length === 0 ? "No farms open yet" : "No farms match"}
                message={farms.length === 0 ? "Farms are setting up their stalls. Check back soon." : "Try another search or filter."}
                actionLabel={farms.length === 0 ? undefined : "Show all farms"}
                onAction={
                  farms.length === 0
                    ? undefined
                    : () => {
                        setText("");
                        setFilter("all");
                      }
                }
              />
            </View>
          )
        }
        renderItem={({ item }) => <FarmRow farm={item} />}
      />
    </View>
  );
}

/** A farm (design 022): its photo with a tag, the name, place, what it grows, how to get it, and Visit farm. */
function FarmRow({ farm }: { farm: Farm }) {
  const { c } = useTheme();
  const open = () => router.push(`/farm/${farm.id}`);
  const where = [farm.lga, farm.state].filter(Boolean).join(", ");
  const photo = farm.photoUrl ?? farm.photos[0] ?? null;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${farm.name}, ${where}. Visit farm`} onPress={open} style={({ pressed }) => [styles.row, { opacity: pressed ? 0.85 : 1 }]}>
      <View style={[styles.photo, { backgroundColor: c.soft }]}>
        {photo ? (
          <Image source={{ uri: photo }} contentFit="cover" transition={200} style={StyleSheet.absoluteFill} />
        ) : (
          <View style={styles.initials}>
            <T size={28} weight={700} lh={34} color="accent">
              {initials(farm.name)}
            </T>
          </View>
        )}
        <View style={styles.tag}>
          <T size={11} weight={600} lh={15} color="#1E3B16">
            {farm.inYourArea ? "In your area" : farm.rating !== null ? `${farm.rating.toFixed(1)} rating` : "New"}
          </T>
        </View>
      </View>
      <View style={styles.body}>
        <T size={18} weight={700} lh={24} numberOfLines={1}>
          {farm.name}
        </T>
        <T size={13} lh={17} color="secondary" numberOfLines={1} style={styles.where}>
          {where}
        </T>
        {farm.categories.length > 0 ? (
          <T size={14} weight={500} lh={19} numberOfLines={2} style={styles.grows}>
            {farm.categories.join(", ")}
          </T>
        ) : null}
        <View style={styles.ways}>
          {farm.delivery ? (
            <View style={styles.way}>
              <DTruck size={16} color={c.secondary} />
              <T size={12} weight={500} lh={16} color="secondary">
                Delivery
              </T>
            </View>
          ) : null}
          {farm.pickup ? (
            <View style={styles.way}>
              <DPin size={16} color={c.secondary} />
              <T size={12} weight={500} lh={16} color="secondary">
                Pickup
              </T>
            </View>
          ) : null}
        </View>
        <View style={styles.foot}>
          <T size={13} weight={500} lh={17} color="secondary" style={styles.flex}>
            {`${farm.productCount} ${farm.productCount === 1 ? "product" : "products"}`}
          </T>
          <View style={[styles.visit, { backgroundColor: c.action }]}>
            <T size={15} weight={600} lh={20} color={c.onAction}>
              Visit farm
            </T>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  title: { marginTop: 11, marginLeft: 19, lineHeight: 36 },
  search: { marginTop: -29, marginHorizontal: 20, height: 54, borderRadius: 27, borderWidth: 1, flexDirection: "row", alignItems: "center", gap: 10, paddingLeft: 17, paddingRight: 17 },
  searchInput: { flex: 1, minWidth: 0, padding: 0, ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : {}) },
  tabs: { marginTop: 18, marginHorizontal: 20 },
  count: { marginTop: 22, marginHorizontal: 20, marginBottom: 16 },
  list: { paddingHorizontal: 20, gap: 23, paddingTop: 16 },
  empty: { paddingTop: 32 },
  row: { marginHorizontal: 20, marginBottom: 23, flexDirection: "row", gap: 16 },
  photo: { width: 137, height: 178, borderRadius: 21, overflow: "hidden" },
  initials: { flex: 1, alignItems: "center", justifyContent: "center" },
  tag: { position: "absolute", left: 9, top: 10, height: 25, minWidth: 108, paddingHorizontal: 10, borderRadius: 13, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" },
  body: { flex: 1, minWidth: 0, paddingTop: 4 },
  where: { marginTop: 4 },
  grows: { marginTop: 8 },
  ways: { marginTop: 5, flexDirection: "row", gap: 26 },
  way: { flexDirection: "row", alignItems: "center", gap: 6 },
  foot: { marginTop: "auto", flexDirection: "row", alignItems: "center" },
  visit: { width: 112, height: 44, borderRadius: 17, alignItems: "center", justifyContent: "center" },
});

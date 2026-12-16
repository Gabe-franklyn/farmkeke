// M-11 Categories tab (design 015): the search pill, the categories as a
// two-column index (the chosen one filled), and that category's products
// underneath, two to a row. "All" comes first and shows every product, newest first;
// it's where Home's Fresh Picks "See all" lands (?c=all). Opening a category
// from Home still goes to M-12.
import { api } from "@convex/_generated/api";
import { useQuery } from "convex/react";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Sprout, type IconComponent } from "@/components/icons";
import { SearchPill, T, TabHeader } from "@/components/design/primitives";
import { DCategories } from "@/components/icons/design";
import { categoryIcon } from "@/features/design/categoryIcons";
import { EmptyState, Skeleton } from "@/components/ui";
import { ProductGrid } from "@/features/shop/ProductGrid";
import { useShopContext } from "@/features/shop/useShopContext";
import { useScreenWidth } from "@/theme/useScreenSize";
import { useTheme } from "@/theme/theme";

const PAGE = 24;
const ALL = "all";

export default function Categories() {
  const { c } = useTheme();
  const { today } = useShopContext();
  const params = useLocalSearchParams<{ c?: string; at?: string }>();
  const categories = useQuery(api.catalog.listCategoriesWithCounts);
  const [chosen, setChosen] = useState<string>(ALL);
  const [limit, setLimit] = useState(PAGE);
  // Fresh Picks' "See all" opens this tab on All, even if a category was chosen before
  useEffect(() => {
    if (params.c === ALL) {
      setChosen(ALL);
      setLimit(PAGE);
    }
  }, [params.c, params.at]);
  const all = chosen === ALL;
  const screenWidth = useScreenWidth();
  const tileWidth = Math.floor((screenWidth - 40 - 12) / 2);
  const current = all ? undefined : (categories?.find((c) => c.slug === chosen) ?? categories?.[0]);
  const everything = useQuery(api.storefront.collection, all ? { kind: "fresh", today, limit } : "skip");
  const data = useQuery(api.storefront.categoryListings, current ? { slug: current.slug, today, limit } : "skip");
  // Keep the last page on screen while the next one loads
  const [last, setLast] = useState<typeof data>(undefined);
  if (data !== undefined && data !== last) setLast(data);
  const [lastAll, setLastAll] = useState<typeof everything>(undefined);
  if (everything !== undefined && everything !== lastAll) setLastAll(everything);
  const shown = all
    ? (everything ?? lastAll)
    : data !== undefined
      ? data
      : last?.category.slug === current?.slug
        ? last
        : undefined;

  const choose = (slug: string) => {
    setChosen(slug);
    setLimit(PAGE);
  };

  const header = (
    <View>
      <SearchPill label="Search the market" onPress={() => router.push("/search")} style={styles.search} />
      <View style={styles.index}>
        {categories === undefined
          ? Array.from({ length: 8 }, (_, i) => <Skeleton key={i} width={tileWidth} height={47} radius={14} />)
          : [
              <CategoryChip key={ALL} label="All products" icon={DCategories} width={tileWidth} selected={all} onPress={() => choose(ALL)} />,
              ...categories.map((cat) => (
                <CategoryChip
                  key={cat._id}
                  label={cat.name}
                  icon={categoryIcon(cat.illustration)}
                  width={tileWidth}
                  selected={!all && cat.slug === current?.slug}
                  onPress={() => choose(cat.slug)}
                />
              )),
            ]}
      </View>
      <View style={styles.titleRow}>
        <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header" style={styles.title}>
          {all ? "All products" : (current?.name ?? "")}
        </T>
        {shown ? (
          current !== undefined ? (
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`Filter and sort ${current.name}`}
              hitSlop={10}
              onPress={() => router.push({ pathname: "/category/[slug]", params: { slug: current.slug, name: current.name } })}
            >
              <T size={14} weight={600} lh={19} color="accent">
                {`${shown.total} ${shown.total === 1 ? "item" : "items"} · Filter`}
              </T>
            </Pressable>
          ) : (
            <T size={14} weight={600} lh={19} color="accent">
              {`${shown.total} ${shown.total === 1 ? "item" : "items"}`}
            </T>
          )
        ) : null}
      </View>
    </View>
  );

  return (
    <SafeAreaView edges={["top"]} style={[styles.screen, { backgroundColor: c.canvas }]}>
      <ProductGrid
        items={categories?.length === 0 ? [] : shown?.items}
        header={
          <View>
            <TabHeader title="Categories" style={styles.tabHeader} />
            {header}
          </View>
        }
        onEndReached={() => shown?.hasMore && setLimit((l) => l + PAGE)}
        empty={
          <View style={styles.empty}>
            <EmptyState
              icon={Sprout}
              title="Nothing here yet"
              message={all ? "Farms haven't listed anything yet. Check back soon." : "Farms near you haven't listed anything in this category yet. Try another one."}
            />
          </View>
        }
      />
    </SafeAreaView>
  );
}

/** A category in the two-column index: icon and name on a soft tile, filled when chosen. */
function CategoryChip({
  label,
  icon: Icon,
  width,
  selected,
  onPress,
}: {
  label: string;
  icon: IconComponent;
  width: number;
  selected: boolean;
  onPress: () => void;
}) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, { width, backgroundColor: selected ? c.action : c.soft, opacity: pressed ? 0.8 : 1 }]}
    >
      <Icon size={21} color={selected ? c.onAction : c.text} />
      <T size={14} weight={600} lh={19} color={selected ? c.onAction : "text"} numberOfLines={1} style={styles.chipLabel}>
        {label}
      </T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  // The grid has the 20pt margin already; the header lines up with it
  tabHeader: { marginHorizontal: 0 },
  search: { marginTop: 26 },
  index: { marginTop: 14, flexDirection: "row", flexWrap: "wrap", columnGap: 12, rowGap: 6 },
  chip: { height: 47, borderRadius: 14, flexDirection: "row", alignItems: "center", paddingLeft: 12, gap: 10 },
  chipLabel: { flexShrink: 1, paddingRight: 8 },
  titleRow: { marginTop: 29, marginBottom: 16, flexDirection: "row", alignItems: "center", gap: 12 },
  title: { flex: 1 },
  empty: { paddingTop: 32 },
});

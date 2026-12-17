// M-13 Search (design 023): recent searches, categories and popular produce before typing.
// M-14 Results: matching farms and products, with filter and sort (M-16).
// M-15 No results: say so, suggest categories, and offer to clear.
import { api } from "@convex/_generated/api";
import { Reveal, Stagger } from "@/components/motion/reveal";
import { useQuery } from "convex/react";
import { router, useLocalSearchParams } from "expo-router";
import { SearchOff } from "@/components/icons";
import { useEffect, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, NavRow, SectionHead, T, TopBar, ts } from "@/components/design/primitives";
import { DClock, DClose, DFilter, DSearch, DStore } from "@/components/icons/design";
import { EmptyState, Skeleton } from "@/components/ui";
import { categoryIcon } from "@/features/design/categoryIcons";
import { activeCount, areaKey, FilterSheet, filterArgs, type FarmArea, type Filters } from "@/features/shop/FilterSheet";
import { ProductGrid } from "@/features/shop/ProductGrid";
import { ProductRow, ProductRowSkeleton } from "@/features/shop/ProductRow";
import { useShopContext } from "@/features/shop/useShopContext";
import { useSearches } from "@/store/searches";
import { useScreenWidth } from "@/theme/useScreenSize";
import { useTheme } from "@/theme/theme";

const PAGE = 24;

export default function Search() {
  const { c } = useTheme();
  const params = useLocalSearchParams<{ q?: string }>();
  const { today } = useShopContext();
  const [text, setText] = useState(params.q ?? "");
  const [query, setQuery] = useState(params.q ?? "");
  const [filters, setFilters] = useState<Filters>({});
  const [limit, setLimit] = useState(PAGE);
  const [showFilters, setShowFilters] = useState(false);
  const recent = useSearches((s) => s.recent);
  const remember = useSearches((s) => s.remember);
  const clearRecent = useSearches((s) => s.clear);

  // Search as you type, a moment after typing stops
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(text.trim());
      setLimit(PAGE);
    }, 300);
    return () => clearTimeout(t);
  }, [text]);

  const searching = query.length > 0;
  const results = useQuery(api.storefront.search, searching ? { text: query, today, limit, ...filterArgs(filters) } : "skip");
  const [last, setLast] = useState<typeof results>(undefined);
  if (results !== undefined && results !== last) setLast(results);
  const shown = searching ? (results ?? last) : undefined;

  // Farm locations to filter by: where the farms in these results are, kept
  // while the search stays the same so a chosen location's siblings stay offered
  const [areas, setAreas] = useState<{ query: string; list: FarmArea[] }>({ query: "", list: [] });
  if (shown !== undefined) {
    const known = areas.query === query ? areas.list : [];
    const fresh = shown.farms.map((f) => ({ lga: f.lga, state: f.state })).filter((a) => a.lga && !known.some((k) => areaKey(k) === areaKey(a)));
    if (areas.query !== query || fresh.length > 0) setAreas({ query, list: [...known, ...fresh] });
  }

  const popular = useQuery(api.storefront.popular, searching ? "skip" : { today, limit: 10 });
  const categories = useQuery(api.catalog.listCategories);
  const screenWidth = useScreenWidth();
  const tileWidth = Math.floor((screenWidth - 52) / 2);

  const run = (t: string) => {
    setText(t);
    setQuery(t.trim());
    remember(t);
  };

  const n = activeCount(filters);
  const back = () => (router.canGoBack() ? router.back() : router.replace("/home"));
  const header = (
    <View>
      <Reveal index={0}>
      <TopBar
        title="Search"
        onBack={back}
        right={searching ? <Link label={n > 0 ? `Filter (${n})` : "Filter"} onPress={() => setShowFilters(true)} /> : undefined}
      />
      </Reveal>
      <View style={[styles.searchBar, { backgroundColor: c.soft }]}>
        <DSearch size={20} color={c.secondary} />
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={() => run(text)}
          autoFocus={!params.q}
          placeholder="Search tomatoes, yam, ugwu…"
          placeholderTextColor={c.secondary}
          selectionColor={c.accent}
          returnKeyType="search"
          accessibilityLabel="Search produce"
          style={[ts(15, 500, 20), styles.searchInput, { color: c.text }]}
        />
        {text.length > 0 ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={8} onPress={() => (setText(""), setQuery(""))}>
            <DClose size={20} color={c.secondary} />
          </Pressable>
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel="Filter" hitSlop={8} onPress={() => setShowFilters(true)}>
            <DFilter size={20} color={c.secondary} />
          </Pressable>
        )}
      </View>
    </View>
  );

  // M-13: before typing
  if (!searching) {
    return (
      <SafeAreaView edges={["top"]} style={[styles.screen, { backgroundColor: c.canvas }]}>
        {header}
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.start}>
          <Stagger from={1}>
          {recent.length > 0 ? (
            <View style={styles.block}>
              <SectionHead title="Recent searches" link="Clear" onLink={clearRecent} />
              <View style={styles.recentList}>
                {recent.map((r, i) => (
                  <NavRow key={r} icon={DClock} title={r} onPress={() => run(r)} last={i === recent.length - 1} />
                ))}
              </View>
            </View>
          ) : null}
          <View style={styles.block}>
            <SectionHead title="Browse categories" />
            <View style={styles.categories}>
              {categories === undefined
                ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} width={tileWidth} height={47} radius={14} />)
                : categories.map((cat) => {
                    const Icon = categoryIcon(cat.illustration);
                    return (
                      <Pressable
                        key={cat._id}
                        accessibilityRole="button"
                        accessibilityLabel={cat.name}
                        onPress={() => router.push({ pathname: "/category/[slug]", params: { slug: cat.slug, name: cat.name } })}
                        style={({ pressed }) => [styles.category, { width: tileWidth, backgroundColor: c.soft, opacity: pressed ? 0.8 : 1 }]}
                      >
                        <Icon size={21} color={c.text} />
                        <T size={14} weight={600} lh={19} numberOfLines={1} style={styles.flex}>
                          {cat.name}
                        </T>
                      </Pressable>
                    );
                  })}
            </View>
          </View>
          <View style={styles.popular}>{popular === undefined ? <ProductRowSkeleton /> : <ProductRow title="Popular right now" items={popular} />}</View>
          </Stagger>
        </ScrollView>
        <FilterSheet visible={showFilters} value={filters} onClose={() => setShowFilters(false)} onApply={(f) => (setFilters(f), setShowFilters(false))} />
      </SafeAreaView>
    );
  }

  const resultsHeader = (
    <View style={styles.resultsHead}>
      {shown ? (
        <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header" accessibilityLiveRegion="polite">
          {`${shown.total} ${shown.total === 1 ? "result" : "results"} for “${query}”`}
        </T>
      ) : (
        <Skeleton height={18} width={180} />
      )}
    </View>
  );

  const farmsFooter =
    shown && shown.farms.length > 0 && shown.items.length > 0 ? (
      <View style={styles.farmsBlock}>
        <SectionHead title="Matching farms" />
        <View style={styles.farmList}>
          {shown.farms.map((f, i) => (
            <NavRow
              key={f.id}
              icon={DStore}
              title={f.name}
              subtitle={`${f.lga}${f.matchCount > 0 ? `  •  ${f.matchCount} ${f.matchCount === 1 ? "match" : "matches"}` : ""}`}
              onPress={() => router.push(`/farm/${f.id}`)}
              last={i === shown.farms.length - 1}
            />
          ))}
        </View>
      </View>
    ) : null;

  return (
    <SafeAreaView edges={["top"]} style={[styles.screen, { backgroundColor: c.canvas }]}>
      {header}
      <ProductGrid
        items={shown?.items}
        header={resultsHeader}
        footer={farmsFooter}
        onEndReached={() => shown?.hasMore && setLimit((l) => l + PAGE)}
        empty={
          shown ? (
            <View style={styles.none}>
              <EmptyState
                icon={SearchOff}
                title={`No results for “${query}”`}
                message={n > 0 ? "Try fewer filters, or check the spelling." : "Check the spelling, or try a simpler word like “yam” or “tomatoes”."}
                actionLabel={n > 0 ? "Clear filters" : "Clear search"}
                onAction={() => (n > 0 ? setFilters({}) : (setText(""), setQuery("")))}
              />
              {shown.farms.length > 0 ? (
                <View style={styles.farmList}>
                  {shown.farms.map((f, i) => (
                    <NavRow key={f.id} icon={DStore} title={f.name} subtitle={f.lga} onPress={() => router.push(`/farm/${f.id}`)} last={i === shown.farms.length - 1} />
                  ))}
                </View>
              ) : null}
            </View>
          ) : null
        }
      />
      <FilterSheet
        visible={showFilters}
        value={filters}
        areas={areas.query === query ? areas.list : []}
        onClose={() => setShowFilters(false)}
        onApply={(f) => {
          setFilters(f);
          setLimit(PAGE);
          setShowFilters(false);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  searchBar: { marginTop: 27, marginBottom: 20, marginHorizontal: 20, height: 54, borderRadius: 27, flexDirection: "row", alignItems: "center", gap: 13, paddingLeft: 17, paddingRight: 19 },
  searchInput: { flex: 1, minWidth: 0, padding: 0, ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : {}) },
  start: { paddingBottom: 32, gap: 28 },
  block: { paddingHorizontal: 20 },
  recentList: { marginTop: 6 },
  categories: { marginTop: 14, flexDirection: "row", flexWrap: "wrap", columnGap: 12, rowGap: 6 },
  category: { height: 47, borderRadius: 14, flexDirection: "row", alignItems: "center", paddingLeft: 12, gap: 10 },
  popular: { marginTop: 4 },
  resultsHead: { paddingBottom: 13 },
  farmsBlock: { paddingTop: 22 },
  farmList: { marginTop: 8 },
  none: { paddingTop: 24, gap: 16 },
});

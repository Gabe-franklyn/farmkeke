// F-20 Listings (069): search, status tabs, a two-column grid of listing
// cards with an Add listing card, bulk select and Add listing.
import { api } from "@convex/_generated/api";
import { Reveal, Stagger } from "@/components/motion/reveal";
import type { Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Sprout } from "@/components/icons";
import { useMemo, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Action, Link, Spinner, T, TabHeader, ts } from "@/components/design/primitives";
import { DCheck, DClose, DFilter, DLeaf, DPlus, DRight, DSearch } from "@/components/icons/design";
import { EmptyState } from "@/components/ui";
import { TabStrip } from "@/features/farm/ui";
import { ConfirmActionSheet, type ListingAction } from "@/features/listings/ConfirmActionSheet";
import { STATUS_BADGE, TABS, tabOf, type ListingTab } from "@/features/listings/status";
import { formatNaira } from "@/lib/money";
import { useTheme } from "@/theme/theme";

const EMPTY: Record<ListingTab, string> = {
  live: "Nothing is live yet. Approved listings show here.",
  under_review: "Nothing waiting for review.",
  needs_changes: "No listings need changes.",
  out_of_stock: "Nothing is out of stock.",
  paused: "No paused listings.",
  draft: "No drafts. Listings you start and don't finish wait here.",
};

export default function Listings() {
  const { c } = useTheme();
  const listings = useQuery(api.listings.mine);
  const [tab, setTab] = useState<ListingTab>("live");
  const [search, setSearch] = useState("");
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Id<"listings">[]>([]);
  const [action, setAction] = useState<ListingAction | null>(null);

  const counts = useMemo(() => {
    const c = Object.fromEntries(TABS.map((t) => [t.key, 0])) as Record<ListingTab, number>;
    for (const l of listings ?? []) c[tabOf(l)]++;
    return c;
  }, [listings]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (listings ?? []).filter((l) => tabOf(l) === tab && (term === "" || l.name.toLowerCase().includes(term)));
  }, [listings, tab, search]);

  const toggle = (id: Id<"listings">) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const stopSelecting = () => {
    setSelecting(false);
    setSelected([]);
  };

  // Bulk actions that make sense for this tab (F-30).
  const bulkActions: { action: ListingAction; label: string }[] = [
    ...(tab === "live" ? [{ action: "pause" as const, label: "Pause" }] : []),
    ...(tab === "paused" ? [{ action: "resume" as const, label: "Resume" }] : []),
    ...(tab !== "draft" && tab !== "out_of_stock" ? [{ action: "out_of_stock" as const, label: "Out of stock" }] : []),
    { action: "delete", label: "Delete" },
  ];

  const tile = (item: NonNullable<typeof listings>[number]) => {
    const isSelected = selected.includes(item._id);
    const badge = STATUS_BADGE[tabOf(item)];
    const first = item.units[0];
    return (
      <Pressable
        key={item._id}
        accessibilityRole={selecting ? "checkbox" : "button"}
        accessibilityState={selecting ? { checked: isSelected } : undefined}
        accessibilityLabel={`${item.name || "Untitled"}, ${badge.label}`}
        onPress={() => (selecting ? toggle(item._id) : router.push(`/listing/${item._id}`))}
        onLongPress={() => {
          setSelecting(true);
          toggle(item._id);
        }}
        style={({ pressed }) => [styles.card, { backgroundColor: c.soft, borderColor: isSelected ? c.accent : "transparent", opacity: pressed ? 0.85 : 1 }]}
      >
        {item.coverUrl ? (
          <Image source={{ uri: item.coverUrl }} style={styles.photo} contentFit="cover" />
        ) : (
          <View style={[styles.photo, { backgroundColor: c.rule, alignItems: "center", justifyContent: "center" }]}>
            <DLeaf size={26} color={c.secondary} />
          </View>
        )}
        <View style={[styles.pill, { backgroundColor: c.selection }]}>
          <T size={12} weight={600} lh={16} color="accent">
            {badge.label}
          </T>
        </View>
        {selecting ? (
          <View style={[styles.check, { backgroundColor: isSelected ? c.action : c.card, borderColor: isSelected ? c.action : c.rule }]}>
            {isSelected ? <DCheck size={15} color={c.onAction} strokeWidth={2.4} /> : null}
          </View>
        ) : null}
        <View style={styles.cardBody}>
          <T size={16} weight={600} lh={21} numberOfLines={1}>
            {item.name || "Untitled listing"}
          </T>
          <T size={14} weight={500} lh={19} color="secondary" numberOfLines={1} style={styles.price}>
            {first ? `${formatNaira(first.priceKobo)} / ${first.singular}${item.units.length > 1 ? ` · +${item.units.length - 1}` : ""}` : "No price yet"}
          </T>
          <View style={styles.stockRow}>
            <T size={13} weight={600} lh={17} color="accent" style={styles.flex} numberOfLines={1}>
              {first ? `${first.stock} left` : " "}
            </T>
            <DRight size={17} color={c.text} />
          </View>
        </View>
      </Pressable>
    );
  };

  const addTile = (
    <Pressable
      key="add"
      accessibilityRole="button"
      accessibilityLabel="Add listing"
      onPress={() => router.push("/listing/new")}
      style={({ pressed }) => [styles.card, styles.addCard, { backgroundColor: c.selection, opacity: pressed ? 0.85 : 1 }]}
    >
      <View style={[styles.addIcon, { backgroundColor: c.action }]}>
        <DPlus size={21} color={c.onAction} />
      </View>
      <T size={16} weight={600} lh={21} color="accent" style={styles.addLabel}>
        Add listing
      </T>
    </Pressable>
  );

  const cells = [...visible.map(tile), ...(tab === "live" && !selecting && !search.trim() ? [addTile] : [])];

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: c.canvas }}>
      <Reveal index={0}>
      <TabHeader
        style={{ marginTop: 3 }}
        titleGap={27}
        title="Listings"
        right={
          listings && listings.length > 0 ? (
            <View style={styles.headerActions}>
              <Link label={selecting ? "Done" : "Select"} onPress={selecting ? stopSelecting : () => setSelecting(true)} />
              {!selecting ? (
                <Pressable accessibilityRole="button" accessibilityLabel="Add listing" onPress={() => router.push("/listing/new")} style={[styles.plus, { backgroundColor: c.action }]}>
                  <DPlus size={21} color={c.onAction} />
                </Pressable>
              ) : null}
            </View>
          ) : undefined
        }
      />
      </Reveal>

      {listings === undefined ? (
        <Spinner style={{ marginTop: 40 }} />
      ) : listings.length === 0 ? (
        <View style={{ flex: 1, justifyContent: "center" }}>
          <EmptyState
            icon={Sprout}
            title="No listings yet"
            message="Photograph your produce, set a price and stock, and buyers near you can order it."
            actionLabel="Add your first listing"
            onAction={() => router.push("/listing/new")}
          />
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={{ paddingBottom: 140 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Stagger from={1}>
            <View style={[styles.search, { backgroundColor: c.soft }]}>
              <DSearch size={20} color={c.secondary} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search your listings"
                placeholderTextColor={c.secondary}
                selectionColor={c.accent}
                accessibilityLabel="Search your listings"
                style={[ts(15, 500, 20), styles.searchInput, { color: c.text }, Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null]}
              />
              {search ? (
                <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={8} onPress={() => setSearch("")}>
                  <DClose size={20} color={c.secondary} />
                </Pressable>
              ) : (
                <DFilter size={20} color={c.secondary} />
              )}
            </View>
            <View style={{ marginTop: 14 }}>
              <TabStrip
                tabs={TABS}
                value={tab}
                counts={counts}
                onChange={(t) => {
                  setTab(t);
                  setSelected([]);
                }}
              />
            </View>
            {cells.length === 0 ? (
              <T size={15} lh={21} color="secondary" align="center" style={{ marginTop: 40, marginHorizontal: 20 }}>
                {search.trim() ? `No ${TABS.find((t) => t.key === tab)?.label.toLowerCase()} listings match “${search.trim()}”.` : EMPTY[tab]}
              </T>
            ) : (
              <View style={styles.grid}>{cells}</View>
            )}
            </Stagger>
          </ScrollView>
          {selecting && selected.length > 0 && (
            <View style={[styles.bulkBar, { backgroundColor: c.card, borderColor: c.rule }]}>
              <T size={15} weight={600} lh={20}>
                {`${selected.length} selected`}
              </T>
              <View style={styles.bulkActions}>
                {bulkActions.map((b) => (
                  <Action key={b.action} label={b.label} height={44} variant={b.action === "delete" ? "danger" : "soft"} onPress={() => setAction(b.action)} style={styles.bulkButton} />
                ))}
              </View>
            </View>
          )}
        </>
      )}

      <ConfirmActionSheet action={action} listingIds={selected} onClose={() => setAction(null)} onDone={stopSelecting} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 25 },
  plus: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  search: { marginTop: 25, marginHorizontal: 20, height: 54, borderRadius: 27, flexDirection: "row", alignItems: "center", paddingLeft: 17, paddingRight: 19 },
  searchInput: { flex: 1, minWidth: 0, marginLeft: 13, paddingVertical: 0 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 12, marginHorizontal: 20 },
  card: { width: "48.4%", height: 228, borderRadius: 20, overflow: "hidden", borderWidth: 2 },
  photo: { height: 136, width: "100%" },
  pill: { position: "absolute", top: 10, left: 10, height: 26, borderRadius: 13, paddingHorizontal: 12, justifyContent: "center" },
  check: { position: "absolute", top: 10, right: 10, width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  cardBody: { paddingHorizontal: 10, paddingTop: 10 },
  price: { marginTop: 4 },
  stockRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  addCard: { alignItems: "center" },
  addIcon: { width: 46, height: 46, borderRadius: 23, marginTop: 66, alignItems: "center", justifyContent: "center" },
  addLabel: { marginTop: 20 },
  bulkBar: { position: "absolute", left: 20, right: 20, bottom: 104, borderRadius: 20, borderWidth: 1, padding: 14, gap: 10 },
  bulkActions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  bulkButton: { alignSelf: "auto", paddingHorizontal: 18 },
});

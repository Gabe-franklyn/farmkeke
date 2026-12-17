// M-21 Farm profile (design 021): the farm photo under a dark fade with its
// name and place, the stats, how to get its produce, and everything it sells
// by category.
import { api } from "@convex/_generated/api";
import { Reveal } from "@/components/motion/reveal";
import { useQuery } from "convex/react";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { Shop } from "@/components/icons";
import { LinearGradient } from "expo-linear-gradient";
import { T, TopBar, UnderlineTabs } from "@/components/design/primitives";
import { DPin, DStore, DTruck } from "@/components/icons/design";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Notice, Skeleton, StatusScreen } from "@/components/ui";
import { ProductGrid } from "@/features/shop/ProductGrid";
import { useShopContext } from "@/features/shop/useShopContext";
import { useTheme } from "@/theme/theme";

export default function FarmPage() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { today } = useShopContext();
  const farm = useQuery(api.storefront.farm, { id, today });
  const [category, setCategory] = useState<string | null>(null);

  if (farm === null) {
    return (
      <StatusScreen
        icon={Shop}
        title="This farm isn't selling right now"
        message="It may have paused its shop on Farmkeke. Other farms near you have fresh produce."
        actions={<Button label="Keep shopping" onPress={() => router.replace("/home")} />}
      />
    );
  }

  const items = farm?.listings.filter((l) => category === null || l.category?.slug === category);
  const since = farm ? new Date(farm.joinedAt).getFullYear() : null;

  const back = () => (router.canGoBack() ? router.back() : router.replace("/home"));
  const tabs = farm
    ? [{ key: "all", label: `All (${farm.listings.length})` }, ...farm.categories.map((cat) => ({ key: cat.slug, label: cat.name }))]
    : [];

  const header =
    farm === undefined ? (
      <View style={styles.head}>
        <Skeleton height={226} radius={26} />
        <Skeleton height={78} radius={17} style={styles.statsGap} />
      </View>
    ) : (
      <View style={styles.head}>
        <View style={styles.hero}>
          {farm.photoUrl ? <Image source={{ uri: farm.photoUrl }} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} /> : null}
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(10, 33, 20, 0.94)", "rgba(10, 33, 20, 0.94)", farm.photoUrl ? "rgba(10, 33, 20, 0)" : "rgba(10, 33, 20, 0.8)"]}
            locations={[0, 0.31, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.heroWell, { backgroundColor: "#EBF4D9" }]}>
            <DStore size={24} color="#2B5B34" />
          </View>
          <T size={29} weight={700} lh={32} ls={-3} color="#FFFFFF" numberOfLines={2} accessibilityRole="header" style={styles.heroName}>
            {farm.name}
          </T>
          <T size={15} weight={500} lh={20} color="#FFFFFF" style={styles.heroPlace}>
            {`${farm.lga}, ${farm.state}`}
          </T>
          {since ? (
            <T size={14} weight={500} lh={19} color="#FFFFFF" style={styles.heroSince}>
              {`Selling since ${since}`}
            </T>
          ) : null}
        </View>

        <View style={[styles.stats, { backgroundColor: c.soft }]}>
          <Stat label="Rating" value={farm.rating != null ? `${farm.rating.toFixed(1)} (${farm.ratingCount})` : "New"} />
          <View style={[styles.statRule, { backgroundColor: c.rule }]} />
          <Stat label="Products" value={String(farm.productCount)} />
          <View style={[styles.statRule, { backgroundColor: c.rule }]} />
          <Stat label="Accepts within" value={`${farm.acceptsWithinHours} hours`} />
        </View>

        <View style={styles.ways}>
          {farm.delivery ? (
            <View style={styles.way}>
              <DTruck size={20} color={c.accent} />
              <T size={14} weight={500} lh={19}>
                Home delivery
              </T>
            </View>
          ) : null}
          {farm.pickup ? (
            <View style={styles.way}>
              <DPin size={20} color={c.accent} />
              <T size={14} weight={500} lh={19}>
                Farm pickup
              </T>
            </View>
          ) : null}
        </View>

        {farm.description ? (
          <T size={14} lh={20} color="secondary" style={styles.description}>
            {farm.description}
          </T>
        ) : null}

        {farm.onBreak ? <Notice tone="pending">{farm.name} is taking a short break. Its produce will be back soon.</Notice> : null}

        {farm.categories.length > 0 ? (
          <UnderlineTabs
            tabs={tabs}
            value={category ?? "all"}
            onChange={(key) => setCategory(key === "all" ? null : key)}
            scroll={tabs.length > 4}
            style={styles.tabs}
          />
        ) : null}
      </View>
    );

  return (
    <SafeAreaView edges={["top"]} style={[styles.screen, { backgroundColor: c.canvas }]}>
      <Reveal index={0}>
      <TopBar title={farm?.verified === false ? "Farm" : "Verified grower"} onBack={back} />
      </Reveal>
      <ProductGrid
        items={items}
        header={header}
        empty={
          farm?.onBreak ? null : (
            <T size={14} lh={20} color="secondary" align="center" style={styles.empty}>
              Nothing for sale right now. Check back soon.
            </T>
          )
        }
      />
    </SafeAreaView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <T size={18} weight={700} lh={24} numberOfLines={1}>
        {value}
      </T>
      <T size={13} weight={500} lh={17} color="secondary" style={styles.statLabel}>
        {label}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  head: { paddingTop: 27, paddingBottom: 14 },
  hero: { height: 226, borderRadius: 26, overflow: "hidden", backgroundColor: "#0A2114", paddingHorizontal: 18 },
  heroWell: { marginTop: 21, width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
  heroName: { marginTop: 25, marginLeft: -1, maxWidth: 300 },
  heroPlace: { marginTop: 14, marginLeft: 1 },
  heroSince: { marginTop: 10, marginLeft: 1 },
  statsGap: { marginTop: 18 },
  stats: { marginTop: 18, height: 78, borderRadius: 17, flexDirection: "row", alignItems: "center" },
  stat: { flex: 1, alignItems: "center" },
  statLabel: { marginTop: 5 },
  statRule: { width: 1, height: 42 },
  ways: { marginTop: 21, flexDirection: "row", gap: 64, paddingLeft: 6 },
  way: { flexDirection: "row", alignItems: "center", gap: 7 },
  description: { marginTop: 16 },
  tabs: { marginTop: 30 },
  empty: { paddingVertical: 32 },
});

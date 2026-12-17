// M-86 Saved items (design 024): the basket header over Nested arches and the
// saved produce. Guests see the sign-in state (102). Signed-in accounts only.
import { api } from "@convex/_generated/api";
import { Reveal } from "@/components/motion/reveal";
import { useMutation, useQuery } from "convex/react";
import { router } from "expo-router";
import { Heart } from "@/components/icons";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Artwork } from "@/components/design/Artwork";
import { Eyebrow, Title, TopBar } from "@/components/design/primitives";
import { StateScreen } from "@/components/design/StateScreen";
import { DHeart } from "@/components/icons/design";
import { EmptyState } from "@/components/ui";
import { ProductGrid } from "@/features/shop/ProductGrid";
import { useTheme } from "@/theme/theme";

export default function Saved() {
  const { c } = useTheme();
  const viewer = useQuery(api.users.viewer);
  const items = useQuery(api.favorites.list);
  const markSeen = useMutation(api.favorites.markSeen);
  const signedIn = viewer != null && !viewer.isGuest;
  const back = () => (router.canGoBack() ? router.back() : router.replace("/account"));

  // "Back in stock" tags reset after this visit
  useEffect(() => {
    if (signedIn && items && items.some((i) => i.backInStock)) void markSeen({});
  }, [signedIn, items, markSeen]);

  if (viewer !== undefined && !signedIn) {
    return (
      <StateScreen
        art="102"
        icon={DHeart}
        eyebrow="Saved items"
        title="Sign in to save items"
        message="Keep a list of favourites and get notified when they’re back in stock."
        onBack={back}
        action={{ label: "Sign in", onPress: () => router.push("/sign-in") }}
      />
    );
  }

  return (
    <SafeAreaView edges={["top"]} style={[styles.screen, { backgroundColor: c.canvas }]}>
      <Reveal index={0}>
      <TopBar brand onBack={back} />
      </Reveal>
      <ProductGrid
        header={
          <Artwork id="024" style={styles.basket}>
            <View style={styles.copy}>
              <Eyebrow color="gold">Your shortlist</Eyebrow>
              <Title size={28} style={styles.title}>
                {"Saved\nitems"}
              </Title>
            </View>
          </Artwork>
        }
        items={items?.map((i) => ({
          id: i.id,
          name: i.name,
          priceKobo: i.priceKobo,
          unit: i.unit,
          imageUrl: i.imageUrl,
          inStock: i.available,
          freshness: i.backInStock ? "Back in stock" : null,
        }))}
        empty={
          <View style={styles.empty}>
            <EmptyState
              icon={Heart}
              title="Nothing saved yet"
              message="Tap the heart on a product to keep it here for later."
              actionLabel="Start shopping"
              onAction={() => router.replace("/home")}
            />
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  basket: { marginTop: 27, marginBottom: 23 },
  copy: { paddingTop: 28, paddingLeft: 17 },
  title: { marginTop: 12, lineHeight: 33 },
  empty: { paddingTop: 32 },
});

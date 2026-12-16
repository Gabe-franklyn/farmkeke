// "More from this farm" and "Similar items" (design 020): a section title and
// two-column product tiles (two).
import { StyleSheet, View } from "react-native";
import { SectionHead } from "@/components/design/primitives";
import { ProductCard } from "@/components/ui";
import { useShopUi } from "@/store/shopUi";
import type { GridItem } from "./ProductGrid";
import { useCardWidth } from "./ProductGrid";
import { openProduct } from "./openProduct";
import { SaveHeart } from "./SaveHeart";

const MAX = 2;

export function ProductRow({ title, items }: { title: string; items: GridItem[] }) {
  const openAdd = useShopUi((s) => s.openAdd);
  const card = useCardWidth();
  if (items.length === 0) return null;
  const shown = items.slice(0, MAX);
  const rows: GridItem[][] = [];
  for (let i = 0; i < shown.length; i += 2) rows.push(shown.slice(i, i + 2));
  return (
    <View style={styles.section}>
      <SectionHead title={title} />
      <View style={styles.rows}>
        {rows.map((pair, i) => (
          <View key={i} style={styles.row}>
            {pair.map((p) => (
              <ProductCard
                key={p.id}
                name={p.name}
                priceKobo={p.priceKobo}
                unit={p.unit}
                imageUrl={p.imageUrl}
                width={card}
                heart={<SaveHeart listingId={p.id} name={p.name} />}
                onPress={() => openProduct(p.id, p.imageUrl)}
                onAdd={p.inStock === false ? undefined : () => openAdd(p.id)}
                soldOut={p.inStock === false}
                delivery={p.delivery}
                pickup={p.pickup}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

/** Loading placeholder kept for callers that show rows while data loads. */
export function ProductRowSkeleton() {
  return null;
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 20 },
  rows: { marginTop: 16, gap: 11 },
  row: { flexDirection: "row", gap: 14 },
});

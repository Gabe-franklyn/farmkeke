// Grid of product cards for categories, search, farm pages and saved items:
// two columns, or three on the Categories tab. Cards fill the screen's width;
// "+" opens the add-to-cart sheet.
import type { ReactElement } from "react";
import { Reveal, RevealCell } from "@/components/motion/reveal";
import { FlatList, StyleSheet, View } from "react-native";
import { ProductCard } from "@/components/ui";
import { ProductCardSkeleton } from "@/components/ui/ProductCard";
import { useShopUi } from "@/store/shopUi";
import { spacing } from "@/theme/tokens";
import { useScreenWidth } from "@/theme/useScreenSize";
import { openProduct } from "./openProduct";
import { SaveHeart } from "./SaveHeart";

export type GridItem = {
  id: string;
  name: string;
  priceKobo: number;
  unit: string;
  imageUrl: string | null;
  inStock?: boolean;
  freshness?: string | null;
  delivery?: boolean;
  pickup?: boolean;
};

// Designs 015, 019: two columns 14pt apart; rows 11pt apart
const GAP = 14;
const ROW_GAP = 11;

/** Two columns on every phone (the old three-across Categories grid became two). */
export function useCardWidth(_columns: 2 | 3 = 2) {
  const width = useScreenWidth();
  return Math.floor((width - spacing.screen * 2 - GAP) / 2);
}

type Props = {
  items: GridItem[] | undefined;
  header?: ReactElement | null;
  empty?: ReactElement | null;
  footer?: ReactElement | null;
  onEndReached?: () => void;
  columns?: 2 | 3;
};

export function ProductGrid({ items, header, empty, footer, onEndReached, columns = 2 }: Props) {
  const card = useCardWidth(columns);
  const gap = GAP;
  const openAdd = useShopUi((s) => s.openAdd);

  return (
    <FlatList
      CellRendererComponent={RevealCell}
      data={items ?? []}
      keyExtractor={(i) => i.id}
      numColumns={2}
      columnWrapperStyle={{ gap }}
      contentContainerStyle={[styles.content, { gap: ROW_GAP }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={<Reveal index={1}>{header}</Reveal>}
      ListFooterComponent={footer}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
      ListEmptyComponent={
        items === undefined ? (
          <View style={[styles.loading, { gap }]}>
            {Array.from({ length: 4 }, (_, i) => (
              <ProductCardSkeleton key={i} width={card} />
            ))}
          </View>
        ) : (
          empty ?? null
        )
      }
      renderItem={({ item }) => (
        <View style={{ width: card }}>
          <ProductCard
            name={item.name}
            priceKobo={item.priceKobo}
            unit={item.unit}
            imageUrl={item.imageUrl}
            width={card}
            heart={<SaveHeart listingId={item.id} name={item.name} />}
            onPress={() => openProduct(item.id, item.imageUrl)}
            onAdd={item.inStock === false ? undefined : () => openAdd(item.id)}
            soldOut={item.inStock === false}
            freshness={item.freshness}
            delivery={item.delivery}
            pickup={item.pickup}
          />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xxxl },
  loading: { flexDirection: "row", flexWrap: "wrap" },
});

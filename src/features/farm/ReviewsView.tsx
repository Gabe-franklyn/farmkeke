// F-80 Reviews: the farm's average, how the stars spread, and every review,
// filtered by stars (095).
import { router } from "expo-router";
import { Reveal, RevealCell } from "@/components/motion/reveal";
import { FlatList, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { ArtworkCard } from "@/components/design/Artwork";
import { Link, Spinner, T, TopBar } from "@/components/design/primitives";
import { DStar } from "@/components/icons/design";
import { dayMonth } from "@/features/orders/format";
import { statusCard, useTheme } from "@/theme/theme";
import { EmptyCard } from "./ui";

export type ReviewRow = {
  _id: string;
  rating: number;
  tags: string[];
  comment: string | null;
  reviewerName: string | null;
  createdAt: number;
  orderId: string;
  orderNumber: string;
  hidden: boolean;
};
type Summary = { average: number | null; count: number; stars: number[] };
type Filter = "all" | "5" | "4" | "3" | "2" | "1";

/** The design's outlined star (gold), filled up to the value. */
function Star({ size, color, filled }: { size: number; color: string; filled: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill={filled ? color : "none"} stroke={color} strokeWidth={1.6} strokeLinejoin="round" />
    </Svg>
  );
}

function Stars({ value, size = 14, color }: { value: number; size?: number; color: string }) {
  return (
    <View style={{ flexDirection: "row", gap: 4 }} accessibilityLabel={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} color={color} filled={i <= Math.round(value)} />
      ))}
    </View>
  );
}

export type ReviewsProps = {
  summary: Summary | null | undefined;
  reviews: ReviewRow[] | undefined;
  filter: Filter;
  onFilter: (f: Filter) => void;
  onLoadMore?: () => void;
  /** Report a review to Farmkeke (features/moderation) */
  onReport?: (reviewId: string) => void;
};

export function ReviewsView({ summary: s, reviews, filter, onFilter, onLoadMore, onReport }: ReviewsProps) {
  const { c } = useTheme();
  const max = Math.max(1, ...(s?.stars ?? [0]));

  const header = (
    <View>
      {s === undefined ? (
        <Spinner style={{ marginTop: 30 }} />
      ) : (
        <ArtworkCard id="095" style={{ marginTop: 27 }}>
          <View style={{ paddingTop: 18, paddingHorizontal: 20, paddingBottom: 22, minHeight: 165 }}>
            <T size={39} weight={700} lh={46} ls={-3} color="#FFFFFF">
              {s?.average != null ? s.average.toFixed(1) : "–"}
            </T>
            <View style={{ marginTop: 6 }}>
              <Stars value={s?.average ?? 0} size={19} color={statusCard.accent} />
            </View>
            <T size={14} weight={500} lh={19} color={statusCard.text} style={{ marginTop: 12 }}>
              {s?.count ? `${s.count} review${s.count === 1 ? "" : "s"}` : "No reviews yet"}
            </T>
          </View>
        </ArtworkCard>
      )}
      <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: 26 }}>
        Filter by rating
      </T>
      <View style={{ flexDirection: "row", gap: 7, marginTop: 16 }}>
        {[5, 4, 3, 2, 1].map((n) => {
          const key = String(n) as Filter;
          const on = filter === key;
          const count = s?.stars[n - 1] ?? 0;
          return (
            <Pressable
              key={n}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${n} stars, ${count} reviews`}
              onPress={() => onFilter(on ? "all" : key)}
              style={({ pressed }) => ({ flex: 1, height: 90, borderRadius: 16, backgroundColor: on ? c.selection : c.soft, borderWidth: on ? 1.5 : 0, borderColor: c.accent, alignItems: "center", paddingTop: 13, opacity: pressed ? 0.8 : 1 })}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <T size={16} weight={700} lh={21}>
                  {String(n)}
                </T>
                <Star size={16} color={c.gold} filled={false} />
              </View>
              <View style={{ width: 52, height: 3, borderRadius: 2, backgroundColor: c.rule, marginTop: 10, overflow: "hidden" }}>
                <View style={{ width: `${(count / max) * 100}%`, height: 3, backgroundColor: c.gold }} />
              </View>
              <T size={13} lh={17} color="secondary" style={{ marginTop: 10 }}>
                {String(count)}
              </T>
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", marginTop: 26, marginBottom: 6 }}>
        <T size={20} weight={700} lh={26} ls={-3} style={{ flex: 1 }}>
          {filter === "all" ? "All reviews" : `${filter}-star reviews`}
        </T>
        {filter === "all" ? (
          <T size={14} weight={600} lh={19} color="accent">
            {String(s?.count ?? 0)}
          </T>
        ) : (
          <Link label="Show all" onPress={() => onFilter("all")} />
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: c.canvas }}>
      <Reveal index={0}>
      <TopBar title="Buyer reviews" onBack={() => (router.canGoBack() ? router.back() : router.replace("/farm"))} />
      </Reveal>
      <FlatList
        CellRendererComponent={RevealCell}
        data={reviews ?? []}
        keyExtractor={(r) => r._id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        ListHeaderComponent={<Reveal index={1}>{header}</Reveal>}
        onEndReached={onLoadMore}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          reviews === undefined ? (
            <Spinner style={{ marginTop: 20 }} />
          ) : (
            <EmptyCard icon={DStar} title={filter === "all" ? "No reviews yet" : `No ${filter}-star reviews`} note={filter === "all" ? "Buyers can rate each order once it's confirmed." : undefined} />
          )
        }
        renderItem={({ item: r, index }) => (
          <View>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`${r.reviewerName ?? "A buyer"}, ${r.rating} out of 5. ${r.comment ?? ""}. Order ${r.orderNumber}`}
              onPress={() => router.push({ pathname: "/farm-order/[id]", params: { id: r.orderId } })}
              style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", minHeight: 74, opacity: pressed ? 0.7 : 1 })}
            >
              <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: c.soft, alignItems: "center", justifyContent: "center" }}>
                <Star size={20} color={c.accent} filled={false} />
              </View>
              <View style={{ flex: 1, marginLeft: 13, alignSelf: "stretch", flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: r.tags.length > 0 || index === (reviews?.length ?? 0) - 1 ? 0 : 1, borderBottomColor: c.rule }}>
                <View style={{ flex: 1 }}>
                  <T size={16} weight={600} lh={21} numberOfLines={1}>
                    {`${r.reviewerName ?? "A buyer"} · ${r.rating}/5`}
                  </T>
                  <T size={13} lh={19} color="secondary" numberOfLines={3} style={{ marginTop: 3 }}>
                    {[r.comment, r.orderNumber].filter(Boolean).join(" · ")}
                  </T>
                </View>
                <T size={13} weight={600} lh={17} color="accent" style={{ marginLeft: 12 }}>
                  {dayMonth(r.createdAt)}
                </T>
              </View>
            </Pressable>
            {r.tags.length > 0 || r.hidden || onReport ? (
              <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 7, marginLeft: 0, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: c.rule }}>
                {r.tags.map((t) => (
                  <View key={t} style={{ height: 40, borderRadius: 20, borderWidth: 1, borderColor: c.rule, paddingHorizontal: 14, justifyContent: "center" }}>
                    <T size={13} weight={600} lh={17}>
                      {t}
                    </T>
                  </View>
                ))}
                <View style={{ flex: 1 }} />
                {r.hidden ? (
                  <T size={13} weight={600} lh={17} color="secondary">
                    Hidden
                  </T>
                ) : onReport ? (
                  <Link label="Report" size={13} color="secondary" onPress={() => onReport(r._id)} />
                ) : null}
              </View>
            ) : null}
          </View>
        )}
      />
    </SafeAreaView>
  );
}

export type { Filter as ReviewFilter };

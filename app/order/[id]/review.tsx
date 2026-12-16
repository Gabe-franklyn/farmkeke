// M-73 Rate and review (reviews.forOrder / reviews.submit): stars, quick
// tags, optional stars for each item, and a comment. One review per
// completed order (orders close a day after they arrive). ?rating=4 picks the stars.
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Page } from "@/components/design/Page";
import { Action, ChoiceChip, NoteField, Spinner, T } from "@/components/design/primitives";
import { StateScreen } from "@/components/design/StateScreen";
import { DArrow, DRight, DStar, DStore } from "@/components/icons/design";
import { useOrder } from "@/features/orders/useOrder";
import { errorCode } from "@/lib/errors";
import { showToast } from "@/store/toast";
import { useTheme } from "@/theme/theme";

const TAGS = ["Fresh", "Well packed", "On time", "Good value", "Friendly farmer", "As described"];
const WORDS = ["", "Poor", "Not great", "Okay", "Good", "Excellent"];

export default function Review() {
  const { c } = useTheme();
  const params = useLocalSearchParams<{ id: string; rating?: string }>();
  const { isLoading } = useConvexAuth();
  // Load through the order first: a bad link (not an order id) shows "can't rate" instead of failing
  const access = useOrder(params.id);
  const known = !isLoading && access.state === "ok" && !access.order.viewOnly;
  const found = useQuery(api.reviews.forOrder, known ? { orderId: params.id as Id<"orders"> } : "skip");
  const data = access.state === "loading" ? undefined : known ? found : null;
  const submit = useMutation(api.reviews.submit);
  const start = Number(params.rating);
  const [rating, setRating] = useState(start >= 1 && start <= 5 ? start : 0);
  const [tags, setTags] = useState<string[]>([]);
  const [items, setItems] = useState<Record<number, number>>({});
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const back = () => (router.canGoBack() ? router.back() : router.replace({ pathname: "/order/[id]", params: { id: params.id } }));
  if (data === undefined) {
    return (
      <Page title="Rate your order" onBack={back}>
        <Spinner style={{ marginTop: 80 }} />
      </Page>
    );
  }
  if (data === null || !data.canReview) {
    return (
      <StateScreen
        art="037"
        icon={DStar}
        eyebrow="Rate your order"
        title={data?.review ? "Thanks, you've rated this order" : "You can't rate this order yet"}
        message={data?.review ? `You gave ${data.farmName} ${data.review.rating} stars.` : "You can rate an order once you've confirmed you received it."}
        onBack={back}
        action={{ label: "Back to order", onPress: back }}
      />
    );
  }

  const send = async () => {
    if (rating === 0) return setError("Choose from 1 to 5 stars.");
    setBusy(true);
    setError(null);
    try {
      await submit({
        orderId: params.id as Id<"orders">,
        rating,
        tags,
        comment: comment.trim() || undefined,
        itemRatings: Object.entries(items).map(([index, r]) => ({ index: Number(index), rating: r })),
      });
      showToast({ message: `Thanks! Your review helps ${data.farmName} grow.` });
      router.back();
    } catch (e) {
      setBusy(false);
      const code = errorCode(e);
      setError(code === "ALREADY_REVIEWED" ? "You've already rated this order." : code === "COMMENT_TOO_LONG" ? "Keep your comment under 1,000 characters." : "We couldn't send your review. Check your connection and try again.");
    }
  };

  const farmId = access.state === "ok" ? access.order.farmId : null;
  return (
    <Page
      title="Rate your order"
      onBack={back}
      footer={
        <>
          {error ? (
            <T size={14} lh={19} color="danger">
              {error}
            </T>
          ) : null}
          <Action label="Send review" icon={DArrow} loading={busy} onPress={() => void send()} />
        </>
      }
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${data.farmName}, order ${data.number}. Open the farm's page`}
        disabled={!farmId}
        onPress={() => farmId && router.push({ pathname: "/farm/[id]", params: { id: farmId } })}
        style={({ pressed }) => ({ marginTop: 27, marginHorizontal: 20, height: 95, borderRadius: 21, backgroundColor: c.soft, flexDirection: "row", alignItems: "center", overflow: "hidden", opacity: pressed ? 0.8 : 1 })}
      >
        {data.farmPhotoUrl ? (
          <Image source={{ uri: data.farmPhotoUrl }} style={{ width: 101, height: 95, borderRadius: 18 }} contentFit="cover" />
        ) : (
          <View style={{ width: 101, height: 95, borderRadius: 18, backgroundColor: c.selection, alignItems: "center", justifyContent: "center" }}>
            <DStore size={30} color={c.accent} />
          </View>
        )}
        <View style={{ flex: 1, marginLeft: 15 }}>
          <T size={17} weight={600} lh={23} numberOfLines={1}>
            {data.farmName}
          </T>
          <T size={14} lh={19} color="secondary" style={{ marginTop: 7 }}>
            {data.number}
          </T>
        </View>
        <View style={{ marginRight: 19 }}>
          <DRight size={19} color={c.text} />
        </View>
      </Pressable>

      <T size={25} weight={700} lh={33} ls={-3} align="center" style={{ marginTop: 32, marginHorizontal: 20 }}>
        How was your order?
      </T>
      <Stars value={rating} onChange={setRating} size={40} gap={24} style={{ marginTop: 24, alignSelf: "center" }} />
      {rating ? (
        <T size={14} weight={600} lh={19} color="accent" align="center" style={{ marginTop: 10 }}>
          {WORDS[rating]}
        </T>
      ) : null}

      <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: rating ? 13 : 32, marginHorizontal: 20 }}>
        What went well?
      </T>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 16, marginHorizontal: 20 }}>
        {TAGS.map((t) => {
          const on = tags.includes(t);
          return <ChoiceChip key={t} role="checkbox" label={t} on={on} onPress={() => setTags((x) => (on ? x.filter((y) => y !== t) : [...x, t]))} />;
        })}
      </View>

      {data.items.length > 1 ? (
        <>
          <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: 27, marginHorizontal: 20 }}>
            Rate each item (optional)
          </T>
          <View style={{ marginTop: 6, marginHorizontal: 20 }}>
            {data.items.map((it, index) => (
              <View key={index} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, borderBottomWidth: index === data.items.length - 1 ? 0 : 1, borderBottomColor: c.rule }}>
                {it.imageUrl ? (
                  <Image source={{ uri: it.imageUrl }} style={{ width: 44, height: 44, borderRadius: 12 }} contentFit="cover" />
                ) : (
                  <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: c.soft }} />
                )}
                <T size={15} weight={600} lh={20} numberOfLines={1} style={{ flex: 1 }}>
                  {it.name}
                </T>
                <Stars value={items[index] ?? 0} onChange={(r) => setItems((x) => ({ ...x, [index]: r }))} size={20} gap={6} />
              </View>
            ))}
          </View>
        </>
      ) : null}

      <NoteField
        label="Anything else? (optional)"
        value={comment}
        onChangeText={setComment}
        placeholder="Tell other shoppers about your experience."
        maxLength={1000}
        style={{ marginTop: 17, marginHorizontal: 20 }}
      />
      <T size={13} lh={17} color="secondary" style={{ marginTop: 7, marginHorizontal: 29 }}>
        Your first name and last initial appear with your review.
      </T>
    </Page>
  );
}

function Stars({ value, onChange, size, gap, style }: { value: number; onChange: (n: number) => void; size: number; gap: number; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return (
    <View style={[{ flexDirection: "row", gap }, style]} accessibilityRole="adjustable" accessibilityValue={{ min: 0, max: 5, now: value }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable key={n} accessibilityRole="button" accessibilityLabel={`${n} ${n === 1 ? "star" : "stars"}`} hitSlop={4} onPress={() => onChange(n)}>
          <StarShape size={size} color={c.gold} filled={n <= value} />
        </Pressable>
      ))}
    </View>
  );
}

/** The design's star: gold outline, filled when chosen. */
function StarShape({ size, color, filled }: { size: number; color: string; filled: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill={filled ? color : "none"} stroke={color} strokeWidth={1.6} strokeLinejoin="round" />
    </Svg>
  );
}

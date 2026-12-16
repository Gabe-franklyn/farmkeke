// The order chat's header and order line (Dec 2026 redesign, 032 / 073),
// shared by the shopper's and the farmer's side.
// - Header: the round back control with the wordmark, the other side's name
//   as the page title and a line with the order number and its status. The
//   farm's name opens its page (shopper side). ⋯ on the right reports or
//   blocks (features/moderation).
// - Order line: the first item's photo, name and quantity with the amount on
//   the right; tapping opens the order.
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MoreDots } from "@/components/icons";
import { DOrders } from "@/components/icons/design";
import { RoundButton, T, TopBar } from "@/components/design/primitives";
import { useTheme } from "@/theme/theme";

type Right =
  | { kind: "farm"; name: string; photoUrl: string | null; onPress: () => void }
  | { kind: "buyer"; name: string; photoUrl: string | null };

export function ChatHeader({
  name,
  subtitle,
  right,
  onMore,
}: {
  name: string;
  verified?: boolean;
  subtitle: string;
  right: Right;
  /** ⋯: report and block (features/moderation) */
  onMore?: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top }}>
      <TopBar
        brand
        // Opened straight from a notification there's nothing behind: the splash routes to Home or the dashboard
        onBack={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        right={onMore ? <RoundButton icon={MoreDots} label={`More: report or block ${name}`} onPress={onMore} /> : undefined}
      />
      <Pressable
        disabled={right.kind !== "farm"}
        accessibilityRole={right.kind === "farm" ? "link" : "header"}
        accessibilityLabel={right.kind === "farm" ? `${name}. Open the farm's page` : name}
        onPress={right.kind === "farm" ? right.onPress : undefined}
        style={{ marginTop: 27, marginHorizontal: 20 }}
      >
        <T size={32} weight={700} lh={35} ls={-3} numberOfLines={2} maxFontSizeMultiplier={1.3}>
          {name}
        </T>
      </Pressable>
      <T size={15} lh={20} color="secondary" numberOfLines={1} style={{ marginTop: 11, marginHorizontal: 20 }} maxFontSizeMultiplier={1.3}>
        {subtitle}
      </T>
    </View>
  );
}

export function ChatOrderCard({
  imageUrl,
  title,
  detail,
  price,
  onPress,
}: {
  imageUrl: string | null;
  title: string;
  detail: string;
  price: string;
  onPress: () => void;
}) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${detail}. ${price}. Open the order`}
      onPress={onPress}
      style={({ pressed }) => [{ flexDirection: "row", marginTop: 25, marginHorizontal: 20, height: 100, alignItems: "center" }, pressed && { opacity: 0.7 }]}
    >
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={{ width: 86, height: 86, borderRadius: 18, backgroundColor: c.soft }} contentFit="cover" accessible={false} />
      ) : (
        <View style={{ width: 86, height: 86, borderRadius: 18, backgroundColor: c.selection, alignItems: "center", justifyContent: "center" }}>
          <DOrders size={28} color={c.accent} />
        </View>
      )}
      <View style={{ flex: 1, alignSelf: "stretch", marginLeft: 16, borderBottomWidth: 1, borderBottomColor: c.rule, flexDirection: "row", paddingTop: 21 }}>
        <View style={{ flex: 1 }}>
          <T size={16} weight={600} lh={21} numberOfLines={1}>
            {title}
          </T>
          <T size={14} lh={19} color="secondary" numberOfLines={1} style={{ marginTop: 8 }}>
            {detail}
          </T>
        </View>
        <T size={15} weight={700} lh={20} style={{ marginLeft: 12 }}>
          {price}
        </T>
      </View>
    </Pressable>
  );
}

/** "Fresh tomatoes" and "2 baskets + 1 item" from the thread's order summary. */
export function orderLine(order: { summary: string; itemCount: number; firstItem: { name: string; quantity: number } | null }) {
  const first = order.firstItem;
  const more = order.itemCount - 1;
  const extra = more > 0 ? ` + ${more} ${more === 1 ? "item" : "items"}` : "";
  if (!first) return { title: order.summary || "Your order", detail: extra.replace(/^ \+ /, "") };
  const i = order.summary.lastIndexOf(" × ");
  const unit = i > first.name.length ? order.summary.slice(first.name.length + 1, i) : "";
  return { title: first.name, detail: `${first.quantity}${unit ? ` ${unit}` : ""}${extra}` };
}

// The heart on product photos (designs 014, 015, 019, 021): saves the listing
// to Saved items. Guests are sent to sign in, as on the product page.
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { router } from "expo-router";
import { Pressable, StyleSheet } from "react-native";
import { DHeart } from "@/components/icons/design";
import { useTheme } from "@/theme/theme";

export function SaveHeart({ listingId, name, size = 34 }: { listingId: string; name: string; size?: number }) {
  const { c } = useTheme();
  const viewer = useQuery(api.users.viewer);
  const saved = useQuery(api.favorites.isSaved, { listingId }) === true;
  const toggle = useMutation(api.favorites.toggle);
  const press = () => {
    if (!viewer || viewer.isGuest) {
      router.push("/sign-in");
      return;
    }
    void toggle({ listingId: listingId as Id<"listings"> });
  };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={saved ? `Remove ${name} from saved items` : `Save ${name}`}
      accessibilityState={{ selected: saved }}
      hitSlop={6}
      onPress={press}
      style={({ pressed }) => [styles.heart, { width: size, height: size, borderRadius: size / 2, backgroundColor: c.card, opacity: pressed ? 0.75 : 1 }]}
    >
      <DHeart size={18} color={c.accent} fill={saved ? c.accent : "none"} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  heart: { alignItems: "center", justifyContent: "center" },
});

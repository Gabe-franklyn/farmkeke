// The heart on product photos (designs 014, 015, 019, 021): saves the listing
// to Saved items. Guests are sent to sign in, as on the product page.
// Motion: the heart fills and pops the moment it's tapped, with a light tap
// buzz; the saved state from the server then takes over (and undoes the fill
// if saving failed).
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import { Pop } from "@/components/motion/feedback";
import { tapFeedback } from "@/lib/haptics";
import { DHeart } from "@/components/icons/design";
import { useTheme } from "@/theme/theme";

export function SaveHeart({ listingId, name, size = 34 }: { listingId: string; name: string; size?: number }) {
  const { c } = useTheme();
  const viewer = useQuery(api.users.viewer);
  const fromServer = useQuery(api.favorites.isSaved, { listingId }) === true;
  // Shown at once on tap, until the server's answer arrives
  // (Convex settles a mutation only once its updated queries have arrived, so
  // handing back to the server's answer then never flickers.)
  const [pending, setPending] = useState<boolean | null>(null);
  const saved = pending ?? fromServer;
  const toggle = useMutation(api.favorites.toggle);
  const press = () => {
    if (!viewer || viewer.isGuest) {
      router.push("/sign-in");
      return;
    }
    tapFeedback();
    setPending(!saved);
    toggle({ listingId: listingId as Id<"listings"> }).then(
      () => setPending(null),
      () => setPending(null),
    );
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
      <Pop trigger={saved} scaleTo={saved ? 1.3 : 1.1}>
        <DHeart size={18} color={c.accent} fill={saved ? c.accent : "none"} />
      </Pop>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  heart: { alignItems: "center", justifyContent: "center" },
});

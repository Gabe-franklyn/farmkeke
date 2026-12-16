// Summary of the F-14 setup checklist (071, and on the dashboard): the
// homestead photo under a dark fade, "Finish setting up", the steps done with
// a progress bar, and a round arrow to the checklist.
import { preloaded, REDESIGN_PHOTOS } from "@/lib/preloadImages";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { T } from "@/components/design/primitives";
import { DArrow } from "@/components/icons/design";

const HOMESTEAD = REDESIGN_PHOTOS.homestead;

type Checklist = { profile: boolean; collection: boolean; firstListing: boolean };

export const setupDone = (c: Checklist) => [c.profile, c.collection, c.firstListing].filter(Boolean).length;

export function SetupCard({ checklist }: { checklist: Checklist }) {
  const done = setupDone(checklist);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Finish setting up your farm. ${done} of 3 steps completed`}
      onPress={() => router.push("/farm-settings/setup")}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
    >
      <Image source={preloaded(HOMESTEAD)} contentFit="cover" style={styles.photo} accessible={false} />
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(25, 50, 34, 0.92)", "rgba(25, 50, 34, 0.7)", "rgba(25, 50, 34, 0.15)"]}
        locations={[0, 0.5, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.flex}>
        <T size={19} weight={700} lh={25} ls={-3} color="#FFFFFF">
          Finish setting up
        </T>
        <T size={14} weight={500} lh={19} color="#FFFFFF" style={styles.sub}>
          {`${done} of 3 steps completed`}
        </T>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${(done / 3) * 100}%` }]} />
        </View>
      </View>
      <View style={styles.arrow}>
        <DArrow size={21} color="#132E20" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", height: 131, borderRadius: 22, overflow: "hidden", backgroundColor: "#193222", paddingLeft: 17, paddingRight: 18 },
  photo: { position: "absolute", top: 0, bottom: 0, left: -9, right: -8 },
  flex: { flex: 1 },
  sub: { marginTop: 10 },
  track: { width: 169, height: 5, borderRadius: 3, backgroundColor: "#63816B", marginTop: 19, overflow: "hidden" },
  fill: { height: 5, borderRadius: 3, backgroundColor: "#A9D654" },
  arrow: { width: 42, height: 42, borderRadius: 21, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" },
});

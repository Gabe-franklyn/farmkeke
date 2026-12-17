// M-05 Location (design 003): the folded map over Orbits, a manual area
// choice and the current-location action. Permission is asked only after a
// tap on that action; a refusal opens the manual choice.
// Back (top left, and Android's back button) returns to wherever the shopper
// came from: the area picker, Home's area chip, and so on. On a first launch
// this screen replaced Get started, so there's nothing behind it; back then
// goes to Get started rather than closing the app.
import { router, useFocusEffect } from "expo-router";
import { Reveal, Stagger } from "@/components/motion/reveal";
import { useCallback } from "react";
import { BackHandler, Platform, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Artwork } from "@/components/design/Artwork";
import { Action, Card, Eyebrow, IconWell, Rule, T, Title, TopBar } from "@/components/design/primitives";
import { DLocate, DLock, DPin, DRight } from "@/components/icons/design";
import { useDetectArea } from "@/features/onboarding/useDetectArea";
import { useTheme } from "@/theme/theme";

const goBack = () => {
  if (router.canGoBack()) router.back();
  else router.replace("/get-started");
};

export default function LocationPrimer() {
  const { c } = useTheme();

  // Android's back button: with history the stack pops as usual; without it
  // (first launch) go to Get started instead of leaving the app.
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== "android") return;
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        if (router.canGoBack()) return false;
        router.replace("/get-started");
        return true;
      });
      return () => sub.remove();
    }, []),
  );

  const chooseManually = () => router.push("/choose-area");
  const { detect, busy, problem } = useDetectArea({ onDenied: chooseManually });

  return (
    <SafeAreaView edges={["top", "bottom"]} style={[styles.screen, { backgroundColor: c.canvas }]}>
      <Reveal index={0}>
      <TopBar brand onBack={goBack} />
      </Reveal>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false} bounces={false}>
        <Stagger from={1}>
        <Artwork id="003" style={styles.art} />
        <Eyebrow style={styles.eyebrow}>Your location</Eyebrow>
        <Title style={styles.title}>Where should we deliver?</Title>
        <T size={15} lh={22} color="secondary" style={styles.copy}>
          Find farms near you and see which fresh produce can be delivered to your area.
        </T>

        <Card
          radius={18}
          onPress={chooseManually}
          accessibilityLabel="Choose an area. Select your state and area or LGA"
          style={styles.choose}
        >
          <IconWell icon={DPin} />
          <View style={styles.chooseText}>
            <T size={16} weight={700} lh={22}>
              Choose an area
            </T>
            <T size={13} lh={18} color="secondary" style={styles.chooseSub}>
              Select your state and area or LGA
            </T>
          </View>
          <DRight size={20} color={c.accent} />
        </Card>

        <View style={styles.or} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Rule style={styles.orRule} />
          <T size={13} weight={500} lh={18} color="secondary" style={styles.orText}>
            or
          </T>
          <Rule style={styles.orRule} />
        </View>

        <Action
          label="Use my current location"
          weight={700}
          icon={DLocate}
          loading={busy}
          onPress={() => void detect()}
          style={styles.action}
        />
        {problem !== null && (
          <T size={13} lh={18} color="danger" align="center" style={styles.problem} accessibilityLiveRegion="polite">
            {problem}
          </T>
        )}
        <View style={styles.privacy}>
          <DLock size={15} color={c.secondary} />
          <T size={13} lh={19} color="secondary">
            Your location is never shared with farmers.
          </T>
        </View>
        </Stagger>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  // Region at y 112 on the frame: 7pt under the 44pt navigation row
  body: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 14 },
  art: { marginTop: 7, marginHorizontal: -20 },
  eyebrow: { marginTop: -7, marginLeft: 1 },
  title: { marginTop: 13, lineHeight: 40 },
  // Wraps after "produce" as on the reference
  copy: { marginTop: 21, marginLeft: 1, maxWidth: 372 },
  choose: { marginTop: 46, minHeight: 74, flexDirection: "row", alignItems: "center", paddingLeft: 14, paddingRight: 17, paddingVertical: 14, gap: 14 },
  chooseText: { flex: 1 },
  chooseSub: { marginTop: 3 },
  or: { marginTop: 19, height: 18, flexDirection: "row", alignItems: "center" },
  orRule: { flex: 1 },
  orText: { width: 58, textAlign: "center" },
  action: { marginTop: 21 },
  problem: { marginTop: 10 },
  privacy: { marginTop: 14, minHeight: 28, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9 },
});

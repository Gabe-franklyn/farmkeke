// M-07 Outside the delivery area (design 005): the delivery bell over Nested
// arches, the place that isn't served yet, an email field and the notify
// action. The confirmation shows only after the sign-up is saved
// (areas.requestArea). Change area returns to the area list (004).
import { api } from "@convex/_generated/api";
import { Reveal, Stagger } from "@/components/motion/reveal";
import { useConvex, useQuery } from "convex/react";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Artwork } from "@/components/design/Artwork";
import { Action, Eyebrow, Field, Link, T, Title, TopBar } from "@/components/design/primitives";
import { DBell, DCheck, DMail, DPin } from "@/components/icons/design";
import { errorMessage } from "@/lib/errors";
import { isEmail } from "@/lib/session";
import { useTheme } from "@/theme/theme";

export default function OutsideArea() {
  const { c } = useTheme();
  const params = useLocalSearchParams<{ place?: string; state?: string; latitude?: string; longitude?: string }>();
  const latitude = Number(params.latitude);
  const longitude = Number(params.longitude);
  const hasPosition = Number.isFinite(latitude) && Number.isFinite(longitude);
  const place = params.place?.trim() || "your area";

  const viewer = useQuery(api.users.viewer);
  const convex = useConvex();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  // A signed-in shopper's email is filled in for them
  useEffect(() => {
    if (viewer?.email) setEmail((current) => (current === "" ? (viewer.email ?? "") : current));
  }, [viewer?.email]);

  const submit = async () => {
    if (!isEmail(email.trim())) {
      setError("Enter a full email address, like name@example.com.");
      return;
    }
    setSaving(true);
    try {
      await convex.mutation(api.areas.requestArea, {
        place,
        state: params.state || undefined,
        email: email.trim(),
        latitude: hasPosition ? latitude : undefined,
        longitude: hasPosition ? longitude : undefined,
      });
      setDone(true);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const back = () => (router.canGoBack() ? router.back() : router.replace("/choose-area"));

  return (
    <SafeAreaView edges={["top", "bottom"]} style={[styles.screen, { backgroundColor: c.canvas }]}>
      <Reveal index={0}>
      <TopBar brand onBack={back} />
      </Reveal>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Stagger from={1}>
        <Artwork id="005" style={styles.art} />
        <Eyebrow style={styles.eyebrow}>Delivery availability</Eyebrow>
        <Title size={35} style={styles.title}>{`We don’t deliver to ${place} yet`}</Title>
        <T size={15} lh={22} color="secondary" style={styles.copy}>
          Leave your email and we’ll let you know when delivery reaches your area.
        </T>

        <Field
          label="Email address"
          icon={DMail}
          iconSize={22}
          labelColor="text"
          labelLh={19}
          valueWeight={400}
          value={email}
          onChangeText={(t) => {
            setEmail(t);
            setError(null);
            setDone(false);
          }}
          error={error}
          editable={!done}
          placeholder="you@example.com"
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          returnKeyType="send"
          onSubmitEditing={() => void submit()}
          style={styles.field}
        />

        {done ? (
          <View style={[styles.done, { backgroundColor: c.selection }]} accessibilityLiveRegion="polite">
            <View style={[styles.doneMark, { backgroundColor: c.action }]}>
              <DCheck size={16} color={c.onAction} strokeWidth={2.2} />
            </View>
            <T size={15} weight={600} lh={21} style={styles.doneText}>
              {`We’ll email you when delivery reaches ${place}.`}
            </T>
          </View>
        ) : (
          <Action
            label="Notify me when delivery starts"
            weight={700}
            icon={DBell}
            loading={saving}
            onPress={() => void submit()}
            style={styles.notify}
          />
        )}

        <Link
          label="Change area"
          icon={DPin}
          size={15}
          weight={700}
          align="center"
          onPress={() => router.push("/choose-area")}
          style={styles.change}
        />
        </Stagger>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 16 },
  art: { marginTop: 7, marginHorizontal: -20 },
  // Eyebrow at 426 on the frame: 16pt above the region's faded lower edge
  eyebrow: { marginTop: -16, marginLeft: 1 },
  title: { marginTop: 11, lineHeight: 38 },
  copy: { marginTop: 21, marginLeft: 1, maxWidth: 372 },
  field: { marginTop: 40 },
  notify: { marginTop: 28 },
  done: { marginTop: 28, minHeight: 57, borderRadius: 17, flexDirection: "row", alignItems: "center", paddingHorizontal: 18, gap: 12 },
  doneMark: { width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  doneText: { flex: 1 },
  change: { marginTop: 22, minHeight: 55, justifyContent: "center" },
});

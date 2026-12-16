// M-54 Check your email (design 010): the letter over Nested arches.
import { useAuthActions } from "@convex-dev/auth/react";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, Platform, StyleSheet, View } from "react-native";
import { Link, T } from "@/components/design/primitives";
import { StateScreen } from "@/components/design/StateScreen";
import { DMail } from "@/components/icons/design";
import { errorMessage } from "@/lib/errors";

const RESEND_AFTER_S = 60;

export default function CheckEmail() {
  const { email = "" } = useLocalSearchParams<{ email?: string }>();
  const { signIn } = useAuthActions();
  const [secondsLeft, setSecondsLeft] = useState(RESEND_AFTER_S);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<{ tone: "brand" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const resend = async () => {
    setSending(true);
    setNotice(null);
    try {
      await signIn("password", { flow: "reset", email });
      setNotice({ tone: "brand", text: "We sent a new link. Use the newest email." });
      setSecondsLeft(RESEND_AFTER_S);
    } catch (e) {
      setNotice({ tone: "error", text: errorMessage(e) });
    } finally {
      setSending(false);
    }
  };

  const openEmailApp = () => {
    // iOS opens Mail; elsewhere a mailto: opens the default email app.
    const url = Platform.OS === "ios" ? "message://" : "mailto:";
    void Linking.openURL(url).catch(() => {});
  };

  const timer = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;

  return (
    <StateScreen
      art="010"
      icon={DMail}
      eyebrow="Password recovery"
      title="Check your email"
      message={`We sent a link to ${email}. It works for 30 minutes. Check your spam folder if it hasn’t arrived.`}
      onBack={() => router.replace("/sign-in")}
      action={{ label: "Open email app", onPress: openEmailApp }}
      link={{ label: "Back to sign in", onPress: () => router.replace("/sign-in") }}
    >
      <View style={styles.resend}>
        {secondsLeft > 0 ? (
          <T size={14} weight={600} lh={19} color="secondary" align="center" accessibilityLiveRegion="none">
            Resend link in {timer}
          </T>
        ) : (
          <Link label={sending ? "Sending…" : "Resend link"} onPress={() => void resend()} align="center" />
        )}
      </View>
      {notice !== null && (
        <T size={14} lh={19} color={notice.tone === "error" ? "danger" : "accent"} align="center" style={styles.notice} accessibilityLiveRegion="polite">
          {notice.text}
        </T>
      )}
    </StateScreen>
  );
}

const styles = StyleSheet.create({
  // "Resend link in 0:57" at 630 on the frame: 42pt under the message
  resend: { marginTop: 42, alignItems: "center" },
  notice: { marginTop: 12 },
});

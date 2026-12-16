// M-57 Reset link expired (design 012): the clock over Orbits. Old, already
// used, or wrong links land here.
import { useAuthActions } from "@convex-dev/auth/react";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { T } from "@/components/design/primitives";
import { StateScreen } from "@/components/design/StateScreen";
import { DClock } from "@/components/icons/design";
import { errorMessage } from "@/lib/errors";
import { isEmail } from "@/lib/session";

export default function ResetExpired() {
  const { email = "" } = useLocalSearchParams<{ email?: string }>();
  const { signIn } = useAuthActions();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendNew = async () => {
    if (!isEmail(email)) {
      router.replace("/forgot-password");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await signIn("password", { flow: "reset", email });
      router.replace({ pathname: "/check-email", params: { email } });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <StateScreen
      art="012"
      icon={DClock}
      tone="warm"
      eyebrow="Reset password"
      title="Your reset link expired"
      message="Reset links work only once and expire after 30 minutes."
      onBack={() => router.replace("/sign-in")}
      action={{ label: "Send a new link", onPress: () => void sendNew(), loading: busy }}
      link={{ label: "Back to sign in", onPress: () => router.replace("/sign-in") }}
    >
      {error !== null && (
        <T size={14} lh={19} color="danger" style={{ marginTop: 16 }} accessibilityLiveRegion="polite">
          {error}
        </T>
      )}
    </StateScreen>
  );
}

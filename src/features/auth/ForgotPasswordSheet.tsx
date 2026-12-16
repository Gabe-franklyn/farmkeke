// M-53 Forgot password (design 009), as a sheet over Sign in.
import { useAuthActions } from "@convex-dev/auth/react";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Action, Field, Link, T } from "@/components/design/primitives";
import { DArrow, DMail } from "@/components/icons/design";
import { BottomSheet } from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { isEmail } from "@/lib/session";
import { useScheme } from "@/theme/theme";

type Props = {
  visible: boolean;
  onClose: () => void;
  /** What was typed on Sign in; used when it's an email. */
  initialEmail: string;
};

export function ForgotPasswordSheet({ visible, onClose, initialEmail }: Props) {
  useScheme();
  const { signIn } = useAuthActions();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Each time it opens, start from what was typed on Sign in (a phone number isn't an email).
  useEffect(() => {
    if (!visible) return;
    setEmail(isEmail(initialEmail) ? initialEmail.trim() : "");
    setError(null);
    setBanner(null);
  }, [visible, initialEmail]);

  const submit = async () => {
    setBanner(null);
    if (!isEmail(email)) {
      setError("Enter the email on your account.");
      return;
    }
    setBusy(true);
    try {
      await signIn("password", { flow: "reset", email: email.trim() });
      onClose();
      router.push({ pathname: "/check-email", params: { email: email.trim().toLowerCase() } });
    } catch (e) {
      setBanner(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} minHeight={464}>
      <View style={styles.heading}>
        <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header" style={styles.title}>
          Reset your password
        </T>
        <Link label="Close" onPress={onClose} />
      </View>
      <T size={14} lh={19} color="secondary" style={styles.copy}>
        Enter your account email to get a reset link.
      </T>
      {banner !== null && (
        <T size={14} lh={19} color="danger" accessibilityLiveRegion="polite">
          {banner}
        </T>
      )}
      <Field
        icon={DMail}
        label="Email address"
        placeholder="you@example.com"
        value={email}
        onChangeText={(t) => {
          setEmail(t);
          setError(null);
        }}
        error={error}
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={() => void submit()}
      />
      <Action label="Send reset link" icon={DArrow} loading={busy} onPress={() => void submit()} style={styles.button} />
    </BottomSheet>
  );
}

// Design 009: title 28pt under the handle, copy, the field and the action 14pt apart
const styles = StyleSheet.create({
  heading: { flexDirection: "row", alignItems: "center", marginTop: 12 },
  title: { flex: 1 },
  copy: { marginTop: -2 },
  button: { marginTop: 2, marginBottom: 8 },
});

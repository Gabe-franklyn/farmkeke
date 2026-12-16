// M-51 Create account (design 007), including the already-registered state.
import { useAuthActions } from "@convex-dev/auth/react";
import { router } from "expo-router";
import { Action, Field, Link, T } from "@/components/design/primitives";
import { DAccount, DArrow, DLock, DMail } from "@/components/icons/design";
import { useRef, useState } from "react";
import { Pressable, StyleSheet, View, type TextInput } from "react-native";
import { AuthScreen } from "@/features/auth/AuthScreen";
import { useGuestClaim } from "@/features/auth/useGuestClaim";
import { errorCode, errorMessage } from "@/lib/errors";
import { isEmail, passwordRules } from "@/lib/session";
import { usePrefs } from "@/store/prefs";
import { colors, spacing } from "@/theme/tokens";
import { fonts } from "@/theme/typography";
import { themed, useScheme } from "@/theme/theme";

export default function CreateAccount() {
  useScheme();
  const { signIn } = useAuthActions();
  const claimGuestOrders = useGuestClaim();
  const setAccountSignedIn = usePrefs((s) => s.setAccountSignedIn);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [emailTaken, setEmailTaken] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const next: typeof errors = {};
    if (name.trim().length === 0) next.name = "Enter your full name.";
    if (!isEmail(email)) next.email = "Enter a full email address, like name@example.com.";
    if (!passwordRules(password).every((r) => r.met)) next.password = "Use at least 8 characters, one letter and one number.";
    setErrors(next);
    setBanner(null);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      await signIn("password", { flow: "signUp", name: name.trim(), email: email.trim(), password });
      setAccountSignedIn(true);
      await claimGuestOrders();
      router.replace({ pathname: "/account-created", params: { name: name.trim() } });
    } catch (error) {
      const code = errorCode(error);
      if (code === "EMAIL_TAKEN") {
        setEmailTaken(true);
        setErrors({ email: "This email already has an account." });
      } else if (code === "INVALID_EMAIL") setErrors({ email: errorMessage(error) });
      else if (code === "WEAK_PASSWORD") setErrors({ password: errorMessage(error) });
      else setBanner(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthScreen
      art="007"
      title={"Create an\naccount"}
      subtitle="Save addresses, track your orders and check out faster."
      tab="create-account"
      footer={
        <>
          <Action label="Create account" icon={DArrow} loading={busy} onPress={() => void submit()} style={styles.submit} />
          <T size={13} lh={17} color="secondary" align="center" style={styles.note}>
            We’ll use your email for receipts and password resets.
          </T>
          <T size={13} lh={17} color="secondary" align="center" style={styles.agree}>
            By continuing, you agree to our
          </T>
          <T size={14} weight={600} lh={19} color="accent" align="center" style={styles.legal}>
            <T size={14} weight={600} lh={19} color="accent" accessibilityRole="link" onPress={() => router.push("/legal/terms")}>
              Terms of Use
            </T>
            {" and "}
            <T size={14} weight={600} lh={19} color="accent" accessibilityRole="link" onPress={() => router.push("/legal/privacy")}>
              Privacy Policy
            </T>
          </T>
        </>
      }
    >
      {banner !== null && (
        <T size={14} lh={19} color="danger" accessibilityLiveRegion="polite">
          {banner}
        </T>
      )}
      <Field
        icon={DAccount}
        label="Full name"
        placeholder="John Okafor"
        value={name}
        onChangeText={(t) => {
          setName(t);
          setErrors((e) => ({ ...e, name: undefined }));
        }}
        error={errors.name}
        autoComplete="name"
        textContentType="name"
        autoCapitalize="words"
        returnKeyType="next"
        onSubmitEditing={() => emailRef.current?.focus()}
      />
      <Field
        ref={emailRef}
        icon={DMail}
        label="Email address"
        placeholder="you@example.com"
        value={email}
        onChangeText={(t) => {
          setEmail(t);
          setEmailTaken(false);
          setErrors((e) => ({ ...e, email: undefined }));
        }}
        error={errors.email}
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      {emailTaken && <Link label="Is this you? Sign in instead" onPress={() => router.replace("/sign-in")} />}
      <Field
        ref={passwordRef}
        icon={DLock}
        label="Password"
        placeholder="Create a password"
        password
        value={password}
        onChangeText={(t) => {
          setPassword(t);
          setErrors((e) => ({ ...e, password: undefined }));
        }}
        error={errors.password}
        helper="Use at least 8 characters, one letter and one number."
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={() => void submit()}
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  submit: { marginTop: 18 },
  note: { marginTop: 13 },
  agree: { marginTop: 15 },
  legal: { marginTop: 4 },
});

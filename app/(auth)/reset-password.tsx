// M-55 Reset your password (design 011). Opened from the reset email:
//   farmkeke://reset-password?email=…&code=…
import { useAuthActions } from "@convex-dev/auth/react";
import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { type TextInput } from "react-native";
import { Action, Field, T } from "@/components/design/primitives";
import { DArrow, DLock } from "@/components/icons/design";
import { AuthScreen } from "@/features/auth/AuthScreen";
import { errorCode, errorMessage } from "@/lib/errors";
import { passwordRules } from "@/lib/session";
import { usePrefs } from "@/store/prefs";

export default function ResetPassword() {
  const { email = "", code = "" } = useLocalSearchParams<{ email?: string; code?: string }>();
  const { signIn } = useAuthActions();
  const setAccountSignedIn = usePrefs((s) => s.setAccountSignedIn);
  const againRef = useRef<TextInput>(null);

  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [errors, setErrors] = useState<{ password?: string; again?: string }>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const expired = () => router.replace({ pathname: "/reset-expired", params: { email } });

  const submit = async () => {
    const next: typeof errors = {};
    if (!passwordRules(password).every((r) => r.met)) next.password = "Use at least 8 characters, one letter and one number.";
    if (again !== password) next.again = "The passwords don't match.";
    setErrors(next);
    setBanner(null);
    if (Object.keys(next).length > 0) return;
    if (!email || !code) return expired();

    setBusy(true);
    try {
      await signIn("password", { flow: "reset-verification", email, code, newPassword: password });
      setAccountSignedIn(true);
      router.replace("/password-changed");
    } catch (error) {
      if (errorCode(error) === "INVALID_CODE") expired();
      else setBanner(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const rulesHelp = "Use at least 8 characters, one letter and one number.";

  return (
    <AuthScreen
      art="011"
      nav="back"
      navTitle="Account security"
      title={"Reset your\npassword"}
      subtitle={email ? `Reset the password for ${email}.` : undefined}
      pinFooter
      footer={<Action label="Save password" icon={DArrow} loading={busy} onPress={() => void submit()} />}
    >
      {banner !== null && (
        <T size={14} lh={19} color="danger" accessibilityLiveRegion="polite">
          {banner}
        </T>
      )}
      <Field
        icon={DLock}
        label="New password"
        placeholder="Enter a password"
        password
        value={password}
        onChangeText={(t) => {
          setPassword(t);
          setErrors((e) => ({ ...e, password: undefined }));
        }}
        error={errors.password}
        helper={rulesHelp}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        onSubmitEditing={() => againRef.current?.focus()}
      />
      <Field
        ref={againRef}
        icon={DLock}
        label="Confirm password"
        placeholder="Repeat password"
        password
        value={again}
        onChangeText={(t) => {
          setAgain(t);
          setErrors((e) => ({ ...e, again: undefined }));
        }}
        error={errors.again}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={() => void submit()}
      />
    </AuthScreen>
  );
}

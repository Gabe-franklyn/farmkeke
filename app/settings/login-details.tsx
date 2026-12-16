// M-83 Login details: change email and/or password (current password required).
// Farmers' phone number shows here from Phase 3. Look: 043.
import { api } from "@convex/_generated/api";
import { useAction } from "convex/react";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { Page } from "@/components/design/Page";
import { Action, Field, Link, PageHead, Spinner, T } from "@/components/design/primitives";
import { DLock, DMail, DPhone } from "@/components/icons/design";
import { PasswordRules } from "@/components/ui";
import { useAccount } from "@/features/account/useAccount";
import { errorCode, errorMessage } from "@/lib/errors";
import { isEmail, passwordRules } from "@/lib/session";

export default function LoginDetails() {
  const viewer = useAccount();
  const changeEmail = useAction(api.account.changeEmail);
  const changePassword = useAction(api.account.changePassword);

  const [email, setEmail] = useState("");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [errors, setErrors] = useState<{ email?: string; current?: string; next?: string }>({});
  const [banner, setBanner] = useState<{ tone: "brand" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (viewer?.email) setEmail(viewer.email);
  }, [viewer?.email]);

  const emailChanged = viewer !== undefined && email.trim().toLowerCase() !== (viewer.email ?? "");
  const passwordChanging = next.length > 0;

  const save = async () => {
    const problems: typeof errors = {};
    if (emailChanged && !isEmail(email)) problems.email = "Enter a full email address, like name@example.com.";
    if (passwordChanging && !passwordRules(next).every((r) => r.met)) problems.next = "Your new password needs all three below.";
    if (current.length === 0) problems.current = "Enter your current password to save changes.";
    setErrors(problems);
    setBanner(null);
    if (Object.keys(problems).length > 0) return;

    setBusy(true);
    try {
      if (emailChanged) await changeEmail({ newEmail: email.trim(), currentPassword: current });
      if (passwordChanging) await changePassword({ currentPassword: current, newPassword: next });
      setCurrent("");
      setNext("");
      setBanner({
        tone: "brand",
        text: passwordChanging
          ? "Saved. Other phones signed in to your account have been signed out."
          : "Saved. Use your new email next time you sign in.",
      });
    } catch (e) {
      const code = errorCode(e);
      if (code === "WRONG_PASSWORD") setErrors({ current: "That password isn't right." });
      else if (code === "EMAIL_TAKEN") setErrors({ email: "Another account already uses this email." });
      else if (code === "INVALID_EMAIL") setErrors({ email: errorMessage(e) });
      else if (code === "WEAK_PASSWORD") setErrors({ next: errorMessage(e) });
      else setBanner({ tone: "error", text: errorMessage(e) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page
      brand
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/account"))}
      footer={<Action label="Save changes" loading={busy} disabled={!emailChanged && !passwordChanging} onPress={() => void save()} />}
    >
      <PageHead title="Login details" />
      {viewer === undefined ? (
        <Spinner style={{ marginTop: 40 }} />
      ) : (
        <View style={{ marginHorizontal: 20 }}>
          {banner !== null && (
            <T size={14} lh={19} color={banner.tone === "error" ? "danger" : "accent"} style={{ marginTop: 14 }}>
              {banner.text}
            </T>
          )}
          <Field
            label="Email"
            icon={DMail}
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              setErrors((e) => ({ ...e, email: undefined }));
            }}
            error={errors.email}
            helper="Use this for sign-in and password resets. Farmers can also use their registered number."
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            style={{ marginTop: 26 }}
          />
          {viewer.phone ? <Field label="Phone number" icon={DPhone} value={viewer.phone} editable={false} style={{ marginTop: 14 }} /> : null}

          <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: 28 }}>
            Change password
          </T>
          <Field
            label="New password"
            icon={DLock}
            password
            value={next}
            onChangeText={(t) => {
              setNext(t);
              setErrors((e) => ({ ...e, next: undefined }));
            }}
            error={errors.next}
            placeholder="Leave blank to keep your password"
            autoComplete="new-password"
            textContentType="newPassword"
            style={{ marginTop: 14 }}
          />
          {passwordChanging && <PasswordRules password={next} />}
          <Field
            label="Current password"
            icon={DLock}
            password
            value={current}
            onChangeText={(t) => {
              setCurrent(t);
              setErrors((e) => ({ ...e, current: undefined }));
            }}
            error={errors.current}
            placeholder="Required to save changes"
            autoComplete="current-password"
            textContentType="password"
            style={{ marginTop: 14 }}
          />
          <Link label="Delete account" color="danger" onPress={() => router.push("/settings/delete-account")} style={{ alignSelf: "center", marginTop: 22 }} />
        </View>
      )}
    </Page>
  );
}

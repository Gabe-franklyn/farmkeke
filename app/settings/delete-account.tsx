// M-95 Delete account (required by both app stores). Look: 047.
import { api } from "@convex/_generated/api";
import { useAction, useQuery } from "convex/react";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { Stages, type Stage } from "@/components/design/order";
import { Page } from "@/components/design/Page";
import { Action, Field, Link, PageHead, T } from "@/components/design/primitives";
import { DDelete, DLock } from "@/components/icons/design";
import { errorCode, errorMessage } from "@/lib/errors";
import { useSignOut } from "@/lib/session";
import { usePrefs } from "@/store/prefs";
import { useTheme } from "@/theme/theme";

const CONSEQUENCES: Stage[] = [
  { title: "Your details are removed", note: "Name, addresses and saved items", state: "current" },
  { title: "Required records are retained", note: "Anonymised for the legally required period", state: "todo" },
  { title: "Open orders finish first", note: "We delete your account after completion", state: "todo" },
];

// Farmers (audit STORE-01): their farm closes too
const FARM_CONSEQUENCE: Stage = {
  title: "Your farm closes",
  note: "It stops taking orders now and finishes the ones it has",
  state: "current",
};

// No useAccount() guard here: it would redirect away mid-deletion. The
// server action checks the session and password (or a farmer's PIN) itself.
export default function DeleteAccount() {
  const { c } = useTheme();
  const deleteAccount = useAction(api.account.deleteAccount);
  const viewer = useQuery(api.users.viewer);
  const { farm } = useLocalSearchParams<{ farm?: string }>();
  // Farmers sign in with phone and PIN; an account without an email confirms with its PIN
  const pinOnly = viewer != null && viewer.email === null;
  const isFarmer = farm === "1" || pinOnly;
  const stages: Stage[] = isFarmer ? [FARM_CONSEQUENCE, ...CONSEQUENCES.map((x) => ({ ...x, state: "todo" as const }))] : CONSEQUENCES;
  const secretName = pinOnly ? "PIN" : farm === "1" ? "PIN or password" : "password";
  const signOut = useSignOut();
  const setAccountSignedIn = usePrefs((s) => s.setAccountSignedIn);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    if (password.length === 0) {
      setError(`Enter your ${secretName} to confirm.`);
      return;
    }
    setBusy(true);
    setBanner(null);
    // The server ends this session as part of deleting; don't treat that as
    // an unexpected sign-out (M-S6).
    setAccountSignedIn(false);
    try {
      await deleteAccount({ password });
      await signOut();
      router.replace("/settings/account-deleted");
    } catch (e) {
      setAccountSignedIn(true);
      const code = errorCode(e);
      if (code === "WRONG_PASSWORD") setError("That password isn't right.");
      else if (code === "WRONG_PIN") setError("That PIN isn't right.");
      else if (code === "PIN_LOCKED") setError("Your PIN is locked after too many tries. Reset it with Forgot PIN, then try again.");
      else setBanner(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page
      brand
      onBack={() => router.back()}
      footer={
        <>
          {banner !== null && (
            <T size={14} lh={19} color="danger">
              {banner}
            </T>
          )}
          <Action label="Delete my account" variant="destructive" loading={busy} onPress={() => void confirm()} />
          <Link label="Keep my account" onPress={() => router.back()} style={{ alignSelf: "center", marginTop: 8 }} />
        </>
      }
    >
      <PageHead title="Delete account" />
      <View style={{ flexDirection: "row", alignItems: "center", marginTop: 26, marginHorizontal: 20, minHeight: 46, borderRadius: 15, backgroundColor: c.warning, paddingHorizontal: 15 }}>
        <DDelete size={19} color={c.gold} />
        <T size={14} lh={19} color="gold" style={{ flex: 1, marginLeft: 12 }}>
          Deleting your account is permanent.
        </T>
      </View>
      <Stages stages={stages} style={{ marginTop: 24, marginHorizontal: 20 }} />
      <Field
        label={`Confirm your ${secretName}`}
        icon={DLock}
        password
        value={password}
        placeholder={`Enter your ${secretName}`}
        onChangeText={(t) => {
          setPassword(pinOnly ? t.replace(/\D/g, "").slice(0, 4) : t);
          setError(null);
        }}
        error={error}
        keyboardType={pinOnly ? "number-pad" : "default"}
        maxLength={pinOnly ? 4 : undefined}
        autoComplete={pinOnly ? "off" : "current-password"}
        textContentType={pinOnly ? "none" : "password"}
        style={{ marginTop: 14, marginHorizontal: 20 }}
      />
    </Page>
  );
}

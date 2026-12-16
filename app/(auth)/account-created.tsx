// M-52 Account created (design 008): the seedling over Rolling hills.
import { router, useLocalSearchParams } from "expo-router";
import { StateScreen } from "@/components/design/StateScreen";
import { DCheck } from "@/components/icons/design";
import { closeAuth } from "@/features/auth/navigation";

export default function AccountCreated() {
  const { name } = useLocalSearchParams<{ name?: string }>();
  const first = name?.trim().split(/\s+/)[0];
  return (
    <StateScreen
      art="008"
      icon={DCheck}
      eyebrow="Account created"
      title={first ? `Welcome, ${first}` : "Welcome to Farmkeke"}
      message="Your account is ready. You’ll stay signed in on this phone until you sign out."
      onBack={router.canGoBack() ? () => router.back() : undefined}
      action={{ label: "Continue shopping", onPress: closeAuth }}
    />
  );
}

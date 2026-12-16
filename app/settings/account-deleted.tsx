// M-96 Account deleted (048).
import { router } from "expo-router";
import { StateScreen } from "@/components/design/StateScreen";
import { DCheck } from "@/components/icons/design";

export default function AccountDeleted() {
  return (
    <StateScreen
      art="048"
      icon={DCheck}
      eyebrow="Account"
      title="Account deleted"
      message="Thank you for shopping with Farmkeke. You can still shop as a guest."
      onBack={() => router.replace("/home")}
      action={{ label: "Continue as guest", onPress: () => router.replace("/home") }}
    />
  );
}

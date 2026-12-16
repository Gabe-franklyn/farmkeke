// M-56 Password changed (design 013): the seedling over Flowing waves. Convex
// Auth signs this phone in as part of the reset, so the action continues
// instead of returning to Sign in.
import { StateScreen } from "@/components/design/StateScreen";
import { DCheck } from "@/components/icons/design";
import { closeAuth } from "@/features/auth/navigation";

export default function PasswordChanged() {
  return (
    <StateScreen
      art="013"
      icon={DCheck}
      eyebrow="Account security"
      title="Password changed"
      message="You’re signed in on this device. We signed out the other phones on your account."
      onBack={closeAuth}
      action={{ label: "Continue", onPress: closeAuth }}
    />
  );
}

// M-S7 Link not found (096): a dead deep link or removed item.
import { router } from "expo-router";
import { StateScreen } from "@/components/design/StateScreen";
import { DSearch } from "@/components/icons/design";

export default function NotFound() {
  return (
    <StateScreen
      art="096"
      icon={DSearch}
      tone="warm"
      eyebrow="Farmkeke"
      title="Page unavailable"
      message="This link may be outdated, or the item may have been removed."
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/home"))}
      action={{ label: "Go home", onPress: () => router.replace("/home") }}
    />
  );
}

// F-26 Listing submitted (084): live now (trusted farm) or sent for review.
import { router, useLocalSearchParams } from "expo-router";
import { StateScreen } from "@/components/design/StateScreen";
import { DCheck, DClock } from "@/components/icons/design";

export default function ListingSubmitted() {
  const { id, status } = useLocalSearchParams<{ id: string; status?: string }>();
  const live = status === "live";
  return (
    <StateScreen
      art="084"
      icon={live ? DCheck : DClock}
      eyebrow="Listing review"
      title={live ? "Your listing is live" : "Sent for review"}
      message={live ? "Buyers can see it on the app and farmkeke.com now." : "We check new listings within a day. Your listing goes live when approved."}
      onBack={() => router.dismissTo("/listings")}
      action={{ label: "Back to listings", onPress: () => router.dismissTo("/listings") }}
      link={{ label: "View listing", onPress: () => router.replace(`/listing/${id}`) }}
    />
  );
}

// F-25 Listing preview (083): see it as buyers will, then submit (F-31 resubmit).
import { api } from "@convex/_generated/api";
import type { ListingStep as StepKey } from "@convex/lib/listing";
import { useMutation } from "convex/react";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Action, ChoiceChip, Guidance, PageHead, Spinner, T, TopBar } from "@/components/design/primitives";
import { DArrow, DInfo } from "@/components/icons/design";
import { LISTING_STEPS } from "@/features/listings/ListingStep";
import { useListing } from "@/features/listings/useListing";
import { ProductDetailView } from "@/features/product/ProductDetailView";
import { errorCode, errorMessage } from "@/lib/errors";
import { useTheme } from "@/theme/theme";

export default function ListingPreview() {
  const { c } = useTheme();
  const { listingId, listing } = useListing();
  const submit = useMutation(api.listings.submit);
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const problems = listing ? (Object.entries(listing.problems) as [StepKey, string[]][]) : [];
  const alreadyOut = listing?.status === "live" || listing?.status === "under_review" || listing?.status === "paused";

  const send = async () => {
    setBusy(true);
    setBanner(null);
    try {
      const { status } = await submit({ listingId });
      router.replace({ pathname: `/listing/${listingId}/submitted`, params: { status } });
    } catch (e) {
      const code = errorCode(e);
      setBanner(
        code === "INCOMPLETE"
          ? "Some details are missing. Fix the sections marked above."
          : code === "FARM_SUSPENDED"
            ? "Selling is paused on your farm, so this can't go live right now."
            : errorMessage(e),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: c.canvas }}>
      <TopBar brand onBack={() => (router.canGoBack() ? router.back() : router.replace("/listings"))} />
      {listing === undefined ? (
        <Spinner style={{ marginTop: 60 }} />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <PageHead title="Listing preview" detail="This is how your listing appears to buyers." />
          <View style={{ marginTop: 18, marginHorizontal: 20, gap: 10 }}>
            {listing.status === "needs_changes" && listing.reviewNote ? (
              <Guidance icon={DInfo} tone="warning">{`Farmkeke asked for changes: ${listing.reviewNote}`}</Guidance>
            ) : null}
            {problems.map(([step, messages]) => (
              <Pressable key={step} accessibilityRole="button" onPress={() => router.push({ pathname: `/listing/${listingId}/${step}`, params: { edit: "1" } })}>
                <Guidance icon={DInfo} tone="warning">{`${LISTING_STEPS.find((st) => st.key === step)?.title}: ${messages.join(", ")}. Tap to fix.`}</Guidance>
              </Pressable>
            ))}
          </View>
          <ProductDetailView
            name={listing.name}
            photos={listing.photos.map((p) => p.url)}
            units={listing.units}
            description={listing.description}
            harvestedOn={listing.harvestedOn}
            delivery={listing.delivery}
            pickup={listing.pickup}
            farm={listing.farm}
          />
          <View style={{ marginHorizontal: 20, marginTop: 8, marginBottom: 20 }}>
            <T size={20} weight={700} lh={26} ls={-3}>
              Change something
            </T>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 14 }}>
              {LISTING_STEPS.slice(0, 4).map((st) => (
                <ChoiceChip key={st.key} role="checkbox" label={st.short} on={false} onPress={() => router.push({ pathname: `/listing/${listingId}/${st.key}`, params: { edit: "1" } })} />
              ))}
            </View>
          </View>
        </ScrollView>
      )}
      <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 11, gap: 10 }}>
        {banner !== null ? (
          <T size={14} lh={19} color="danger">
            {banner}
          </T>
        ) : null}
        {alreadyOut ? (
          <Action label="Done" onPress={() => router.back()} />
        ) : (
          <Action
            label={listing?.farm.trusted ? "Publish listing" : listing?.status === "needs_changes" ? "Resubmit for review" : "Submit for review"}
            icon={DArrow}
            loading={busy}
            disabled={listing === undefined || problems.length > 0}
            onPress={() => void send()}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

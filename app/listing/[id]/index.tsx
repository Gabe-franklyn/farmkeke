// A listing's own page in farmer mode: status, F-31 staff reason, F-28 quick
// update, F-27 edit by section, F-29 pause / out of stock / delete. Look: 078.
import { router } from "expo-router";
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { Page } from "@/components/design/Page";
import { Action, Guidance, Link, NavRow, Spinner, T } from "@/components/design/primitives";
import type { IconComponent } from "@/components/icons";
import { DArrow, DCamera, DCard, DClock, DEye, DInfo, DLeaf, DStore, DTruck } from "@/components/icons/design";
import { Tile } from "@/features/farm/ui";
import { ConfirmActionSheet, type ListingAction } from "@/features/listings/ConfirmActionSheet";
import { QuickUpdateSheet } from "@/features/listings/QuickUpdateSheet";
import { STATUS_BADGE, stockLabel, tabOf } from "@/features/listings/status";
import { useListing } from "@/features/listings/useListing";
import { formatNaira } from "@/lib/money";
import { useTheme } from "@/theme/theme";

export default function ListingPage() {
  const { c } = useTheme();
  const { listingId, listing } = useListing();
  const [quick, setQuick] = useState(false);
  const [action, setAction] = useState<ListingAction | null>(null);

  const back = () => (router.canGoBack() ? router.back() : router.replace("/listings"));
  if (listing === undefined) {
    return (
      <Page title="Manage listing" onBack={back}>
        <Spinner style={{ marginTop: 60 }} />
      </Page>
    );
  }

  const tab = tabOf(listing);
  const badge = STATUS_BADGE[tab];
  const editSection = (key: string) => router.push({ pathname: `/listing/${listingId}/${key}`, params: { edit: "1" } });
  const first = listing.units[0];
  const cover = listing.photos[0]?.url ?? null;
  const tiles: { key: string; icon: IconComponent; label: string }[] = [
    { key: "photos", icon: DCamera, label: "Photos" },
    { key: "details", icon: DLeaf, label: "About" },
    { key: "pricing", icon: DCard, label: "Price & stock" },
  ];

  return (
    <Page title="Manage listing" onBack={back}>
      <View style={{ marginTop: 27, marginHorizontal: 20, flexDirection: "row", minHeight: 204, borderRadius: 22, overflow: "hidden", backgroundColor: c.soft }}>
        {cover ? (
          <Image source={{ uri: cover }} style={{ width: 157, alignSelf: "stretch" }} contentFit="cover" />
        ) : (
          <View style={{ width: 157, alignSelf: "stretch", backgroundColor: c.rule, alignItems: "center", justifyContent: "center" }}>
            <DLeaf size={30} color={c.secondary} />
          </View>
        )}
        <View style={{ flex: 1, paddingTop: 18, paddingHorizontal: 15, paddingBottom: 16 }}>
          <View style={{ alignSelf: "flex-start", height: 26, borderRadius: 13, paddingHorizontal: 12, justifyContent: "center", backgroundColor: c.selection }}>
            <T size={12} weight={600} lh={16} color="accent">
              {badge.label}
            </T>
          </View>
          <T size={20} weight={700} lh={26} ls={-3} numberOfLines={2} style={{ marginTop: 14 }}>
            {listing.name || "Untitled listing"}
          </T>
          <T size={15} weight={500} lh={20} style={{ marginTop: 8 }}>
            {first ? `${formatNaira(first.priceKobo)} per ${first.singular}` : "No price yet"}
          </T>
          {first ? (
            <T size={14} lh={19} color={first.stock === 0 ? "danger" : "secondary"} style={{ marginTop: 6 }}>
              {first.stock === 0 ? "Sold out" : stockLabel(first)}
              {listing.units.length > 1 ? ` · +${listing.units.length - 1} more` : ""}
            </T>
          ) : null}
          <View style={{ flex: 1 }} />
          {listing.status !== "draft" && listing.units.length > 0 ? (
            <Pressable accessibilityRole="button" onPress={() => setQuick(true)} hitSlop={8} style={({ pressed }) => ({ marginTop: 14, flexDirection: "row", alignItems: "center", opacity: pressed ? 0.7 : 1 })}>
              <T size={15} weight={600} lh={20} color="accent" style={{ flex: 1 }}>
                Update price or stock
              </T>
              <DArrow size={21} color={c.accent} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={{ marginTop: 14, marginHorizontal: 20, gap: 12 }}>
        {listing.status === "under_review" && listing.expectedReviewAt ? (
          <Guidance icon={DClock}>{`Under review. Decision expected by ${new Date(listing.expectedReviewAt).toLocaleString("en-NG", { weekday: "short", hour: "numeric", minute: "2-digit" })}.`}</Guidance>
        ) : null}
        {listing.status === "needs_changes" ? (
          <>
            <Guidance icon={DInfo} tone="warning">{`Farmkeke asked for changes: ${listing.reviewNote ?? "see the note from our team."}`}</Guidance>
            <Action label="Edit and resubmit" icon={DArrow} onPress={() => router.push(`/listing/${listingId}/preview`)} />
          </>
        ) : null}
        {listing.status === "draft" ? <Action label="Continue this draft" icon={DArrow} onPress={() => router.push(`/listing/${listingId}/preview`)} /> : null}
      </View>

      <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: 24, marginHorizontal: 20 }}>
        Edit listing
      </T>
      <View style={{ flexDirection: "row", gap: 9, marginTop: 16, marginHorizontal: 20 }}>
        {tiles.map((t) => (
          <Tile key={t.key} icon={t.icon} label={t.label} value="" onPress={() => editSection(t.key)} />
        ))}
      </View>
      <View style={{ marginTop: 6, marginHorizontal: 20 }}>
        <NavRow compact icon={DTruck} title="Delivery and pickup" onPress={() => editSection("fulfilment")} />
        <NavRow compact icon={DEye} title="Preview as a buyer" onPress={() => router.push(`/listing/${listingId}/preview`)} last />
      </View>
      {listing.status === "live" ? (
        <Guidance icon={DInfo} style={{ marginTop: 14, marginHorizontal: 20 }}>
          {`Price, stock and delivery changes apply immediately. Other edits may need review${listing.farm.trusted ? ", except for trusted farms like yours" : ""}.`}
        </Guidance>
      ) : null}

      <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: 24, marginHorizontal: 20 }}>
        Status
      </T>
      <View style={{ marginTop: 6, marginHorizontal: 20 }}>
        {listing.status === "live" ? <NavRow compact icon={DClock} title="Pause listing" subtitle="Hide it from buyers for now" onPress={() => setAction("pause")} /> : null}
        {listing.status === "paused" ? <NavRow compact icon={DClock} title="Resume listing" subtitle="Show it to buyers again" onPress={() => setAction("resume")} /> : null}
        {listing.status !== "draft" && !listing.outOfStock ? (
          <NavRow compact icon={DStore} title="Mark out of stock" subtitle="Keep the listing visible" onPress={() => setAction("out_of_stock")} last />
        ) : null}
      </View>
      <Link label="Delete listing" color="danger" onPress={() => setAction("delete")} style={{ alignSelf: "center", marginTop: 20 }} />

      <QuickUpdateSheet listingId={listingId} units={listing.units} visible={quick} onClose={() => setQuick(false)} />
      <ConfirmActionSheet
        action={action}
        listingIds={[listingId]}
        onClose={() => setAction(null)}
        onDone={(done) => {
          if (done === "delete") router.back();
        }}
      />
    </Page>
  );
}

// F-24 Add listing: fulfilment (and F-27 edit; 082).
import { api } from "@convex/_generated/api";
import { useMutation } from "convex/react";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { Switch, T } from "@/components/design/primitives";
import type { IconComponent } from "@/components/icons";
import { DPin, DTruck } from "@/components/icons/design";
import { ListingStep } from "@/features/listings/ListingStep";
import { useListing } from "@/features/listings/useListing";
import { errorMessage } from "@/lib/errors";
import { useTheme } from "@/theme/theme";

export default function ListingFulfilment() {
  const { listingId, listing, editing } = useListing();
  const save = useMutation(api.listings.saveFulfilment);
  const [delivery, setDelivery] = useState(true);
  const [pickup, setPickup] = useState(true);
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadedId = listing?._id;
  useEffect(() => {
    if (!listing) return;
    setDelivery(listing.delivery);
    setPickup(listing.pickup);
  }, [loadedId]); // load once

  const onSave = async () => {
    if (!delivery && !pickup) {
      setBanner("Choose delivery, pickup or both.");
      return false;
    }
    setBusy(true);
    setBanner(null);
    try {
      await save({ listingId, delivery, pickup });
      return true;
    } catch (e) {
      setBanner(errorMessage(e));
      return false;
    } finally {
      setBusy(false);
    }
  };

  return (
    <ListingStep
      stepKey="fulfilment"
      listingId={listingId}
      editing={editing}
      intro="A Farmkeke rider collects every order from your farm. Choose where it can go next."
      loading={listing === undefined}
      banner={banner}
      busy={busy}
      onSave={onSave}
    >
      <Option
        icon={DTruck}
        title="Delivery to the buyer"
        body="The rider takes suitable produce to the buyer's door."
        selected={delivery}
        onChange={setDelivery}
      />
      <Option
        icon={DPin}
        title="Pickup at your farm"
        body="Enter the buyer's four-digit code when you hand over the order."
        selected={pickup}
        onChange={setPickup}
      />
    </ListingStep>
  );
}

/** A soft card with an icon, title and line, and a switch (082). */
function Option({ icon: Icon, title, body, selected, onChange }: { icon: IconComponent; title: string; body: string; selected: boolean; onChange: (on: boolean) => void }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", minHeight: 88, borderRadius: 16, backgroundColor: selected ? c.selection : c.soft, paddingLeft: 17, paddingRight: 15, paddingVertical: 14 }}>
      <Icon size={22} color={c.accent} />
      <View style={{ flex: 1, marginLeft: 16, marginRight: 12 }}>
        <T size={16} weight={600} lh={21}>
          {title}
        </T>
        <T size={13} lh={19} color="secondary" style={{ marginTop: 3 }}>
          {body}
        </T>
      </View>
      <Switch value={selected} label={title} onChange={onChange} />
    </View>
  );
}

// M-19 Add to cart: choose the unit and quantity, then add. Opened from any
// product card's "+" or the product page (useShopUi.openAdd). Reads the
// listing fresh, so the price and stock are current. Look: 098.
import { api } from "@convex/_generated/api";
import { useQuery } from "convex/react";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { ItemLine } from "@/components/design/order";
import { Action, ChoiceChip, Guidance, Link, Spinner, T } from "@/components/design/primitives";
import { DArrow, DInfo } from "@/components/icons/design";
import { BottomSheet } from "@/components/ui";
import { Stepper } from "@/features/product/ProductDetailView";
import { formatNaira } from "@/lib/money";
import { useCart } from "@/store/cart";
import { useShopUi } from "@/store/shopUi";
import { showToast } from "@/store/toast";


export function AddToCartSheet() {
  const listingId = useShopUi((s) => s.addingId);
  const close = useShopUi((s) => s.closeAdd);
  return (
    <BottomSheet visible={listingId !== null} onClose={close}>
      {listingId !== null ? <SheetBody key={listingId} listingId={listingId} onClose={close} /> : null}
    </BottomSheet>
  );
}

function SheetBody({ listingId, onClose }: { listingId: string; onClose: () => void }) {
  const listing = useQuery(api.checkout.listingForCart, { listingId });
  const add = useCart((s) => s.add);
  const inCart = useCart((s) => s.lines);
  const [unitId, setUnitId] = useState<string | null>(null);
  const [qty, setQty] = useState<number | null>(null);

  if (listing === undefined) {
    return <Spinner style={{ marginVertical: 40 }} />;
  }

  const buyable = listing?.available ? listing.units.filter((u) => u.stock >= Math.max(1, u.minOrder)) : [];
  if (listing === null || buyable.length === 0) {
    return (
      <View style={{ gap: 12 }}>
        <T size={20} weight={700} lh={26} ls={-3}>
          {listing === null ? "This product isn't available" : `${listing.name} is sold out`}
        </T>
        <T size={15} lh={21} color="secondary">
          The farm has none to sell right now. Have a look at similar produce instead.
        </T>
        <Action
          label="See the product"
          variant="soft"
          onPress={() => {
            onClose();
            router.push(`/product/${listingId}`);
          }}
        />
      </View>
    );
  }

  const unit = buyable.find((u) => u.unitId === unitId) ?? buyable[0]!;
  const min = Math.max(1, unit.minOrder);
  const already = inCart.find((l) => l.listingId === listing.id && l.unitId === unit.unitId)?.quantity ?? 0;
  const room = Math.max(0, unit.stock - already);
  const quantity = Math.min(Math.max(qty ?? min, min), Math.max(room, min));

  const confirm = () => {
    add({
      listingId: listing.id,
      unitId: unit.unitId,
      quantity,
      priceKobo: unit.priceKobo,
      name: listing.name,
      unitSingular: unit.singular,
      unitPlural: unit.plural,
      farmId: listing.farmId,
      farmName: listing.farmName,
      imageUrl: listing.imageUrl,
      minOrder: unit.minOrder,
      stock: unit.stock,
    });
    onClose();
    showToast({ message: `${listing.name} added to your cart`, action: { label: "View cart", href: "/cart" } });
  };

  return (
    <View>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header" style={{ flex: 1 }}>
          Add to cart
        </T>
        <Link label="Close" onPress={onClose} />
      </View>
      <View style={{ marginTop: 16 }}>
        <ItemLine
          name={listing.name}
          detail={`${quantity} ${quantity === 1 ? unit.singular : unit.plural}${min > 1 ? ` · at least ${min}` : ""} · ${room} left${already > 0 ? ` (${already} in cart)` : ""}`}
          price={formatNaira(unit.priceKobo)}
          imageUrl={listing.imageUrl}
        />
      </View>
      {buyable.length > 1 ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 12 }} accessibilityRole="radiogroup" accessibilityLabel="Size">
          {buyable.map((u) => (
            <ChoiceChip
              key={u.unitId}
              label={`${u.singular[0]!.toUpperCase()}${u.singular.slice(1)} · ${formatNaira(u.priceKobo)}`}
              on={u.unitId === unit.unitId}
              onPress={() => {
                setUnitId(u.unitId);
                setQty(null);
              }}
            />
          ))}
        </View>
      ) : null}
      <View style={{ alignItems: "center", marginTop: 8 }}>
        <Stepper value={quantity} min={min} max={Math.max(room, min)} onChange={setQty} label={unit.plural} />
      </View>
      {room < min ? (
        <Guidance icon={DInfo} tone="warning" style={{ marginTop: 22 }}>{`You already have all the ${unit.plural} the farm has in your cart.`}</Guidance>
      ) : (
        <Action label={`Add to cart   ·   ${formatNaira(unit.priceKobo * quantity)}`} icon={DArrow} onPress={confirm} style={{ marginTop: 23 }} />
      )}
    </View>
  );
}

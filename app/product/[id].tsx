// M-17 Product detail (design 020): photos with the
// quantity stepper, price per unit, other units, the farm, delivery and
// pickup, then "Add To Cart", which adds the chosen unit and quantity
// straight away. M-18 opens a photo full screen. M-22 when the listing is
// sold out, paused or removed.
import { api } from "@convex/_generated/api";
import { Pop } from "@/components/motion/feedback";
import { Reveal } from "@/components/motion/reveal";
import { useMutation, useQuery } from "convex/react";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { BoxRemove } from "@/components/icons";
import { Link, TopBar } from "@/components/design/primitives";
import { formatNaira } from "@/lib/money";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Skeleton, StatusScreen } from "@/components/ui";
import { SignInPromptSheet } from "@/features/auth/SignInPromptSheet";
import { ProductDetailView } from "@/features/product/ProductDetailView";
import { PhotoViewer } from "@/features/shop/PhotoViewer";
import { ProductRow } from "@/features/shop/ProductRow";
import { useShopContext } from "@/features/shop/useShopContext";
import { useCart, useCartSummary } from "@/store/cart";
import { showToast } from "@/store/toast";
import { useScreenWidth } from "@/theme/useScreenSize";
import { useTheme } from "@/theme/theme";

export default function ProductPage() {
  const { c } = useTheme();
  const { id, img } = useLocalSearchParams<{ id: string; img?: string }>();
  const width = useScreenWidth();
  const { today, serviceAreaId } = useShopContext();
  const product = useQuery(api.storefront.product, { id, today, ...(serviceAreaId ? { serviceAreaId } : {}) });
  const viewer = useQuery(api.users.viewer);
  const saved = useQuery(api.favorites.isSaved, { listingId: id });
  const toggleSave = useMutation(api.favorites.toggle);
  const add = useCart((s) => s.add);
  const lines = useCart((s) => s.lines);
  const { count } = useCartSummary();
  const [qty, setQty] = useState<number | null>(null);
  const insets = useSafeAreaInsets();
  const [unitId, setUnitId] = useState<string>();
  const [photo, setPhoto] = useState<number | null>(null);
  const [askSignIn, setAskSignIn] = useState(false);

  const back = () => (router.canGoBack() ? router.back() : router.replace("/home"));

  if (product === undefined) {
    return (
      <SafeAreaView edges={["bottom"]} style={styles.screen}>
        {/* The photo the shopper tapped is already cached, so it shows at once (APK #8) */}
        {img ? (
          <Image source={{ uri: img }} style={{ width, height: Math.round(width * 1.02) }} contentFit="cover" cachePolicy="memory-disk" />
        ) : (
          <Skeleton height={Math.round(width * 1.02)} radius={0} />
        )}
        <View style={styles.loading}>
          <Skeleton height={28} width={220} />
          <Skeleton height={22} width={140} />
          <Skeleton height={72} radius={17} />
        </View>
      </SafeAreaView>
    );
  }

  // M-22: removed, paused, sold out or the farm is away
  if (product === null || !("id" in product) || (product.available === false && product.reason !== "farm_on_break")) {
    const name = product?.name ?? null;
    const reason = product && "reason" in product ? product.reason : "removed";
    return (
      <StatusScreen
        icon={BoxRemove}
        tone="brand"
        title={name ? `${name} isn't available` : "This product isn't available"}
        message={
          reason === "farm_unavailable"
            ? "The farm isn't selling on Farmkeke right now."
            : reason === "removed"
              ? "The farm has removed this product."
              : "The farm has paused this product for now. Here are similar ones you can buy."
        }
        actions={<Button label="Keep shopping" onPress={() => router.replace("/home")} />}
      >
        {product?.similar && product.similar.length > 0 ? (
          <View style={styles.similarInStatus}>
            <ProductRow title="Similar items" items={product.similar} />
          </View>
        ) : null}
      </StatusScreen>
    );
  }

  const onBreak = product.available === false;
  const unit = product.units.find((u) => u.unitId === unitId) ?? product.units.find((u) => u.stock > 0) ?? product.units[0];
  const canBuy = !onBreak && product.inStock && unit !== undefined && unit.stock > 0;
  // The stepper runs from the minimum order up to what's left after what's already in the cart.
  const min = Math.max(1, unit?.minOrder ?? 1);
  const already = lines.find((l) => l.listingId === product.id && l.unitId === unit?.unitId)?.quantity ?? 0;
  const room = Math.max(0, (unit?.stock ?? 0) - already);
  const quantity = Math.min(Math.max(qty ?? min, min), Math.max(room, min));
  const full = room < min;

  const addToCart = () => {
    if (!unit || full) return;
    add({
      listingId: product.id,
      unitId: unit.unitId,
      quantity,
      priceKobo: unit.priceKobo,
      name: product.name,
      unitSingular: unit.singular,
      unitPlural: unit.plural,
      farmId: product.farm.id,
      farmName: product.farm.name,
      imageUrl: product.photos[0] ?? null,
      minOrder: unit.minOrder,
      stock: unit.stock,
    });
    setQty(null);
    showToast({ message: `${product.name} added to your cart`, action: { label: "View cart", href: "/cart" } });
  };

  const save = async () => {
    if (!viewer || viewer.isGuest) return setAskSignIn(true);
    await toggleSave({ listingId: product.id });
  };

  const price = unit ? formatNaira(unit.priceKobo * quantity) : "";

  return (
    <SafeAreaView edges={["top"]} style={[styles.screen, { backgroundColor: c.canvas }]}>
      <Reveal index={0}>
        <TopBar
          title="Product details"
          onBack={back}
          right={
            // Adding to the cart pops the cart link
            <Pop trigger={count} scaleTo={1.15}>
              <Link label={count > 0 ? `Cart (${count})` : "Cart"} onPress={() => router.navigate("/cart")} />
            </Pop>
          }
        />
      </Reveal>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 27, paddingBottom: 24 + insets.bottom }}>
        <ProductDetailView
          name={product.name}
          photos={product.photos}
          units={product.units}
          category={product.category?.name ?? null}
          description={product.description ?? undefined}
          harvestedOn={product.harvestedOn ?? undefined}
          delivery={product.delivery}
          pickup={product.pickup}
          farm={product.farm}
          selectedUnitId={unit?.unitId}
          onSelectUnit={(next) => {
            setUnitId(next);
            setQty(null);
          }}
          quantity={canBuy && !full ? { value: quantity, min, max: Math.max(room, min), onChange: setQty } : undefined}
          saved={{ value: saved === true, onToggle: () => void save() }}
          onPhotoPress={product.photos.length > 0 ? setPhoto : undefined}
          onFarmPress={() => router.push(`/farm/${product.farm.id}`)}
          deliveryNote={`${product.deliveryArea ? `To ${product.deliveryArea.name} • ` : ""}Priced after acceptance`}
          pickupNote={`${product.farm.lga}, ${product.farm.state} • No fee`}
          buy={
            onBreak
              ? { note: `${product.farm.name} is taking a short break. Check back soon.` }
              : {
                  label: !canBuy ? "Sold out" : full ? "All in your cart" : `Add to cart   ·   ${price}`,
                  disabled: !canBuy || full,
                  onPress: addToCart,
                }
          }
        />
        <View style={styles.rows}>
          <ProductRow title={`More from ${product.farm.name}`} items={product.moreFromFarm} />
          <ProductRow title="Similar items" items={product.similar} />
        </View>
      </ScrollView>

      <PhotoViewer photos={product.photos} start={photo} name={product.name} onClose={() => setPhoto(null)} />
      <SignInPromptSheet
        visible={askSignIn}
        onClose={() => setAskSignIn(false)}
        title="Sign in to save items"
        message="Keep a list of produce you love, and we'll tell you when sold-out items are back."
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  loading: { padding: 20, gap: 12 },
  rows: { gap: 30, paddingTop: 26 },
  similarInStatus: { marginHorizontal: -20, alignSelf: "stretch" },
});

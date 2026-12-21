import { Tabs } from "expo-router";
import { View } from "react-native";
import { OfflineBanner } from "@/components/ui";
import { TabBar } from "@/features/shell/TabBar";
import { cartProductCount, useCart } from "@/store/cart";
import { tabTransition } from "@/theme/navigation";
import { colors } from "@/theme/tokens";
import { useScheme } from "@/theme/theme";

export default function ShopTabs() {
  useScheme();
  const cartCount = useCart(cartProductCount);
  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <Tabs
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.canvas }, ...tabTransition }}
        tabBar={(props) => (
          <>
            <OfflineBanner />
            <TabBar state={props.state} navigation={props.navigation} badges={{ cart: cartCount }} />
          </>
        )}
      >
        <Tabs.Screen name="home" />
        <Tabs.Screen name="categories" />
        <Tabs.Screen name="cart" />
        <Tabs.Screen name="orders" />
        <Tabs.Screen name="account" />
      </Tabs>
    </View>
  );
}

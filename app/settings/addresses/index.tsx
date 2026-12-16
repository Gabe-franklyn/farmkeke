// M-84 Saved addresses (045): each address as a soft card with its label
// icon, an Edit button, the label eyebrow, the street and the area and
// landmark; the default first. With none saved, the 115 state.
import { api } from "@convex/_generated/api";
import { useQuery } from "convex/react";
import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { Page } from "@/components/design/Page";
import { Action, Eyebrow, PageHead, Spinner, T } from "@/components/design/primitives";
import { StateScreen } from "@/components/design/StateScreen";
import { DHome, DPin } from "@/components/icons/design";
import { useIsOffline } from "@/components/ui";
import { ADDRESS_LABELS } from "@/features/account/addressLabels";
import { useAccount } from "@/features/account/useAccount";
import { useTheme } from "@/theme/theme";

export default function SavedAddresses() {
  const { c } = useTheme();
  useAccount();
  const addresses = useQuery(api.addresses.list);
  const offline = useIsOffline();
  const add = () => router.push("/settings/addresses/new");
  const back = () => (router.canGoBack() ? router.back() : router.replace("/account"));

  if (addresses !== undefined && addresses.length === 0) {
    return (
      <StateScreen
        art="115"
        icon={DPin}
        eyebrow="Addresses"
        title="No saved addresses"
        message="Save your delivery locations for a faster checkout."
        onBack={back}
        action={{ label: "Add address", onPress: add }}
      />
    );
  }

  const sorted = addresses ? [...addresses].sort((a, b) => Number(b.isDefault) - Number(a.isDefault)) : [];
  return (
    <Page brand onBack={back}>
      <PageHead title="Saved addresses" />
      {addresses === undefined ? (
        offline ? (
          <T size={15} lh={21} color="secondary" style={{ marginTop: 26, marginHorizontal: 20 }}>
            Can't load your addresses. Check your mobile data or Wi-Fi, then try again.
          </T>
        ) : (
          <Spinner style={{ marginTop: 40 }} />
        )
      ) : (
        <View style={{ marginTop: 26, marginHorizontal: 20, gap: 14 }}>
          {sorted.map((address) => {
            const label = ADDRESS_LABELS[address.label];
            const where = [address.area?.name, address.landmark].filter(Boolean).join(" • ");
            return (
              <View key={address._id} style={{ borderRadius: 24, backgroundColor: c.soft, paddingTop: 17, paddingHorizontal: 17, paddingBottom: 42 }}>
                <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" }}>
                  <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: address.isDefault ? c.action : c.card, alignItems: "center", justifyContent: "center" }}>
                    <DHome size={21} color={address.isDefault ? c.onAction : c.accent} />
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Edit ${label}${address.isDefault ? ", default" : ""}: ${address.street}`}
                    onPress={() => router.push(`/settings/addresses/${address._id}`)}
                    style={({ pressed }) => ({ width: 84, height: 43, borderRadius: 17, backgroundColor: c.card, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.7 : 1 })}
                  >
                    <T size={15} weight={600} lh={20} color="accent">
                      Edit
                    </T>
                  </Pressable>
                </View>
                <Eyebrow style={{ marginTop: 26, marginLeft: 2 }}>{address.isDefault ? `${label} / Default` : label}</Eyebrow>
                <T size={23} weight={700} lh={30} ls={-3} style={{ marginTop: 13, marginLeft: 1 }}>
                  {address.street}
                </T>
                {where ? (
                  <T size={15} lh={20} color="secondary" style={{ marginTop: 12, marginLeft: 2 }}>
                    {where}
                  </T>
                ) : null}
              </View>
            );
          })}
          <Action label="Add address" variant="soft" onPress={add} />
        </View>
      )}
    </Page>
  );
}

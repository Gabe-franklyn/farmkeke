// F-01 Sell on Farmkeke (056): "Sell your harvest directly to households",
// the seller photo card, Apply, and how selling works. Apply goes to the
// phone step, or back into an application already started, or to farmer mode
// for an approved farm. Farmers who already sell log in with phone and PIN.
import { preloaded, REDESIGN_PHOTOS } from "@/lib/preloadImages";
import { api } from "@convex/_generated/api";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { Stages, type Stage } from "@/components/design/order";
import { Page } from "@/components/design/Page";
import { Action, Link, T } from "@/components/design/primitives";
import { DArrow } from "@/components/icons/design";
import { nextStepPath } from "@/features/farmer/constants";
import { useSwitchMode } from "@/features/farmer/useSwitchMode";
import { errorCode, errorData, errorMessage } from "@/lib/errors";

const SELLER = REDESIGN_PHOTOS.seller;

const STEPS: Stage[] = [
  { title: "Reach nearby buyers", note: "Get orders in the app and on farmkeke.com", state: "current" },
  { title: "We collect from your farm", note: "Our riders handle delivery.", state: "todo" },
  { title: "Get paid into your bank", note: "We pay your share once the buyer confirms.", state: "todo" },
];

export default function SellOnFarmkeke() {
  const { isAuthenticated } = useConvexAuth();
  const viewer = useQuery(api.users.viewer, isAuthenticated ? {} : "skip");
  const phone = useQuery(api.phoneAuth.mine, isAuthenticated ? {} : "skip");
  const application = useQuery(api.farmerApplications.mine, isAuthenticated ? {} : "skip");
  const farm = useQuery(api.farms.mine, isAuthenticated ? {} : "skip");
  const start = useMutation(api.farmerApplications.start);
  const switchMode = useSwitchMode();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const account = viewer && !viewer.isGuest;
  const loading = isAuthenticated && (viewer === undefined || phone === undefined || application === undefined || farm === undefined);
  const inProgress = application && (application.status === "draft" || application.status === "more_info");

  const apply = async () => {
    setError(null);
    if (farm) return switchMode("farm");
    if (application && !inProgress && application.status !== "rejected") return router.push("/sell/status");
    // Sign-up starts by proving the phone, and setting a PIN
    if (!account || !phone?.hasPin) return router.push({ pathname: "/sell/phone", params: phone?.phone ? { phone: phone.phone } : {} });
    setBusy(true);
    try {
      await start({});
      router.push(inProgress && application ? nextStepPath(application.problems) : "/sell/apply/profile");
    } catch (e) {
      const code = errorCode(e);
      if (code === "REAPPLY_LATER") {
        const date = new Date(errorData<{ reapplyAfter: number }>(e).reapplyAfter ?? 0);
        setError(`You can apply again from ${date.toDateString()}.`);
      } else if (code === "ALREADY_FARMER") router.push("/sell/status");
      else setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const label = farm ? "Open farmer mode" : inProgress ? "Continue your application" : "Apply as a farmer";
  return (
    <Page title="Farmkeke for farmers" onBack={() => (router.canGoBack() ? router.back() : router.replace("/home"))}>
      <T size={32} weight={700} lh={38} ls={-3} accessibilityRole="header" style={{ marginTop: 27, marginHorizontal: 19 }}>
        {"Sell your harvest\ndirectly to households"}
      </T>
      <View style={{ marginTop: 24, marginHorizontal: 20, height: 190, borderRadius: 24, overflow: "hidden", backgroundColor: "#152D1D" }}>
        <Image source={preloaded(SELLER)} contentFit="cover" style={{ position: "absolute", top: 0, bottom: 0, left: -165, width: 591 }} accessible={false} />
        <LinearGradient
          pointerEvents="none"
          colors={["rgba(21, 45, 29, 0.95)", "rgba(21, 45, 29, 0.85)", "rgba(21, 45, 29, 0)"]}
          locations={[0, 0.55, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 227 }}
        />
        <T size={10} weight={700} lh={13} ls={12} color="#CCED98" style={{ marginTop: 28, marginLeft: 18, textTransform: "uppercase" }}>
          Get started
        </T>
        <T size={23} weight={700} lh={30} ls={-3} color="#FFFFFF" style={{ marginTop: 17, marginLeft: 17 }}>
          3 minutes
        </T>
        <T size={14} weight={500} lh={21} color="#FFFFFF" style={{ marginTop: 13, marginLeft: 18, width: 170 }}>
          We save your progress as you go.
        </T>
      </View>
      <Action label={label} icon={DArrow} loading={busy || loading} onPress={() => void apply()} style={{ marginTop: 22, marginHorizontal: 20, alignSelf: "auto" }} />
      {error ? (
        <T size={14} lh={19} color="danger" style={{ marginTop: 10, marginHorizontal: 20 }}>
          {error}
        </T>
      ) : null}
      <Link label="Already selling? Sign in" onPress={() => router.push("/sell/login")} style={{ alignSelf: "center", marginTop: 18 }} />
      <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: 26, marginHorizontal: 20 }}>
        How selling works
      </T>
      <Stages stages={STEPS} style={{ marginTop: 16, marginHorizontal: 23 }} />
      <Link label="Terms apply" color="secondary" size={13} onPress={() => router.push("/farm-settings/terms")} style={{ alignSelf: "center", marginTop: 6 }} />
    </Page>
  );
}

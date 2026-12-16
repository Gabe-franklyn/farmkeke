// F-72 Availability (087): weekly open days and holiday mode (hides listings).
import { preloaded, REDESIGN_PHOTOS } from "@/lib/preloadImages";
import { api } from "@convex/_generated/api";
import { useMutation } from "convex/react";
import { router } from "expo-router";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { Page } from "@/components/design/Page";
import { Action, NavRow, PageHead, Spinner, Switch, T } from "@/components/design/primitives";
import { DArrow, DClock } from "@/components/icons/design";
import { DayChips } from "@/features/farm/ui";
import { useFarm } from "@/features/farmer/useFarm";
import { errorMessage } from "@/lib/errors";

const HOMESTEAD = REDESIGN_PHOTOS.homestead;

export default function Availability() {
  const farm = useFarm();
  const update = useMutation(api.farms.updateAvailability);
  const [days, setDays] = useState<number[]>([]);
  const [holiday, setHoliday] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const farmId = farm?._id;
  useEffect(() => {
    if (!farm) return;
    setDays(farm.openDays);
    setHoliday(farm.holidayMode);
  }, [farmId]); // load once

  const save = async () => {
    if (days.length === 0 && !holiday) {
      setError("Choose at least one day, or turn on holiday mode.");
      return;
    }
    setBusy(true);
    setBanner(null);
    try {
      await update({ openDays: days, holidayMode: holiday });
      router.back();
    } catch (e) {
      setBanner(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page
      brand
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/farm"))}
      footer={
        <>
          {banner !== null ? (
            <T size={14} lh={19} color="danger">
              {banner}
            </T>
          ) : null}
          <Action label="Save availability" icon={DArrow} loading={busy} disabled={farm === undefined} onPress={() => void save()} />
        </>
      }
    >
      <PageHead title="Availability" />
      {farm === undefined ? (
        <Spinner style={{ marginTop: 40 }} />
      ) : (
        <View style={{ marginTop: 26, marginHorizontal: 20 }}>
          <Image source={farm.photoUrl ? { uri: farm.photoUrl } : preloaded(HOMESTEAD)} style={{ height: 164, borderRadius: 22 }} contentFit="cover" accessible={false} />
          <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: 28 }}>
            Days you take orders
          </T>
          <View style={{ marginTop: 16 }}>
            <DayChips
              value={days}
              onChange={(d) => {
                setDays(d);
                setError(null);
              }}
            />
          </View>
          {error ? (
            <T size={13} lh={18} color="danger" style={{ marginTop: 8 }}>
              {error}
            </T>
          ) : null}
          <View style={{ marginTop: 10 }}>
            <NavRow
              icon={DClock}
              title="Holiday mode"
              subtitle="Hide listings from buyers. Complete any orders already placed."
              right={<Switch value={holiday} label="Holiday mode" onChange={setHoliday} />}
            />
          </View>
        </View>
      )}
    </Page>
  );
}

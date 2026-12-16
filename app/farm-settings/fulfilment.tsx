// F-71 Fulfilment settings (088): when and where Farmkeke riders collect.
import { api } from "@convex/_generated/api";
import { useMutation } from "convex/react";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { Page } from "@/components/design/Page";
import { Action, ChoiceChip, Field, Guidance, PageHead, Spinner, T } from "@/components/design/primitives";
import { DArrow, DPin, DTruck } from "@/components/icons/design";
import { LEAD_TIMES } from "@/features/farmer/constants";
import { HoursEditor, type Hours } from "@/features/farmer/HoursEditor";
import { useFarm } from "@/features/farmer/useFarm";
import { errorMessage } from "@/lib/errors";

export default function FulfilmentSettings() {
  const farm = useFarm();
  const update = useMutation(api.farms.updateFulfilment);
  const [address, setAddress] = useState("");
  const [hours, setHours] = useState<Hours>([]);
  const [leadTime, setLeadTime] = useState<number | undefined>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const farmId = farm?._id;
  useEffect(() => {
    if (!farm) return;
    setAddress(farm.collectionAddress);
    setHours(farm.collectionHours);
    setLeadTime(farm.leadTimeHours);
  }, [farmId]); // load once

  const save = async () => {
    const problems: Record<string, string> = {};
    if (!address.trim()) problems.address = "Enter where riders should collect.";
    if (hours.length === 0) problems.hours = "Choose at least one day.";
    else if (hours[0].opens >= hours[0].closes) problems.hours = "Closing time must be after opening time.";
    if (leadTime === undefined) problems.leadTime = "Choose how long you need.";
    setErrors(problems);
    setBanner(null);
    if (Object.keys(problems).length > 0 || leadTime === undefined) return;
    setBusy(true);
    try {
      await update({ collectionAddress: address, collectionHours: hours, leadTimeHours: leadTime });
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
          <Action label="Save settings" icon={DArrow} loading={busy} disabled={farm === undefined} onPress={() => void save()} />
        </>
      }
    >
      <PageHead title="Fulfilment settings" />
      {farm === undefined ? (
        <Spinner style={{ marginTop: 40 }} />
      ) : (
        <View style={{ marginTop: 26, marginHorizontal: 20, gap: 14 }}>
          <Guidance icon={DTruck}>Riders collect from your farm during these hours. New orders follow your updated schedule.</Guidance>
          <Field label="Collection address" icon={DPin} value={address} onChangeText={setAddress} error={errors.address} />
          <HoursEditor value={hours} onChange={setHours} error={errors.hours} />
          <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: 8 }}>
            Preparation time
          </T>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }} accessibilityRole="radiogroup">
            {LEAD_TIMES.map((l) => (
              <ChoiceChip key={l.value} label={l.label} on={leadTime === l.value} onPress={() => setLeadTime(l.value)} />
            ))}
          </View>
          <T size={13} lh={18} color={errors.leadTime ? "danger" : "secondary"}>
            {errors.leadTime || "From when you accept an order to when it's ready for the rider."}
          </T>
        </View>
      )}
    </Page>
  );
}

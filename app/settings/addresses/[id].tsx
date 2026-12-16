// M-85 Add or edit address (/settings/addresses/new or /settings/addresses/<id>).
// The drop-off pin (M-35) is set on a map, as at checkout. Look: 046.
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Page } from "@/components/design/Page";
import { Action, ChoiceChip, Eyebrow, Field, Link, NavRow, PageHead, Spinner, Switch, T } from "@/components/design/primitives";
import { DArrow, DDown, DHome, DPin } from "@/components/icons/design";
import { BottomSheet, ListGroup, RadioRow } from "@/components/ui";
import { ADDRESS_LABELS, type AddressLabel } from "@/features/account/addressLabels";
import { useAccount } from "@/features/account/useAccount";
import { PinPicker } from "@/features/maps/PinPicker";
import type { Coords } from "@/features/maps/pin";
import { errorCode, errorMessage } from "@/lib/errors";
import { usePrefs } from "@/store/prefs";
import { useTheme } from "@/theme/theme";

type Area = { _id: Id<"serviceAreas">; name: string; state: string };

export default function AddressForm() {
  const { c } = useTheme();
  useAccount();
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = id === "new";
  const existing = useQuery(api.addresses.get, isNew ? "skip" : { addressId: id as Id<"addresses"> });
  const browsingArea = usePrefs((s) => s.area);

  const create = useMutation(api.addresses.create);
  const update = useMutation(api.addresses.update);
  const remove = useMutation(api.addresses.remove);

  const [label, setLabel] = useState<AddressLabel>("home");
  const [street, setStreet] = useState("");
  const [landmark, setLandmark] = useState("");
  const [area, setArea] = useState<Area | null>(null);
  const [isDefault, setIsDefault] = useState(false);
  const [pin, setPin] = useState<Coords | undefined>(undefined);
  const [errors, setErrors] = useState<{ street?: string; landmark?: string; area?: string }>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const states = useQuery(api.areas.listServedStates);
  const [pickerState, setPickerState] = useState<string | null>(null);
  const pickerAreas = useQuery(api.areas.listServiceAreas, pickerState ? { state: pickerState } : "skip");

  // Prefill: the saved address, or for a new one the area chosen for browsing.
  useEffect(() => {
    if (existing) {
      setLabel(existing.label);
      setStreet(existing.street);
      setLandmark(existing.landmark);
      setIsDefault(existing.isDefault);
      if (existing.latitude !== undefined && existing.longitude !== undefined) setPin({ latitude: existing.latitude, longitude: existing.longitude });
      if (existing.area) setArea(existing.area);
    } else if (isNew && browsingArea) {
      setArea({
        _id: browsingArea.serviceAreaId as Id<"serviceAreas">,
        name: browsingArea.name,
        state: browsingArea.state,
      });
    }
  }, [existing, isNew, browsingArea]);
  useEffect(() => {
    if (pickerState === null && states && states.length > 0) setPickerState(area?.state ?? states[0]);
  }, [pickerState, states, area]);

  const save = async () => {
    const problems: typeof errors = {};
    if (street.trim().length === 0) problems.street = "Enter the house number and street.";
    if (landmark.trim().length === 0) problems.landmark = "Add a landmark so riders can find you.";
    if (area === null) problems.area = "Choose the area.";
    setErrors(problems);
    setBanner(null);
    if (Object.keys(problems).length > 0 || area === null) return;
    setBusy(true);
    try {
      const fields = { label, street, landmark, serviceAreaId: area._id, isDefault, ...(pin ?? {}) };
      if (isNew) await create(fields);
      else await update({ addressId: id as Id<"addresses">, ...fields });
      router.back();
    } catch (e) {
      const code = errorCode(e);
      if (code === "STREET_REQUIRED") setErrors({ street: errorMessage(e) });
      else if (code === "LANDMARK_REQUIRED") setErrors({ landmark: errorMessage(e) });
      else if (code === "AREA_NOT_SERVED") setErrors({ area: errorMessage(e) });
      else setBanner(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const deleteAddress = async () => {
    setConfirmDelete(false);
    try {
      await remove({ addressId: id as Id<"addresses"> });
      router.back();
    } catch (e) {
      setBanner(errorMessage(e));
    }
  };

  const loading = !isNew && existing === undefined;

  const back = () => (router.canGoBack() ? router.back() : router.replace("/settings/addresses"));
  return (
    <Page brand onBack={back} footer={<Action label="Save address" icon={DArrow} loading={busy} disabled={loading} onPress={() => void save()} />}>
      <PageHead title={isNew ? "Add address" : "Edit address"} />
      {loading ? (
        <Spinner style={{ marginTop: 40 }} />
      ) : existing === null ? (
        <T size={15} lh={21} color="danger" style={{ marginTop: 26, marginHorizontal: 20 }}>
          This address isn't available any more.
        </T>
      ) : (
        <View style={{ marginHorizontal: 20 }}>
          {banner !== null && (
            <T size={14} lh={19} color="danger" style={{ marginTop: 14 }}>
              {banner}
            </T>
          )}
          <Eyebrow color="secondary" style={{ marginTop: 26 }}>
            Label
          </Eyebrow>
          <View style={{ flexDirection: "row", gap: 7, marginTop: 13 }} accessibilityRole="radiogroup">
            {(Object.keys(ADDRESS_LABELS) as AddressLabel[]).map((key) => (
              <ChoiceChip key={key} label={ADDRESS_LABELS[key]} on={label === key} onPress={() => setLabel(key)} />
            ))}
          </View>
          <Field
            label="Street address"
            icon={DPin}
            placeholder="House number and street"
            value={street}
            onChangeText={(t) => {
              setStreet(t);
              setErrors((e) => ({ ...e, street: undefined }));
            }}
            error={errors.street}
            autoComplete="street-address"
            textContentType="fullStreetAddress"
            style={{ marginTop: 14 }}
          />
          <Field
            label="Nearest landmark"
            icon={DPin}
            placeholder="A church, school or junction nearby"
            value={landmark}
            onChangeText={(t) => {
              setLandmark(t);
              setErrors((e) => ({ ...e, landmark: undefined }));
            }}
            error={errors.landmark}
            style={{ marginTop: 14 }}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Area: ${area ? `${area.name}, ${area.state}` : "not chosen"}. Change area`}
            onPress={() => setPicking(true)}
            style={{ marginTop: 14 }}
          >
            <View pointerEvents="none">
              <Field
                label="Area"
                icon={DPin}
                value={area ? `${area.name}, ${area.state}` : ""}
                placeholder="Choose the area"
                editable={false}
                error={errors.area}
                trailing={<DDown size={20} color={c.text} />}
              />
            </View>
          </Pressable>
          <View style={{ marginTop: 8 }}>
            <PinPicker value={pin} onChange={setPin} />
          </View>
          <NavRow
            icon={DHome}
            iconColor="text"
            title="Make this my default address"
            right={<Switch value={isDefault} label="Make this my default address" onChange={setIsDefault} />}
          />
          {!isNew && <Link label="Delete address" color="danger" onPress={() => setConfirmDelete(true)} style={{ alignSelf: "center", marginTop: 20 }} />}
        </View>
      )}

      <BottomSheet visible={picking} onClose={() => setPicking(false)}>
        <T size={20} weight={700} lh={26} ls={-3}>
          Choose the area
        </T>
        {states !== undefined && states.length > 1 && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
            {states.map((st) => (
              <ChoiceChip key={st} label={st} on={st === pickerState} onPress={() => setPickerState(st)} />
            ))}
          </View>
        )}
        <ScrollView style={{ maxHeight: 360 }}>
          <ListGroup>
            {(pickerAreas ?? []).map((a) => (
              <RadioRow
                key={a._id}
                title={a.name}
                subtitle={a.lga}
                selected={area?._id === a._id}
                onPress={() => {
                  setArea({ _id: a._id, name: a.name, state: a.state });
                  setErrors((e) => ({ ...e, area: undefined }));
                  setPicking(false);
                }}
              />
            ))}
          </ListGroup>
        </ScrollView>
      </BottomSheet>

      <BottomSheet visible={confirmDelete} onClose={() => setConfirmDelete(false)}>
        <T size={20} weight={700} lh={26} ls={-3}>
          Delete this address?
        </T>
        <T size={14} lh={19} color="secondary">
          Orders already on their way still go to this address.
        </T>
        <Action label="Delete address" variant="danger" onPress={() => void deleteAddress()} />
        <Action label="Keep it" variant="quiet" onPress={() => setConfirmDelete(false)} />
      </BottomSheet>
    </Page>
  );
}

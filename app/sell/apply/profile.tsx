// Farmer sign-up (061): "Tell us about yourself". The farmer's photo, full name and
// NIN (11 digits, for identity checks only), the farm's name, and where the farm is: "Select location" to choose it by
// hand (state, LGA and an address or landmark), or "Search location
// automatically" to fill it in from where the phone is now.
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { Image } from "expo-image";
import * as Location from "expo-location";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { Action, Field, Link, Spinner, T } from "@/components/design/primitives";
import { DAccount, DArrow, DCamera, DLock, DPin, DRight, DStore } from "@/components/icons/design";
import { BottomSheet, SelectField, TextField } from "@/components/ui";
import { NIGERIAN_STATES } from "@/content/nigeria";
import { useEditableApplication } from "@/features/farmer/useApplication";
import { SellShell, SellTitle } from "@/features/sell/SellShell";
import { errorCode, errorMessage } from "@/lib/errors";
import { pickPhotos, preparePhoto, uploadFile } from "@/lib/upload";
import { whereIs } from "@/lib/whereIs";
import { useTheme } from "@/theme/theme";

const STATE_OPTIONS = NIGERIAN_STATES.map((s) => ({ value: s, label: s }));
type Place = { state?: string; lga: string; address: string; latitude?: number; longitude?: number };

// "Imo State" → "Imo", matched against the list of states
const matchState = (region?: string | null) => {
  const clean = (region ?? "").replace(/\s*state$/i, "").trim().toLowerCase();
  return NIGERIAN_STATES.find((s) => s.toLowerCase() === clean || (clean === "abuja" && s.startsWith("FCT")));
};

export default function Profile() {
  const { c } = useTheme();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const app = useEditableApplication();
  const save = useMutation(api.farmerApplications.saveProfile);
  const generateUploadUrl = useMutation(api.farmerApplications.generateUploadUrl);

  const [fullName, setFullName] = useState("");
  const [farmName, setFarmName] = useState("");
  const [nin, setNin] = useState("");
  const [place, setPlace] = useState<Place>({ lga: "", address: "" });
  const [photo, setPhoto] = useState<{ uri: string; id?: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [found, setFound] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const appId = app?._id;
  useEffect(() => {
    if (!app) return;
    setFullName(app.fullName ?? "");
    setFarmName(app.farmName ?? "");
    setNin(app.nin ?? "");
    setPlace({ state: app.state, lga: app.lga ?? "", address: app.address ?? "", latitude: app.latitude, longitude: app.longitude });
    if (app.photoUrl) setPhoto({ uri: app.photoUrl });
    // Load once per application, not on every live update
  }, [appId]);

  const choosePhoto = async () => {
    const [uri] = await pickPhotos("library");
    if (!uri) return;
    setPhoto({ uri });
    setUploading(true);
    try {
      const id = await uploadFile(await generateUploadUrl({}), await preparePhoto(uri));
      setPhoto({ uri, id });
      await save({ photoStorageId: id as Id<"_storage"> });
    } catch {
      setPhoto(null);
      setErrors((e) => ({ ...e, photo: "That photo didn't upload. Try again." }));
    } finally {
      setUploading(false);
    }
  };

  const findMe = async () => {
    setLocating(true);
    setErrors((e) => ({ ...e, place: "" }));
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) {
        setErrors((e) => ({ ...e, place: "Location is off for Farmkeke. Choose the location yourself instead." }));
        return;
      }
      const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const at = await whereIs(coords.latitude, coords.longitude);
      const next: Place = {
        state: matchState(at.region) ?? place.state,
        lga: (at.lga ?? place.lga).replace(/\s+Local Government Area$/i, ""),
        address: at.address ?? place.address,
        latitude: coords.latitude,
        longitude: coords.longitude,
      };
      setPlace(next);
      if (next.state && next.lga.trim() && next.address.trim()) {
        setFound(true);
      } else {
        // Found where, but not all of what riders need: fill in the rest by hand
        setErrors((e) => ({ ...e, place: "We found your spot. Add the missing details." }));
        setSheet(true);
      }
    } catch {
      setErrors((e) => ({ ...e, place: "We couldn't find your location. Choose it yourself instead." }));
    } finally {
      setLocating(false);
    }
  };

  // Chosen by hand: a different state or LGA means the phone's position isn't the farm's
  const chosen = (p: Place) => {
    const moved = p.state !== place.state || p.lga !== place.lga;
    setPlace(moved ? { ...p, latitude: undefined, longitude: undefined } : p);
    if (moved) setFound(false);
    setSheet(false);
    setErrors((e) => ({ ...e, place: "" }));
  };

  const submit = async () => {
    const problems: Record<string, string> = {};
    if (!fullName.trim()) problems.fullName = "Enter your full name.";
    if (!farmName.trim()) problems.farmName = "Enter your farm's name.";
    if (!/^\d{11}$/.test(nin)) problems.nin = nin ? "A NIN has 11 digits." : "Enter your NIN.";
    if (!place.state || !place.lga.trim() || !place.address.trim()) problems.place = "Choose where your farm is.";
    setErrors(problems);
    if (Object.keys(problems).length > 0) return;
    setBusy(true);
    try {
      await save({ fullName, farmName, nin, state: place.state, lga: place.lga, address: place.address, latitude: place.latitude, longitude: place.longitude });
      if (from === "review") router.back();
      else router.push("/sell/apply/photos");
    } catch (e) {
      setErrors(errorCode(e) === "INVALID_NIN" ? { nin: "A NIN has 11 digits." } : { form: errorMessage(e) });
    } finally {
      setBusy(false);
    }
  };

  const summary = place.state && place.lga ? `${place.address ? `${place.address}, ` : ""}${place.lga}, ${place.state}` : null;

  return (
    <SellShell
      step={{ current: 2, progress: 0.5 }}
      pinFooter={false}
      footer={
        <Action
          label={from === "review" ? "Save changes" : "Next · Farm photos"}
          icon={from === "review" ? undefined : DArrow}
          loading={busy || app === undefined}
          disabled={uploading}
          onPress={() => void submit()}
        />
      }
    >
      <SellTitle title="Tell us about yourself" />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={photo ? "Change your portrait" : "Add a portrait"}
        onPress={() => void choosePhoto()}
        style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", minHeight: 70, marginTop: -8, opacity: pressed ? 0.7 : 1 })}
      >
        <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: c.soft, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
          {photo ? <Image source={{ uri: photo.uri }} style={{ width: 42, height: 42 }} contentFit="cover" /> : <DCamera size={20} color={c.text} />}
          {uploading ? (
            <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(8,24,16,0.55)", alignItems: "center", justifyContent: "center" }}>
              <ActivityIndicator color="#FFFFFF" size="small" />
            </View>
          ) : null}
        </View>
        <View style={{ flex: 1, marginLeft: 13, alignSelf: "stretch", flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: c.rule }}>
          <View style={{ flex: 1 }}>
            <T size={16} weight={600} lh={21}>
              {photo ? "Change your portrait" : "Add a portrait"}
            </T>
            <T size={13} lh={17} color={errors.photo ? "danger" : "secondary"} style={{ marginTop: 3 }}>
              {errors.photo || "Choose a clear photo buyers can recognise."}
            </T>
          </View>
          <DRight size={18} color={c.text} />
        </View>
      </Pressable>

      <Field label="Full name" icon={DAccount} value={fullName} onChangeText={setFullName} placeholder="Okafor John" autoCapitalize="words" autoComplete="name" error={errors.fullName} />
      <Field label="Farm name" icon={DStore} value={farmName} onChangeText={setFarmName} placeholder="Okafor's Farm" autoCapitalize="words" error={errors.farmName} />
      <Field
        label="National Identification Number"
        icon={DLock}
        password
        value={nin}
        onChangeText={(v) => setNin(v.replace(/\D/g, "").slice(0, 11))}
        placeholder="11 digits"
        keyboardType="number-pad"
        maxLength={11}
        helper="Only Farmkeke staff can access this for verification."
        error={errors.nin}
      />

      <View style={{ flexDirection: "row", alignItems: "center", minHeight: 74 }}>
        <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: c.soft, alignItems: "center", justifyContent: "center" }}>
          <DPin size={20} color={c.text} />
        </View>
        <View style={{ flex: 1, marginLeft: 13, alignSelf: "stretch", flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: errors.place ? c.danger : c.rule }}>
          <View style={{ flex: 1 }}>
            <T size={16} weight={600} lh={21}>
              Farm location
            </T>
            <T size={13} lh={19} color="secondary" numberOfLines={2} style={{ marginTop: 3 }}>
              {summary ?? "Riders collect orders here"}
            </T>
          </View>
          <Link label={summary ? "Change" : "Choose"} size={13} onPress={() => setSheet(true)} style={{ marginLeft: 12 }} />
        </View>
      </View>
      {locating ? <Spinner /> : <Link label="Use my location" onPress={() => void findMe()} style={{ alignSelf: "center" }} />}
      <T size={14} lh={19} color={errors.place ? "danger" : "secondary"} align="center">
        {errors.place || (found ? "Found from your location. Tap Change to add a landmark." : "Only Farmkeke and your rider see the exact location.")}
      </T>
      {errors.form ? (
        <T size={14} lh={19} color="danger">
          {errors.form}
        </T>
      ) : null}

      <LocationSheet visible={sheet} place={place} onClose={() => setSheet(false)} onDone={chosen} />
    </SellShell>
  );
}

/** Where the farm is, by hand: state, LGA, and an address or landmark riders can find. */
function LocationSheet({ visible, place, onClose, onDone }: { visible: boolean; place: Place; onClose: () => void; onDone: (p: Place) => void }) {
  const [state, setState] = useState(place.state);
  const [lga, setLga] = useState(place.lga);
  const [address, setAddress] = useState(place.address);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (visible) {
      setState(place.state);
      setLga(place.lga);
      setAddress(place.address);
      setError(null);
    }
  }, [visible, place]);
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header">
        Where's your farm?
      </T>
      <SelectField label="State" placeholder="Choose the state" options={STATE_OPTIONS} value={state} onChange={setState} searchable />
      <TextField label="LGA" value={lga} onChangeText={setLga} placeholder="e.g. Owerri North" />
      <TextField label="Address or landmark" value={address} onChangeText={setAddress} placeholder="Road, village or nearest landmark" />
      {error ? (
        <T size={13} lh={18} color="danger">
          {error}
        </T>
      ) : null}
      <Action
        label="Use this location"
        onPress={() => {
          if (!state || !lga.trim() || !address.trim()) return setError("Choose the state, and add the LGA and an address or landmark.");
          onDone({ ...place, state, lga: lga.trim(), address: address.trim() });
        }}
      />
    </BottomSheet>
  );
}

// F-70 Business profile (085): what buyers see on the farm page.
import { preloaded, REDESIGN_PHOTOS } from "@/lib/preloadImages";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { Page } from "@/components/design/Page";
import { Action, Field, Guidance, NoteField, PageHead, Spinner, T } from "@/components/design/primitives";
import { DArrow, DPin, DStore } from "@/components/icons/design";
import { CameraPrimer, PendingTile } from "@/features/farmer/PhotoTiles";
import { useFarm } from "@/features/farmer/useFarm";
import { usePhotoUploads } from "@/features/farmer/usePhotoUploads";
import { errorMessage } from "@/lib/errors";
import { pickPhotos, shouldExplainCamera } from "@/lib/upload";

const HOMESTEAD = REDESIGN_PHOTOS.homestead;

export default function BusinessProfile() {
  const farm = useFarm();
  const update = useMutation(api.farms.updateProfile);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [photo, setPhoto] = useState<{ storageId: Id<"_storage">; uri: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [primer, setPrimer] = useState(false);

  const farmId = farm?._id;
  useEffect(() => {
    if (!farm) return;
    setName(farm.name);
    setDescription(farm.description ?? "");
    setAddress(farm.address);
  }, [farmId]); // load once

  // The uploaded photo is attached to the farm when the profile is saved.
  const pickedUri = useRef<string | null>(null);
  const commit = useCallback(async (_slot: string, storageId: Id<"_storage">) => {
    setPhoto({ storageId, uri: pickedUri.current ?? "" });
  }, []);
  const uploads = usePhotoUploads(commit);

  const pick = async (source: "camera" | "library") => {
    const [uri] = await pickPhotos(source);
    if (uri) {
      pickedUri.current = uri;
      uploads.start("farm", [uri]);
    }
  };

  const save = async () => {
    const problems: Record<string, string> = {};
    if (!name.trim()) problems.name = "Enter your farm's name.";
    if (!address.trim()) problems.address = "Enter the farm's address.";
    setErrors(problems);
    setBanner(null);
    if (Object.keys(problems).length > 0) return;
    setBusy(true);
    try {
      await update({ name, description, address, photoStorageId: photo?.storageId });
      router.back();
    } catch (e) {
      setBanner(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const uploading = uploads.pending.length > 0;
  const shownPhoto = photo?.uri || farm?.photoUrl;

  const back = () => (router.canGoBack() ? router.back() : router.replace("/farm"));
  return (
    <Page
      brand
      onBack={back}
      footer={
        <>
          {banner !== null || uploads.error ? (
            <T size={14} lh={19} color="danger">
              {banner ?? uploads.error}
            </T>
          ) : null}
          <Action label="Save profile" icon={DArrow} loading={busy} disabled={farm === undefined || uploading} onPress={() => void save()} />
        </>
      }
    >
      <PageHead title="Business profile" />
      {farm === undefined ? (
        <Spinner style={{ marginTop: 40 }} />
      ) : (
        <View style={{ marginTop: 26, marginHorizontal: 20, gap: 14 }}>
          {uploads.pending[0] ? (
            <PendingTile item={uploads.pending[0]} onRetry={() => uploads.retry(uploads.pending[0])} onDiscard={() => uploads.discard(uploads.pending[0].key)} />
          ) : shownPhoto ? (
            <Image source={{ uri: shownPhoto }} style={{ height: 149, borderRadius: 22 }} contentFit="cover" accessibilityLabel="Farm photo" />
          ) : (
            <Image source={preloaded(HOMESTEAD)} style={{ height: 149, borderRadius: 22, opacity: 0.35 }} contentFit="cover" accessibilityLabel="No farm photo yet" />
          )}
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Action
              label="Take a photo"
              height={48}
              onPress={() => void shouldExplainCamera().then((explain) => (explain ? setPrimer(true) : void pick("camera")))}
              style={{ flex: 181, alignSelf: "auto", paddingHorizontal: 8 }}
            />
            <Action label="Choose from gallery" variant="soft" height={48} onPress={() => void pick("library")} style={{ flex: 199, alignSelf: "auto", paddingHorizontal: 8 }} />
          </View>
          <Field label="Farm name" icon={DStore} value={name} onChangeText={setName} error={errors.name} />
          <View>
            <NoteField
              label="About your farm"
              value={description}
              onChangeText={setDescription}
              placeholder="Tell buyers what you grow and how."
              maxLength={600}
            />
            <T size={13} lh={17} color="secondary" style={{ marginTop: 8, marginLeft: 9 }}>
              {`${description.length} / 600`}
            </T>
          </View>
          <Field label="Farm address" icon={DPin} value={address} onChangeText={setAddress} error={errors.address} />
          <Guidance icon={DPin}>{`${farm.lga}, ${farm.state} • Contact support to change your state or LGA.`}</Guidance>
        </View>
      )}
      <CameraPrimer
        visible={primer}
        onClose={() => setPrimer(false)}
        onAllow={() => {
          setPrimer(false);
          void pick("camera");
        }}
        onGallery={() => {
          setPrimer(false);
          void pick("library");
        }}
      />
    </Page>
  );
}

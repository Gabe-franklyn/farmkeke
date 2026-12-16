// F-21 Add listing: photos (and F-27 edit; 077, 080). Up to 6; the first is
// the cover. Reorder photos shows arrows on each photo.
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { MAX_LISTING_PHOTOS } from "@convex/lib/listing";
import { useMutation } from "convex/react";
import { Image } from "expo-image";
import { useCallback, useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { Action, Guidance, Link, T } from "@/components/design/primitives";
import { DBack, DCamera, DClose, DRight } from "@/components/icons/design";
import { CameraPrimer, PendingTile } from "@/features/farmer/PhotoTiles";
import { usePhotoUploads } from "@/features/farmer/usePhotoUploads";
import { ListingStep } from "@/features/listings/ListingStep";
import { useListing } from "@/features/listings/useListing";
import { errorMessage } from "@/lib/errors";
import { pickPhotos, shouldExplainCamera } from "@/lib/upload";
import { useTheme } from "@/theme/theme";

type Photo = { storageId: Id<"_storage">; url: string | null };

export default function ListingPhotos() {
  const { c } = useTheme();
  const { listingId, listing, editing } = useListing();
  const save = useMutation(api.listings.savePhotos);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [primer, setPrimer] = useState(false);

  const loadedId = listing?._id;
  useEffect(() => {
    if (listing) setPhotos(listing.photos);
  }, [loadedId]); // load once

  // Each upload's slot is its local file, so the finished photo keeps its preview.
  const commit = useCallback(async (slot: string, storageId: Id<"_storage">) => {
    setPhotos((list) => [...list, { storageId, url: slot }]);
  }, []);
  const uploads = usePhotoUploads(commit);
  const room = MAX_LISTING_PHOTOS - photos.length - uploads.pending.length;

  const pick = async (source: "camera" | "library") => {
    const uris = (await pickPhotos(source, true)).slice(0, Math.max(room, 0));
    for (const uri of uris) uploads.start(uri, [uri]);
  };

  const move = (from: number, to: number) =>
    setPhotos((list) => {
      if (to < 0 || to >= list.length) return list;
      const next = [...list];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });

  const onSave = async (mode: "continue" | "draft") => {
    if (uploads.pending.some((p) => !p.failed)) {
      setBanner("Wait for your photos to finish uploading.");
      return false;
    }
    if (mode === "continue" && photos.length === 0) {
      setBanner("Add at least one photo of the produce.");
      return false;
    }
    setBusy(true);
    setBanner(null);
    try {
      await save({ listingId, photoIds: photos.map((p) => p.storageId) });
      return true;
    } catch (e) {
      setBanner(errorMessage(e));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const [reorder, setReorder] = useState(false);
  const tile = (photo: Photo, index: number, style: object) => (
    <View key={photo.storageId} style={[{ overflow: "hidden", backgroundColor: c.soft }, style]}>
      {photo.url ? <Image source={{ uri: photo.url }} style={{ width: "100%", height: "100%" }} contentFit="cover" accessibilityLabel={`Photo ${index + 1}`} /> : null}
      {index === 0 ? (
        <View style={{ position: "absolute", left: 12, bottom: 13, height: 35, paddingHorizontal: 18, borderRadius: 17, backgroundColor: "#A9D654", justifyContent: "center" }}>
          <T size={15} weight={600} lh={20} color="#1E3B16">
            Cover
          </T>
        </View>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Remove photo ${index + 1}`}
        hitSlop={8}
        onPress={() => setPhotos((list) => list.filter((p) => p.storageId !== photo.storageId))}
        style={{ position: "absolute", top: 12, right: 12, width: 31, height: 31, borderRadius: 16, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" }}
      >
        <DClose size={16} color="#132E20" />
      </Pressable>
      {reorder ? (
        <View style={{ position: "absolute", bottom: 10, right: 10, flexDirection: "row", gap: 8 }}>
          {index > 0 ? (
            <Pressable accessibilityRole="button" accessibilityLabel={`Move photo ${index + 1} earlier`} onPress={() => move(index, index - 1)} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" }}>
              <DBack size={18} color="#132E20" />
            </Pressable>
          ) : null}
          {index < photos.length - 1 ? (
            <Pressable accessibilityRole="button" accessibilityLabel={`Move photo ${index + 1} later`} onPress={() => move(index, index + 1)} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" }}>
              <DRight size={18} color="#132E20" />
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
  const [cover, ...rest] = photos;

  return (
    <ListingStep
      stepKey="photos"
      listingId={listingId}
      editing={editing}
      intro="Show the produce exactly as it will arrive."
      loading={listing === undefined}
      banner={banner ?? uploads.error}
      staffNote={listing?.status === "needs_changes" ? listing.reviewNote : null}
      busy={busy}
      ready={photos.length > 0 || uploads.pending.length > 0}
      onSave={onSave}
    >
      <Guidance icon={DCamera}>Shoot in daylight. Include a close-up and show the full basket or bag.</Guidance>

      {cover ? (
        tile(cover, 0, { height: 238, borderRadius: 18 })
      ) : uploads.pending.length === 0 ? (
        <View style={{ height: 238, borderRadius: 22, backgroundColor: c.soft, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 }}>
          <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: c.canvas, alignItems: "center", justifyContent: "center" }}>
            <DCamera size={30} color={c.text} />
          </View>
          <T size={18} weight={600} lh={24} align="center" style={{ marginTop: 22 }}>
            Add your first photo
          </T>
          <T size={14} lh={19} color="secondary" align="center" style={{ marginTop: 10 }}>
            Take a photo or choose one from your gallery.
          </T>
        </View>
      ) : null}
      {rest.length > 0 || uploads.pending.length > 0 ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {rest.map((photo, i) => tile(photo, i + 1, { width: "31.8%", aspectRatio: 1, borderRadius: 16 }))}
          {uploads.pending.map((p) => (
            <PendingTile key={p.key} item={p} onRetry={() => uploads.retry(p)} onDiscard={() => uploads.discard(p.key)} />
          ))}
        </View>
      ) : null}

      <T size={14} lh={19} color="secondary">
        {`${photos.length} of ${MAX_LISTING_PHOTOS} photos. The first is the cover.`}
      </T>
      {photos.length > 1 ? <Link label={reorder ? "Done reordering" : "Reorder photos"} onPress={() => setReorder(!reorder)} style={{ alignSelf: "center" }} /> : null}
      {room > 0 ? (
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Action
            label="Take photo"
            height={48}
            onPress={() => void shouldExplainCamera().then((explain) => (explain ? setPrimer(true) : void pick("camera")))}
            style={{ flex: 181, alignSelf: "auto", paddingHorizontal: 8 }}
          />
          <Action label="Choose from gallery" variant="soft" height={48} onPress={() => void pick("library")} style={{ flex: 199, alignSelf: "auto", paddingHorizontal: 8 }} />
        </View>
      ) : null}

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
    </ListingStep>
  );
}

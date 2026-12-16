// Farmer sign-up: farm photos (KYC, 27 Oct 2026; look 062). At least 3 clear photos of
// the farm, crops or animals, up to 10. Each one uploads as soon as it's
// picked; staff see them when they review the application, and a photo they
// reject shows here with their note so it can be replaced.
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { MAX_FARM_PHOTOS, MIN_FARM_PHOTOS } from "@convex/lib/application";
import { useMutation } from "convex/react";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { Action, T } from "@/components/design/primitives";
import { DArrow, DCamera, DClose } from "@/components/icons/design";
import { useEditableApplication } from "@/features/farmer/useApplication";
import { SellShell, SellTitle } from "@/features/sell/SellShell";
import { errorCode, errorMessage } from "@/lib/errors";
import { pickPhotos, preparePhoto, uploadFile, type PhotoSource } from "@/lib/upload";
import { useTheme } from "@/theme/theme";

export default function FarmPhotos() {
  const { c } = useTheme();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const app = useEditableApplication();
  const generateUploadUrl = useMutation(api.farmerApplications.generateUploadUrl);
  const addDocument = useMutation(api.farmerApplications.addDocument);
  const removeDocument = useMutation(api.farmerApplications.removeDocument);
  // Photos still uploading, by their local address
  const [pending, setPending] = useState<string[]>([]);
  const [removing, setRemoving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const photos = (app?.documents ?? []).filter((d) => d.kind === "farm_photo" && d.status !== "expired");
  const rejected = photos.filter((d) => d.status === "rejected");
  const counted = photos.length - rejected.length;
  const room = MAX_FARM_PHOTOS - counted - pending.length;

  const add = async (source: PhotoSource) => {
    setError(null);
    const picked = (await pickPhotos(source, source === "library")).slice(0, Math.max(0, room));
    if (picked.length === 0) return;
    setPending((p) => [...p, ...picked]);
    let failed = 0;
    for (const uri of picked) {
      try {
        const id = await uploadFile(await generateUploadUrl({}), await preparePhoto(uri));
        await addDocument({ kind: "farm_photo", storageId: id as Id<"_storage"> });
      } catch (e) {
        if (errorCode(e) === "TOO_MANY_PHOTOS") setError(`You can add up to ${MAX_FARM_PHOTOS} photos.`);
        else failed++;
      } finally {
        setPending((p) => p.filter((u) => u !== uri));
      }
    }
    if (failed > 0) setError(failed === 1 ? "A photo didn't upload. Try it again." : `${failed} photos didn't upload. Try them again.`);
  };

  const remove = async (id: Id<"farmerDocuments">) => {
    setRemoving(id);
    setError(null);
    try {
      await removeDocument({ documentId: id });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setRemoving(null);
    }
  };

  const next = () => {
    if (pending.length > 0) return setError("Wait for your photos to finish uploading.");
    if (counted < MIN_FARM_PHOTOS) return setError(`Add at least ${MIN_FARM_PHOTOS} photos of your farm.`);
    if (from === "review") router.back();
    else router.push("/sell/apply/bank");
  };

  const status =
    counted >= MIN_FARM_PHOTOS
      ? `${counted} of ${MAX_FARM_PHOTOS} photos. The first is the cover.`
      : `${counted} of ${MIN_FARM_PHOTOS} photos added. The first is the cover.`;

  // Saved photos then the ones still uploading: the first three in the mosaic, the rest in rows of three
  const tiles: Tile[] = [
    ...photos.map((d) => ({ key: d._id as string, uri: d.url ?? null, doc: d })),
    ...pending.map((uri) => ({ key: uri, uri, doc: null })),
  ];
  const tile = (t: Tile, i: number, style: object, big = false) => (
    <View key={t.key} style={[{ overflow: "hidden", backgroundColor: c.rule }, style, t.doc?.status === "rejected" && { borderWidth: 2, borderColor: c.danger }]}>
      {t.uri ? <Image source={{ uri: t.uri }} style={{ width: "100%", height: "100%" }} contentFit="cover" transition={200} /> : null}
      {i === 0 && t.doc && t.doc.status !== "rejected" ? (
        <View style={{ position: "absolute", left: 12, bottom: 13, height: 35, paddingHorizontal: 18, borderRadius: 17, backgroundColor: "#A9D654", justifyContent: "center" }}>
          <T size={15} weight={600} lh={20} color="#1E3B16">
            Cover
          </T>
        </View>
      ) : null}
      {t.doc?.status === "rejected" ? (
        <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 6, backgroundColor: "rgba(162,47,35,0.88)" }}>
          <T size={12} lh={16} color="#FFFFFF" numberOfLines={2}>
            {`Not accepted${t.doc.note ? `: ${t.doc.note}` : ""}`}
          </T>
        </View>
      ) : null}
      {t.doc ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Remove this photo"
          hitSlop={8}
          disabled={removing !== null}
          onPress={() => void remove(t.doc!._id)}
          style={{ position: "absolute", top: 9, right: big ? 11 : 9, width: 31, height: 31, borderRadius: 16, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" }}
        >
          {removing === t.doc._id ? <ActivityIndicator size="small" color="#132E20" /> : <DClose size={16} color="#132E20" />}
        </Pressable>
      ) : (
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(8,24,16,0.55)", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <ActivityIndicator color="#C4E78D" />
          <T size={13} weight={600} lh={17} color="#FFFFFF">
            Uploading
          </T>
        </View>
      )}
    </View>
  );
  const [first, second, third, ...rest] = tiles;

  return (
    <SellShell
      step={{ current: 3, progress: Math.min(1, Math.max(0.15, counted / MIN_FARM_PHOTOS)) }}
      footer={<Action label={from === "review" ? "Save changes" : "Next · Bank account"} icon={from === "review" ? undefined : DArrow} loading={app === undefined} disabled={pending.length > 0} onPress={next} />}
    >
      <SellTitle title="Show us your farm" note="Add at least three clear photos of your crops, land or animals. Only Farmkeke staff can see them." />

      {first ? (
        <View style={{ flexDirection: "row", height: 239, gap: 7 }}>
          {tile(first, 0, { flex: 250, borderRadius: 18 }, true)}
          {second ? (
            <View style={{ flex: 133, gap: 7 }}>
              {tile(second, 1, { flex: 1, borderRadius: 17 })}
              {third ? tile(third, 2, { flex: 1, borderRadius: 17 }) : <View style={{ flex: 1, borderRadius: 17, backgroundColor: c.soft }} />}
            </View>
          ) : (
            <View style={{ flex: 133, borderRadius: 17, backgroundColor: c.soft }} />
          )}
        </View>
      ) : (
        <View style={{ height: 239, borderRadius: 22, backgroundColor: c.soft, alignItems: "center", justifyContent: "center", gap: 8 }}>
          <DCamera size={28} color={c.secondary} />
          <T size={14} lh={19} color="secondary">
            Your photos appear here
          </T>
        </View>
      )}
      {rest.length > 0 ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
          {rest.map((t, i) => tile(t, i + 3, { width: "31.9%", aspectRatio: 1.15, borderRadius: 17 }))}
        </View>
      ) : null}

      <T size={14} lh={19} color={counted >= MIN_FARM_PHOTOS ? "secondary" : "text"}>
        {status}
      </T>
      {rejected.length > 0 ? (
        <T size={14} lh={19} color="danger">
          Remove the photos we couldn't accept and add new ones.
        </T>
      ) : null}
      {error ? (
        <T size={14} lh={19} color="danger">
          {error}
        </T>
      ) : null}
      {room > 0 ? (
        <View style={{ flexDirection: "row", gap: 10, marginTop: 8 }}>
          <Action label="Take photo" height={48} onPress={() => void add("camera")} style={{ flex: 181, paddingHorizontal: 8 }} />
          <Action label="Choose from gallery" variant="soft" height={48} onPress={() => void add("library")} style={{ flex: 199, paddingHorizontal: 8 }} />
        </View>
      ) : null}
    </SellShell>
  );
}

type Tile = { key: string; uri: string | null; doc: { _id: Id<"farmerDocuments">; status: string; note?: string } | null };

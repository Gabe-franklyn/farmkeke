// F-73 Verification and documents: status of each document, re-upload when
// staff mark one as needing a new photo or it expires. Look: 089.
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { useCallback, useState } from "react";
import { Image } from "expo-image";
import { router } from "expo-router";
import { View } from "react-native";
import { Page } from "@/components/design/Page";
import { Action, Guidance, NavRow, PageHead, Spinner, T } from "@/components/design/primitives";
import { DDoc, DLock } from "@/components/icons/design";
import type { BadgeTone } from "@/components/ui";
import { DOCUMENTS, type DocumentKind } from "@/features/farmer/constants";
import { CameraPrimer, PendingTile } from "@/features/farmer/PhotoTiles";
import { usePhotoUploads } from "@/features/farmer/usePhotoUploads";
import { pickPhotos, shouldExplainCamera } from "@/lib/upload";
import { useTheme } from "@/theme/theme";

const STATUS: Record<string, { label: string; tone: BadgeTone }> = {
  approved: { label: "Approved", tone: "success" },
  pending: { label: "Being checked", tone: "pending" },
  rejected: { label: "Needs a new photo", tone: "error" },
  expired: { label: "Expired", tone: "error" },
};

export default function VerificationDocuments() {
  const { c } = useTheme();
  const docs = useQuery(api.farms.myDocuments);
  const replace = useMutation(api.farms.replaceDocument);
  const commit = useCallback(
    (slot: string, storageId: Id<"_storage">) => replace({ documentId: slot as Id<"farmerDocuments">, storageId }),
    [replace],
  );
  const uploads = usePhotoUploads(commit);
  const [primerFor, setPrimerFor] = useState<string | null>(null);

  const pick = async (documentId: string, source: "camera" | "library") => {
    const [uri] = await pickPhotos(source);
    if (uri) uploads.start(documentId, [uri]);
  };

  const kinds = Object.keys(DOCUMENTS) as DocumentKind[];

  const photos = (docs ?? []).filter((d) => d.kind === "farm_photo");
  const others = kinds.filter((k) => k !== "farm_photo");
  const photoStatus = photos.length > 0 ? (photos.every((d) => d.status === "approved") ? "Approved" : photos.some((d) => d.status === "rejected" || d.status === "expired") ? "Needs a new photo" : "Being checked") : null;
  const replaceButtons = (id: string) => (
    <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
      <Action label="Take photo" height={40} onPress={() => void shouldExplainCamera().then((explain) => (explain ? setPrimerFor(id) : void pick(id, "camera")))} style={{ alignSelf: "auto", paddingHorizontal: 14 }} />
      <Action label="Gallery" variant="soft" height={40} onPress={() => void pick(id, "library")} style={{ alignSelf: "auto", paddingHorizontal: 14 }} />
    </View>
  );
  const [first, second, third, ...rest] = photos;
  const photoTile = (d: (typeof photos)[number], style: object) => {
    const pending = uploads.pending.find((p) => p.slot === d._id);
    const needsNew = d.status === "rejected" || d.status === "expired";
    return (
      <View key={d._id} style={[{ overflow: "hidden", backgroundColor: c.soft }, style, needsNew && { borderWidth: 2, borderColor: c.danger }]}>
        {pending ? (
          <PendingTile item={pending} onRetry={() => uploads.retry(pending)} onDiscard={() => uploads.discard(pending.key)} />
        ) : d.url ? (
          <Image source={{ uri: d.url }} style={{ width: "100%", height: "100%" }} contentFit="cover" accessibilityLabel="Farm photo" />
        ) : null}
      </View>
    );
  };

  return (
    <Page brand onBack={() => (router.canGoBack() ? router.back() : router.replace("/farm"))}>
      <PageHead title="Your documents" detail="Private verification records" />
      {uploads.error ? (
        <T size={14} lh={19} color="danger" style={{ marginTop: 12, marginHorizontal: 20 }}>
          {uploads.error}
        </T>
      ) : null}
      {docs === undefined ? (
        <Spinner style={{ marginTop: 40 }} />
      ) : (
        <View style={{ marginTop: 26, marginHorizontal: 20 }}>
          {photos.length > 0 ? (
            <>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <T size={20} weight={700} lh={26} ls={-3} style={{ flex: 1 }}>
                  Farm photos
                </T>
                <T size={14} weight={600} lh={19} color={photoStatus === "Approved" ? "accent" : photoStatus === "Being checked" ? "gold" : "danger"}>
                  {photoStatus}
                </T>
              </View>
              <View style={{ flexDirection: "row", height: 216, gap: 9, marginTop: 16 }}>
                {first ? photoTile(first, { flex: 235, borderRadius: 18 }) : null}
                {second ? (
                  <View style={{ flex: 146, gap: 9 }}>
                    {photoTile(second, { flex: 1, borderRadius: 16 })}
                    {third ? photoTile(third, { flex: 1, borderRadius: 16 }) : <View style={{ flex: 1 }} />}
                  </View>
                ) : null}
              </View>
              {rest.length > 0 ? (
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 9, marginTop: 9 }}>{rest.map((d) => photoTile(d, { width: "31.6%", aspectRatio: 1.2, borderRadius: 14 }))}</View>
              ) : null}
              {photos
                .filter((d) => (d.status === "rejected" || d.status === "expired") && !uploads.pending.some((p) => p.slot === d._id))
                .map((d, i) => (
                  <View key={d._id} style={{ marginTop: 12 }}>
                    <T size={14} lh={19} color="danger">{`Photo ${i + 1}: ${d.note ?? "Needs a new photo"}`}</T>
                    {replaceButtons(d._id)}
                  </View>
                ))}
            </>
          ) : null}

          <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: 28 }}>
            Verification
          </T>
          <View style={{ marginTop: 6 }}>
            {others.flatMap((kind) =>
              docs
                .filter((d) => d.kind === kind)
                .map((d) => {
                  const st = STATUS[d.status];
                  const needsNew = d.status === "rejected" || d.status === "expired";
                  const pending = uploads.pending.find((p) => p.slot === d._id);
                  return (
                    <View key={d._id}>
                      <NavRow
                        icon={kind === "government_id" ? DLock : DDoc}
                        title={DOCUMENTS[kind].title}
                        subtitle={d.note ?? (d.status === "approved" ? (kind === "government_id" ? "Identity verified" : kind === "proof_of_address" ? "Location verified" : "Farmers association") : DOCUMENTS[kind].detail)}
                        right={
                          pending ? (
                            <Spinner />
                          ) : (
                            <T size={13} weight={600} lh={17} color={st.tone === "success" ? "accent" : st.tone === "pending" ? "gold" : "danger"}>
                              {st.label}
                            </T>
                          )
                        }
                      />
                      {needsNew && !pending ? replaceButtons(d._id) : null}
                    </View>
                  );
                }),
            )}
          </View>
          <Guidance icon={DLock} style={{ marginTop: 14 }}>
            Sensitive documents are private. Farmkeke checks new photos within 2 working days. Selling isn't affected while we check.
          </Guidance>
        </View>
      )}
      <CameraPrimer
        visible={primerFor !== null}
        onClose={() => setPrimerFor(null)}
        onAllow={() => {
          const id = primerFor;
          setPrimerFor(null);
          if (id) void pick(id, "camera");
        }}
        onGallery={() => {
          const id = primerFor;
          setPrimerFor(null);
          if (id) void pick(id, "library");
        }}
      />
    </Page>
  );
}

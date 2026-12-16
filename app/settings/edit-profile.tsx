// M-82 Edit profile (042): the basket header with your name, a profile photo
// row (take, choose or remove), your name (the only thing edited here), your
// email and phone with links to Login details, and when you joined. Photo changes save at once; Save is for the
// name and only lights up when it changed.
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { Image } from "expo-image";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Platform, Pressable, View } from "react-native";
import { Artwork } from "@/components/design/Artwork";
import { Receipt } from "@/components/design/order";
import { Page } from "@/components/design/Page";
import { Action, Eyebrow, Field, Spinner, T, Title } from "@/components/design/primitives";
import { Camera, Image as GalleryIcon, Trash, type IconComponent } from "@/components/icons";
import { DAccount, DCamera, DMail, DRight } from "@/components/icons/design";
import { BottomSheet, ListGroup, ListRow } from "@/components/ui";
import { useAccount } from "@/features/account/useAccount";
import { errorCode, errorMessage } from "@/lib/errors";
import { preparePhoto, uploadFile } from "@/lib/upload";
import { useTheme } from "@/theme/theme";

// A profile photo is shown small, so 640px square is plenty
const PHOTO_SIZE = 640;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const PHOTO_ERRORS: Record<string, string> = {
  UPLOAD_NOT_IMAGE: "That file isn't a photo. Choose a JPEG or PNG picture.",
  UPLOAD_TOO_LARGE: "That photo is too large. Choose a smaller one.",
  UPLOAD_MISSING: "The photo didn't finish uploading. Try again.",
  RATE_LIMITED: "You've changed your photo a lot in the last hour. Try again later.",
};

/** "Member since November 2026", in Lagos time. */
function memberSince(ms: number): string {
  const lagos = new Date(ms + 60 * 60_000);
  return `${MONTHS[lagos.getUTCMonth()]} ${lagos.getUTCFullYear()}`;
}

/** A square crop from the camera or gallery, or null if cancelled. */
async function pickSquare(source: "camera" | "library"): Promise<string | null | "denied"> {
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], shape: "oval", quality: 0.8 };
  if (source === "camera") {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return "denied";
    const result = await ImagePicker.launchCameraAsync(options);
    return result.canceled ? null : (result.assets[0]?.uri ?? null);
  }
  const result = await ImagePicker.launchImageLibraryAsync(options);
  return result.canceled ? null : (result.assets[0]?.uri ?? null);
}

/** Shrinks the cropped photo to at most 640px as JPEG, so it uploads quickly on mobile data. */
async function shrink(uri: string): Promise<string> {
  // The browser preview resizes on a canvas (see lib/upload)
  if (Platform.OS === "web") return await preparePhoto(uri);
  let image = await ImageManipulator.ImageManipulator.manipulate(uri).renderAsync();
  if (image.width > PHOTO_SIZE) {
    const context = ImageManipulator.ImageManipulator.manipulate(uri);
    context.resize({ width: PHOTO_SIZE });
    image = await context.renderAsync();
  }
  const saved = await image.saveAsync({ format: ImageManipulator.SaveFormat.JPEG, compress: 0.75 });
  return saved.uri;
}

export default function EditProfile() {
  const { c } = useTheme();
  const viewer = useAccount();
  const updateProfile = useMutation(api.account.updateProfile);
  const generateUploadUrl = useMutation(api.profilePhoto.generateUploadUrl);
  const setPhoto = useMutation(api.profilePhoto.set);
  const removePhoto = useMutation(api.profilePhoto.remove);

  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sheet, setSheet] = useState(false);
  // The photo being uploaded (shown at once), its progress, and how it went
  const [pending, setPending] = useState<{ uri: string; progress: number } | null>(null);
  const [removing, setRemoving] = useState(false);
  const [photoNote, setPhotoNote] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (viewer?.name) setName(viewer.name);
  }, [viewer?.name]);

  const changed = viewer !== undefined && name.trim() !== (viewer.name ?? "");

  const save = async () => {
    if (name.trim().length === 0) {
      setNameError("Enter your full name.");
      return;
    }
    setBusy(true);
    setSaveError(null);
    try {
      await updateProfile({ name: name.trim() });
      router.back();
    } catch (e) {
      setSaveError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const choose = async (source: "camera" | "library") => {
    setSheet(false);
    setPhotoNote(null);
    let picked: string | null | "denied";
    try {
      picked = await pickSquare(source);
    } catch {
      setPhotoNote({ tone: "error", text: "Couldn't open your photos. Try again." });
      return;
    }
    if (picked === "denied") {
      setPhotoNote({ tone: "error", text: "Farmkeke can't use your camera. Allow it in your phone's settings, or choose from your gallery." });
      return;
    }
    if (picked === null) return;
    setPending({ uri: picked, progress: 0 });
    try {
      const small = await shrink(picked);
      setPending({ uri: small, progress: 0 });
      const url = await generateUploadUrl();
      const storageId = await uploadFile(url, small, (progress) => setPending({ uri: small, progress }));
      await setPhoto({ storageId: storageId as Id<"_storage"> });
      setPhotoNote({ tone: "success", text: "Profile photo updated." });
    } catch (e) {
      const code = errorCode(e);
      setPhotoNote({ tone: "error", text: (code !== null && PHOTO_ERRORS[code]) || errorMessage(e) });
    } finally {
      setPending(null);
    }
  };

  const remove = async () => {
    setSheet(false);
    setPhotoNote(null);
    setRemoving(true);
    try {
      await removePhoto({});
      setPhotoNote({ tone: "success", text: "Profile photo removed." });
    } catch (e) {
      setPhotoNote({ tone: "error", text: errorMessage(e) });
    } finally {
      setRemoving(false);
    }
  };

  const photoBusy = pending !== null || removing;
  const shownPhoto = pending?.uri ?? (removing ? null : (viewer?.photoUrl ?? null));
  const displayName = name.trim() || viewer?.name || "Your account";

  const [first, ...rest] = displayName.split(" ");
  const back = () => (router.canGoBack() ? router.back() : router.replace("/account"));

  return (
    <Page
      brand
      onBack={back}
      footer={
        <>
          {saveError !== null ? (
            <T size={14} lh={19} color="danger">
              {saveError}
            </T>
          ) : null}
          <Action label="Save changes" loading={busy} disabled={!changed || photoBusy} onPress={() => void save()} />
        </>
      }
    >
      <Artwork id="042" style={{ marginTop: 27, marginHorizontal: 20 }}>
        <View style={{ paddingTop: 26, paddingLeft: 17, maxWidth: 220 }}>
          <Eyebrow color="gold">Your profile</Eyebrow>
          <Title size={28} style={{ marginTop: 13, lineHeight: 33 }}>
            {viewer === undefined ? " " : rest.length > 0 ? `${first}\n${rest.join(" ")}` : first}
          </Title>
        </View>
      </Artwork>

      {viewer === undefined ? (
        <Spinner style={{ marginTop: 40 }} />
      ) : (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={viewer.photoUrl ? "Change profile photo" : "Add a profile photo"}
            disabled={photoBusy}
            onPress={() => setSheet(true)}
            style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", minHeight: 70, marginTop: 23, marginHorizontal: 20, opacity: pressed ? 0.7 : 1 })}
          >
            <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: c.soft, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
              {shownPhoto ? (
                <Image source={{ uri: shownPhoto }} style={{ width: 42, height: 42 }} contentFit="cover" transition={150} accessibilityIgnoresInvertColors />
              ) : (
                <DCamera size={20} color={c.text} />
              )}
              {photoBusy ? (
                <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(8,24,16,0.55)", alignItems: "center", justifyContent: "center" }}>
                  <ActivityIndicator color="#FFFFFF" size="small" />
                </View>
              ) : null}
            </View>
            <View style={{ flex: 1, marginLeft: 13, alignSelf: "stretch", flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: c.rule }}>
              <View style={{ flex: 1 }}>
                <T size={16} weight={600} lh={21}>
                  {pending !== null ? "Uploading photo…" : removing ? "Removing photo…" : viewer.photoUrl ? "Change profile photo" : "Add profile photo"}
                </T>
                <T size={13} lh={17} color="secondary" style={{ marginTop: 3 }}>
                  {pending !== null && pending.progress > 0 ? `${Math.round(pending.progress * 100)}% uploaded` : "Choose a clear photo of yourself"}
                </T>
              </View>
              <DRight size={18} color={c.text} />
            </View>
          </Pressable>
          {photoNote !== null ? (
            <T size={13} lh={18} color={photoNote.tone === "error" ? "danger" : "accent"} style={{ marginTop: 8, marginHorizontal: 20 }}>
              {photoNote.text}
            </T>
          ) : null}

          <Field
            label="Full name"
            icon={DAccount}
            value={name}
            onChangeText={(t) => {
              setName(t);
              setNameError(null);
              setSaveError(null);
            }}
            error={nameError}
            helper="This name appears on your account and orders."
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            maxLength={80}
            returnKeyType="done"
            style={{ marginTop: 4, marginHorizontal: 20 }}
          />

          <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: 26, marginHorizontal: 20 }}>
            Contact and sign-in
          </T>
          <View style={{ height: 12 }} />
          <ContactRow icon={DMail} label="Email" value={viewer.email} empty="No email added" />
          <ContactRow icon={DAccount} label="Phone" value={viewer.phone} empty="No phone number added" />
          <Receipt dense rows={[{ label: "Member since", value: memberSince(viewer.memberSince) }]} style={{ marginTop: 4, marginHorizontal: 20 }} />
        </>
      )}

      <BottomSheet visible={sheet} onClose={() => setSheet(false)}>
        <T size={20} weight={700} lh={26} ls={-3}>
          Profile photo
        </T>
        <T size={14} lh={19} color="secondary">
          Farmers you order from can see it in your chats.
        </T>
        <ListGroup>
          <ListRow icon={Camera} title="Take photo" onPress={() => void choose("camera")} />
          <ListRow icon={GalleryIcon} title="Choose from library" onPress={() => void choose("library")} />
          {viewer?.photoUrl ? <ListRow icon={Trash} title="Remove photo" tone="danger" onPress={() => void remove()} /> : null}
        </ListGroup>
        <Action label="Cancel" variant="quiet" onPress={() => setSheet(false)} />
      </BottomSheet>
    </Page>
  );
}

/** Email or phone, read-only here, with a link to Login details. */
function ContactRow({ icon: Icon, label, value, empty }: { icon: IconComponent; label: string; value: string | null; empty: string }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${label}: ${value ?? empty}. Change in Login details`}
      onPress={() => router.push("/settings/login-details")}
      style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", minHeight: 74, marginHorizontal: 20, opacity: pressed ? 0.7 : 1 })}
    >
      <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: c.soft, alignItems: "center", justifyContent: "center" }}>
        <Icon size={20} color={c.text} />
      </View>
      <View style={{ flex: 1, marginLeft: 13, alignSelf: "stretch", flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: c.rule }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <T size={16} weight={600} lh={21}>
            {label}
          </T>
          <T size={13} lh={17} color="secondary" numberOfLines={1} style={{ marginTop: 3 }}>
            {value ?? empty}
          </T>
        </View>
        <T size={13} weight={600} lh={17} color="accent" style={{ marginLeft: 12 }}>
          Login details
        </T>
      </View>
    </Pressable>
  );
}

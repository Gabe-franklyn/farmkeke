// The message list and composer shared by order chat (M-74), the problem
// case (M-69) and support (M-91). Newest messages sit at the bottom; older
// ones load as you scroll up. Photos open full screen.
//
// Report (features/moderation): press and hold one of the other side's
// messages. Messages Farmkeke removed show a placeholder.
//
// Look (Dec 2026 redesign, 032): every message is a rounded block with its
// sender and time on top; yours sit right on the selection tint, the other
// side's left on the soft surface. Day eyebrows separate days, and the
// composer is a soft pill with attach, the field and a round send.
//
// Keyboard: the bottom bar rises above the phone's keyboard and returns to
// the bottom when it closes. Android draws edge to edge (SDK 57), so the
// window no longer shrinks for the keyboard and app.json's
// softwareKeyboardLayoutMode "resize" alone does nothing; Expo's keyboard
// guide uses KeyboardAvoidingView with behavior "padding" on both platforms,
// which works here because every chat screen fills the window and this view
// sits at its bottom. While the keyboard is up the bar drops the home
// indicator / navigation bar padding, which the keyboard already covers.
import { Image } from "expo-image";
import { useEffect, useRef, useState, type ReactElement } from "react";
import { ActivityIndicator, FlatList, Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DArrow, DCheck, DPlus } from "@/components/icons/design";
import { Eyebrow, T } from "@/components/design/primitives";
import { PhotoViewer } from "@/features/shop/PhotoViewer";
import { dayLabel, hm, lagosDay } from "@/features/orders/format";
import { fonts } from "@/theme/typography";
import { AttachmentStrip } from "./AttachmentStrip";
import { useAttachments } from "./useAttachments";
import { currentScheme, palettes, themed, useTheme } from "@/theme/theme";

export type ChatMessage = {
  _id: string;
  mine: boolean;
  body: string;
  photos: string[];
  at: number;
  /** "Farmkeke support", "Okafor Farms": shown above messages that aren't mine */
  authorName?: string | null;
  /** Read by the other side (my messages only) */
  read?: boolean;
  /** Staff messages are tinted */
  staff?: boolean;
  /** Taken down by Farmkeke after a report */
  removed?: boolean;
  /** Press and hold to report (the other side's messages in order chat) */
  canReport?: boolean;
};

type Props = {
  /** Newest first */
  messages: ChatMessage[];
  loading: boolean;
  onLoadMore?: () => void;
  /** Shown above the other side's messages when they carry no author */
  otherName?: string;
  /** Shown above the first message (an order summary, the case details) */
  header?: ReactElement | null;
  empty?: string;
  /** Open on the header (case details) instead of the newest message */
  startAtTop?: boolean;
  canSend: boolean;
  closedNote?: string;
  placeholder?: string;
  maxPhotos: number;
  generateUploadUrl: () => Promise<string>;
  /** Throws to keep the draft (the error is shown) */
  onSend: (body: string, photoIds: string[]) => Promise<void>;
  /** Press and hold one of the other side's messages to report it */
  onReport?: (messageId: string) => void;
};

/** Whether the phone's keyboard is up (iPhone says so as it starts to move; Android once it's shown). */
function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const ios = Platform.OS === "ios";
    const show = Keyboard.addListener(ios ? "keyboardWillShow" : "keyboardDidShow", () => setOpen(true));
    const hide = Keyboard.addListener(ios ? "keyboardWillHide" : "keyboardDidHide", () => setOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return open;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function dayDivider(at: number) {
  const day = lagosDay(at);
  if (day === lagosDay(Date.now())) return "TODAY";
  if (day === lagosDay(Date.now() - DAY_MS)) return "YESTERDAY";
  return dayLabel(at).toUpperCase();
}

export function ChatThread(props: Props) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const keyboardOpen = useKeyboardOpen();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewer, setViewer] = useState<{ photos: string[]; start: number } | null>(null);
  const attachments = useAttachments(props.generateUploadUrl, props.maxPhotos);
  const list = useRef<FlatList<ChatMessage>>(null);
  const opened = useRef(false);
  const ready = (text.trim().length > 0 || attachments.ids.length > 0) && !attachments.uploading && !attachments.failed;

  const send = async () => {
    if (!ready || sending) return;
    setSending(true);
    setError(null);
    try {
      await props.onSend(text.trim(), attachments.ids);
      setText("");
      attachments.clear();
    } catch (e) {
      setError(e instanceof Error && /RATE_LIMITED/.test(String((e as { data?: unknown }).data ?? e.message)) ? "You're sending a lot. Wait a moment, then try again." : "That didn't send. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  // Inverted list: index 0 is the newest. A day label goes above the first message of each day.
  const renderItem = ({ item, index }: { item: ChatMessage; index: number }) => {
    const older = props.messages[index + 1];
    const newDay = !older || lagosDay(older.at) !== lagosDay(item.at);
    const author = item.mine ? "You" : (item.authorName ?? props.otherName ?? null);
    return (
      <View>
        {newDay ? <Eyebrow style={styles.day}>{dayDivider(item.at)}</Eyebrow> : null}
        <Pressable
          disabled={!(props.onReport && item.canReport)}
          onLongPress={() => props.onReport?.(item._id)}
          delayLongPress={350}
          accessibilityActions={props.onReport && item.canReport ? [{ name: "longpress", label: "Report this message" }] : undefined}
          onAccessibilityAction={(e) => {
            if (e.nativeEvent.actionName === "longpress") props.onReport?.(item._id);
          }}
          style={[styles.bubble, item.mine ? styles.mine : item.staff ? styles.staff : styles.theirs]}
        >
          <View style={styles.meta}>
            <T size={12} weight={600} lh={16} color="accent" numberOfLines={1} style={styles.author}>
              {author ?? ""}
            </T>
            <T size={11} lh={15} color="secondary">
              {hm(item.at)}
            </T>
            {item.mine && item.read ? <DCheck size={13} color={c.accent} strokeWidth={2.4} accessibilityLabel="Read" /> : null}
          </View>
          {item.removed ? (
            <T size={15} lh={22} color="secondary" style={styles.removed}>
              This message was removed by Farmkeke.
            </T>
          ) : null}
          {item.photos.length > 0 ? (
            <View style={styles.photos}>
              {item.photos.map((uri, i) => (
                <Pressable key={uri} accessibilityRole="imagebutton" accessibilityLabel="Open photo" onPress={() => setViewer({ photos: item.photos, start: i })}>
                  <Image source={{ uri }} style={styles.photo} contentFit="cover" />
                </Pressable>
              ))}
            </View>
          ) : null}
          {item.body ? (
            <T size={15} lh={22} selectable={!(props.onReport && item.canReport)}>
              {item.body}
            </T>
          ) : null}
        </Pressable>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView style={styles.fill} behavior="padding">
      <FlatList
        ref={list}
        inverted
        data={props.messages}
        // Inverted: the end of the list is the top of the screen
        onContentSizeChange={() => {
          if (!props.startAtTop || opened.current) return;
          opened.current = true;
          list.current?.scrollToEnd({ animated: false });
        }}
        keyExtractor={(m) => m._id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        // Inverted: a short thread keeps its header at the top and the messages by the composer
        ListFooterComponentStyle={styles.footerFill}
        onEndReached={props.onLoadMore}
        onEndReachedThreshold={0.3}
        keyboardShouldPersistTaps="handled"
        // Inverted: the "footer" is drawn at the top
        ListFooterComponent={
          <View style={styles.headerWrap}>
            {props.header}
            {props.loading ? <ActivityIndicator color={c.accent} style={styles.loading} /> : null}
            {!props.loading && props.messages.length === 0 && props.empty ? (
              <T size={14} lh={19} color="secondary" align="center" style={styles.empty}>
                {props.empty}
              </T>
            ) : null}
          </View>
        }
      />
      {props.canSend ? (
        <View style={[styles.composer, { paddingBottom: keyboardOpen ? 10 : Math.max(insets.bottom, 10) }]}>
          {attachments.items.length > 0 ? (
            <AttachmentStrip items={attachments.items} onRemove={attachments.remove} onRetry={attachments.retry} full size={56} />
          ) : null}
          {error ? (
            <T size={13} lh={18} color="danger">
              {error}
            </T>
          ) : null}
          <View style={styles.inputRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Attach a photo"
              hitSlop={8}
              disabled={attachments.full}
              onPress={() => void attachments.add()}
              style={[styles.attach, attachments.full && styles.disabled]}
            >
              <DPlus size={23} color={c.text} />
            </Pressable>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder={props.placeholder ?? "Write a message…"}
              placeholderTextColor={c.secondary}
              multiline
              numberOfLines={Platform.OS === "web" ? 1 : undefined}
              maxLength={2000}
              style={[styles.input, { color: c.text }]}
              accessibilityLabel="Message"
            />
            <Pressable accessibilityRole="button" accessibilityLabel="Send" disabled={!ready || sending} onPress={() => void send()} style={[styles.send, (!ready || sending) && styles.sendOff]}>
              {sending ? <ActivityIndicator color={c.onAction} size="small" /> : <DArrow size={22} color={c.onAction} />}
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={[styles.closed, { paddingBottom: keyboardOpen ? 14 : Math.max(insets.bottom, 14) }]}>
          <T size={14} lh={19} color="secondary" align="center">
            {props.closedNote ?? "This conversation is closed."}
          </T>
        </View>
      )}
      <PhotoViewer photos={viewer?.photos ?? []} start={viewer?.start ?? null} name="Photo" onClose={() => setViewer(null)} />
    </KeyboardAvoidingView>
  );
}

const styles = themed(() => (StyleSheet.create({
  fill: { flex: 1 },
  list: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10 },
  footerFill: { flexGrow: 1, justifyContent: "flex-end" },
  headerWrap: { gap: 14 },
  loading: { marginVertical: 16 },
  empty: { paddingVertical: 24, paddingHorizontal: 16 },
  day: { marginTop: 13, marginBottom: 5, marginLeft: 1 },
  bubble: { width: "75.4%", minHeight: 0, borderRadius: 18, paddingTop: 10, paddingHorizontal: 15, paddingBottom: 15, marginTop: 10, gap: 6 },
  mine: { alignSelf: "flex-end", backgroundColor: palettes[currentScheme()].selection },
  theirs: { alignSelf: "flex-start", backgroundColor: palettes[currentScheme()].soft },
  staff: { alignSelf: "flex-start", backgroundColor: palettes[currentScheme()].soft },
  meta: { flexDirection: "row", alignItems: "center", gap: 6 },
  author: { flex: 1 },
  removed: { fontStyle: "italic" },
  photos: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
  photo: { width: 120, height: 120, borderRadius: 12 },
  composer: { paddingHorizontal: 20, paddingTop: 10, gap: 8, backgroundColor: palettes[currentScheme()].canvas },
  inputRow: { flexDirection: "row", alignItems: "center", minHeight: 60, borderRadius: 30, backgroundColor: palettes[currentScheme()].soft, paddingLeft: 14, paddingRight: 8, paddingVertical: 8 },
  attach: { width: 23, height: 44, alignItems: "center", justifyContent: "center" },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    maxHeight: 120,
    marginLeft: 12,
    marginRight: 8,
    paddingTop: 12,
    paddingBottom: 12,
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.12,
    ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : {}),
  },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: palettes[currentScheme()].action, alignItems: "center", justifyContent: "center" },
  sendOff: {},
  disabled: { opacity: 0.45 },
  closed: { paddingHorizontal: 20, paddingTop: 14, backgroundColor: palettes[currentScheme()].canvas, borderTopWidth: 1, borderTopColor: palettes[currentScheme()].rule },
})));

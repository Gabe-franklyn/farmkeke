// M-06 Choose your area (design 004): the day or night landscape over Flowing
// waves, state and search filters, the area rows and a pinned confirmation
// naming the chosen area. Also opened from Home's location chip (?from=home)
// and from checkout (?from=checkout); both go back where they came from.
// Every Nigerian state is listed: where Farmkeke delivers first, then the
// rest, which lead to M-07 ("We don't deliver to … yet", notify me).
import { api } from "@convex/_generated/api";
import { Stagger } from "@/components/motion/reveal";
import type { Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { router, useLocalSearchParams } from "expo-router";
import { Offline, Pin } from "@/components/icons";
import { useEffect, useMemo, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Artwork } from "@/components/design/Artwork";
import { Action, Eyebrow, T, Title, TopBar, ts } from "@/components/design/primitives";
import { DArrow, DCheck, DDown, DLocate, DSearch } from "@/components/icons/design";
import { useDetectArea } from "@/features/onboarding/useDetectArea";
import { BottomSheet, EmptyState, ListGroup, RadioRow, Skeleton, Text, useIsOffline } from "@/components/ui";
import { NIGERIAN_STATES } from "@/content/nigeria";
import { usePrefs } from "@/store/prefs";
import { useTheme } from "@/theme/theme";

export default function ChooseArea() {
  const { c, dark } = useTheme();
  // The 286pt landscape starts at the top of the screen, behind the status bar
  const insets = useSafeAreaInsets();
  const { detect, busy, problem } = useDetectArea({ onDenied: () => "Location is off. Choose your area from the list." });
  const { from } = useLocalSearchParams<{ from?: string }>();
  const current = usePrefs((s) => s.area);
  const setArea = usePrefs((s) => s.setArea);
  const offline = useIsOffline();

  const states = useQuery(api.areas.listServedStates);
  const [state, setState] = useState<string | null>(current?.state ?? null);
  const [statePicker, setStatePicker] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Id<"serviceAreas"> | null>(
    (current?.serviceAreaId as Id<"serviceAreas"> | undefined) ?? null,
  );

  // Default to the first served state once known.
  useEffect(() => {
    if (state === null && states && states.length > 0) setState(states[0]);
  }, [state, states]);

  const areas = useQuery(api.areas.listServiceAreas, state ? { state } : "skip");
  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (areas ?? []).filter(
      (a) => term === "" || a.name.toLowerCase().includes(term) || a.lga.toLowerCase().includes(term),
    );
  }, [areas, search]);

  const confirm = () => {
    const area = areas?.find((a) => a._id === selected);
    if (!area) return;
    setArea({ serviceAreaId: area._id, name: area.name, state: area.state, lga: area.lga });
    if ((from === "home" || from === "checkout") && router.canGoBack()) router.back();
    else router.replace("/home");
  };

  const loading = states === undefined || (state !== null && areas === undefined);
  const served = states ?? [];
  const comingSoon = NIGERIAN_STATES.filter((s) => !served.some((x) => x.toLowerCase() === s.toLowerCase()));
  // A state with no delivery areas yet
  const unserved = state !== null && areas !== undefined && areas.length === 0;

  const back = () => (router.canGoBack() ? router.back() : router.replace(current || from === "home" ? "/home" : "/location"));
  const chosen = areas?.find((a) => a._id === selected);

  return (
    <SafeAreaView edges={["top", "bottom"]} style={[styles.screen, { backgroundColor: c.canvas }]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.body}
        stickyHeaderIndices={undefined}
      >
        <Stagger from={1}>
        {/* The landscape runs under the navigation row; the title sits 7pt below it */}
        <Artwork id="004" style={{ marginTop: -insets.top }}>
          <View style={{ paddingTop: insets.top }}>
            <TopBar brand onBack={back} />
            {/* Back leaves the area as it was: nothing is saved until Confirm */}
            <Title size={34} style={styles.title}>
              {"Choose\nyour area"}
            </Title>
          </View>
        </Artwork>

        <View style={styles.filters}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`State: ${state ?? "not chosen"}. Change state`}
            onPress={() => setStatePicker(true)}
            style={[styles.state, { backgroundColor: c.card, borderColor: c.rule }]}
          >
            <View style={styles.stateText}>
              <T size={12} lh={16} color="secondary">
                State
              </T>
              <T size={17} weight={700} lh={24} numberOfLines={1}>
                {state ?? "Choose"}
              </T>
            </View>
            <DDown size={21} color={c.accent} />
          </Pressable>
          <View style={[styles.search, { backgroundColor: c.card, borderColor: c.rule }]}>
            <DSearch size={21} color={c.secondary} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search area or LGA"
              placeholderTextColor={c.secondary}
              selectionColor={c.accent}
              accessibilityLabel="Search area or LGA"
              style={[ts(15, 400, 22), styles.searchInput, { color: c.text }]}
            />
          </View>
        </View>

        <View style={styles.sectionRow}>
          <Eyebrow style={styles.sectionLabel}>{`Delivery areas in ${state ?? ""}`}</Eyebrow>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Use my location"
            onPress={() => void detect()}
            disabled={busy}
            style={({ pressed }) => [styles.useLocation, { opacity: pressed || busy ? 0.6 : 1 }]}
          >
            <DLocate size={18} color={c.accent} />
            <T size={14} weight={700} lh={20} color="accent">
              Use my location
            </T>
          </Pressable>
        </View>
        {problem !== null && (
          <T size={13} lh={18} color="danger" style={styles.problem} accessibilityLiveRegion="polite">
            {problem}
          </T>
        )}

        {loading && offline ? (
          <EmptyState
            icon={Offline}
            title="Can't load areas right now"
            message="Check your mobile data or Wi-Fi. If you're online, Farmkeke may be briefly unreachable. This list loads as soon as we're connected."
          />
        ) : loading ? (
          <View style={styles.skeletons}>
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} height={58} radius={16} />
            ))}
          </View>
        ) : unserved ? (
          <EmptyState
            icon={Pin}
            title={`We don't deliver in ${state} yet`}
            message="Leave your email and we'll tell you as soon as delivery reaches you."
            actionLabel="Tell me when you arrive"
            onAction={() => router.push({ pathname: "/outside-area", params: { place: state ?? "", state: state ?? "" } })}
          />
        ) : visible.length === 0 ? (
          <T size={14} lh={20} color="secondary" style={styles.none}>
            No area matches “{search.trim()}”. Try another name, or pick from the list.
          </T>
        ) : (
          <View accessibilityRole="radiogroup" style={styles.rows}>
            {visible.map((area, index) => {
              const on = selected === area._id;
              const next = visible[index + 1];
              const rule = next !== undefined && !on && selected !== next._id;
              return (
                <Pressable
                  key={area._id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`${area.name}, ${area.lga}`}
                  onPress={() => setSelected(area._id)}
                  style={[styles.row, on && { backgroundColor: c.selection }]}
                >
                  <View style={styles.rowText}>
                    <T size={16} weight={700} lh={22} numberOfLines={1}>
                      {area.name}
                    </T>
                    <T size={13} lh={18} color="secondary" style={styles.rowSub} numberOfLines={1}>
                      {area.lga}
                    </T>
                  </View>
                  <View
                    style={[
                      styles.radio,
                      on ? { backgroundColor: c.action } : { borderWidth: 1.5, borderColor: dark ? "#557062" : "#A3B5A3" },
                    ]}
                  >
                    {on && <DCheck size={16} color={c.onAction} strokeWidth={2.2} />}
                  </View>
                  {rule && <View style={[styles.rule, { backgroundColor: c.rule }]} />}
                </Pressable>
              );
            })}
          </View>
        )}
        </Stagger>
      </ScrollView>

      <View style={styles.footer}>
        <Action
          label={chosen !== undefined ? `Confirm ${chosen.name}` : "Confirm area"}
          weight={700}
          icon={DArrow}
          disabled={selected === null || chosen === undefined}
          onPress={confirm}
        />
      </View>

      <BottomSheet visible={statePicker} onClose={() => setStatePicker(false)}>
        <Text variant="heading">Choose a state</Text>
        <ScrollView style={styles.stateList} showsVerticalScrollIndicator={false}>
          <Stagger from={1}>
          <ListGroup title="We deliver in">
            {served.map((s) => (
              <RadioRow
                key={s}
                title={s}
                selected={s === state}
                onPress={() => {
                  setState(s);
                  setSelected(null);
                  setStatePicker(false);
                }}
              />
            ))}
          </ListGroup>
          <ListGroup title="Coming soon">
            {comingSoon.map((s) => (
              <RadioRow
                key={s}
                title={s}
                subtitle="Not delivering yet"
                selected={s === state}
                onPress={() => {
                  setState(s);
                  setSelected(null);
                  setStatePicker(false);
                }}
              />
            ))}
          </ListGroup>
          </Stagger>
        </ScrollView>
      </BottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { paddingBottom: 16 },
  title: { marginTop: 7, marginLeft: 19, lineHeight: 37 },
  filters: { marginTop: 22, marginHorizontal: 20, flexDirection: "row", gap: 10 },
  state: { width: 115, height: 63, borderRadius: 16, borderWidth: 1, paddingLeft: 15, paddingRight: 15, flexDirection: "row", alignItems: "center" },
  stateText: { flex: 1, paddingTop: 1 },
  search: { flex: 1, height: 63, borderRadius: 16, borderWidth: 1, paddingLeft: 15, paddingRight: 12, flexDirection: "row", alignItems: "center", gap: 10 },
  searchInput: { flex: 1, minWidth: 0, padding: 0, ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : {}) },
  sectionRow: { marginTop: 14, marginHorizontal: 20, height: 44, flexDirection: "row", alignItems: "center" },
  sectionLabel: { flex: 1, marginLeft: 1 },
  useLocation: { height: 44, flexDirection: "row", alignItems: "center", gap: 20, paddingLeft: 14 },
  problem: { marginHorizontal: 20, marginBottom: 8 },
  skeletons: { gap: 4, marginHorizontal: 20, marginTop: 1 },
  none: { marginHorizontal: 21, marginTop: 8 },
  rows: { marginTop: 1, marginHorizontal: 20, gap: 4 },
  row: { minHeight: 58, borderRadius: 16, paddingLeft: 17, paddingRight: 20, flexDirection: "row", alignItems: "center" },
  rowText: { flex: 1, paddingVertical: 8 },
  rowSub: { marginTop: 1 },
  radio: { width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  rule: { position: "absolute", left: 17, right: 19, bottom: -3, height: 1 },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  stateList: { maxHeight: 460 },
});

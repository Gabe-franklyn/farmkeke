// F-23 Add listing: price, unit and stock (and F-27 edit). Each unit has its
// own price, stock and minimum order, e.g. basket ₦4,500 · derica ₦1,200.
// Look: 081.
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import { Action, Eyebrow, Link, T, ts } from "@/components/design/primitives";
import { DDown, DMinus, DPlus } from "@/components/icons/design";
import { BottomSheet, ListGroup, RadioRow } from "@/components/ui";
import { ListingStep } from "@/features/listings/ListingStep";
import { useListing } from "@/features/listings/useListing";
import { errorMessage } from "@/lib/errors";
import { nairaInput, parseNaira } from "@/lib/money";
import { useTheme } from "@/theme/theme";

type Row = { key: string; unitId?: string; price: string; stock: string; minOrder: string };

const MAX_UNITS = 6;
let nextKey = 0;
const blankRow = (): Row => ({ key: `row-${nextKey++}`, price: "", stock: "", minOrder: "1" });

export default function ListingPricing() {
  const { c } = useTheme();
  const [picking, setPicking] = useState<string | null>(null);
  const { listingId, listing, editing } = useListing();
  const allUnits = useQuery(api.catalog.listUnits);
  const save = useMutation(api.listings.savePricing);
  const [rows, setRows] = useState<Row[]>([blankRow()]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadedId = listing?._id;
  useEffect(() => {
    if (!listing || listing.units.length === 0) return;
    setRows(
      listing.units.map((u) => ({
        key: `row-${nextKey++}`,
        unitId: u.unitId,
        price: nairaInput(u.priceKobo),
        stock: String(u.stock),
        minOrder: String(u.minOrder),
      })),
    );
  }, [loadedId]); // load once

  // Units already on the listing stay selectable even if staff retired them.
  const unitOptions = [
    ...(allUnits ?? []).map((u) => ({ value: u._id as string, label: u.singular })),
    ...(listing?.units ?? [])
      .filter((u) => !(allUnits ?? []).some((a) => a._id === u.unitId))
      .map((u) => ({ value: u.unitId as string, label: u.singular })),
  ];

  const update = (key: string, change: Partial<Row>) => setRows((list) => list.map((r) => (r.key === key ? { ...r, ...change } : r)));

  const onSave = async (mode: "continue" | "draft") => {
    const problems: Record<string, string> = {};
    const parsed = rows.map((r) => {
      const priceKobo = parseNaira(r.price);
      const stock = Number(r.stock);
      const minOrder = Number(r.minOrder || "1");
      if (!r.unitId) problems[`${r.key}.unit`] = "Choose a unit.";
      if (priceKobo === null) problems[`${r.key}.price`] = "Enter a price, like 4500.";
      if (r.stock === "" || !Number.isInteger(stock) || stock < 0) problems[`${r.key}.stock`] = "How many do you have?";
      if (!Number.isInteger(minOrder) || minOrder < 1) problems[`${r.key}.minOrder`] = "At least 1.";
      return { unitId: r.unitId as Id<"units">, priceKobo: priceKobo ?? 0, stock, minOrder };
    });
    if (new Set(rows.map((r) => r.unitId).filter(Boolean)).size !== rows.filter((r) => r.unitId).length) {
      setBanner("Each unit can only be listed once.");
      return false;
    }
    setErrors(problems);
    setBanner(null);
    if (Object.keys(problems).length > 0) return mode === "draft" && rows.every((r) => !r.unitId && !r.price);
    setBusy(true);
    try {
      await save({ listingId, units: parsed });
      return true;
    } catch (e) {
      setBanner(errorMessage(e));
      return false;
    } finally {
      setBusy(false);
    }
  };

  return (
    <ListingStep
      stepKey="pricing"
      listingId={listingId}
      editing={editing}
      intro="Set the ways a buyer can order your produce."
      loading={listing === undefined || allUnits === undefined}
      banner={banner}
      staffNote={listing?.status === "needs_changes" ? listing.reviewNote : null}
      busy={busy}
      onSave={onSave}
    >
      {rows.map((row, i) => {
        const unitLabel = unitOptions.find((o) => o.value === row.unitId)?.label;
        const rowErrors = [errors[`${row.key}.unit`], errors[`${row.key}.price`], errors[`${row.key}.stock`], errors[`${row.key}.minOrder`]].filter(Boolean);
        return (
          <View key={row.key} style={{ gap: 14 }}>
            <View style={{ borderRadius: 22, backgroundColor: c.selection, paddingTop: 20, paddingHorizontal: 17, paddingBottom: 20 }}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Eyebrow style={{ flex: 1 }}>{`Price per ${unitLabel ?? "unit"}`}</Eyebrow>
                {rows.length > 1 ? (
                  <Link label="Remove" size={13} color="danger" onPress={() => setRows((list) => list.filter((r) => r.key !== row.key))} />
                ) : null}
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", marginTop: 12 }}>
                <T size={37} weight={700} lh={44} ls={-3}>
                  ₦
                </T>
                <TextInput
                  value={row.price}
                  onChangeText={(price) => update(row.key, { price: price.replace(/[^\d.]/g, "") })}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor={c.secondary}
                  accessibilityLabel={`Price per ${unitLabel ?? "unit"}`}
                  style={[ts(37, 700, 44, -3), { flex: 1, minWidth: 0, color: c.text, padding: 0 }, Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null]}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Sold per: ${unitLabel ?? "not chosen"}. Change`}
                  onPress={() => setPicking(row.key)}
                  style={({ pressed }) => ({ minWidth: 118, height: 48, borderRadius: 17, backgroundColor: c.card, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: 14, opacity: pressed ? 0.8 : 1 })}
                >
                  <T size={15} weight={600} lh={20}>
                    {unitLabel ? unitLabel.charAt(0).toUpperCase() + unitLabel.slice(1) : "Unit"}
                  </T>
                  <DDown size={16} color={c.text} />
                </Pressable>
              </View>
            </View>
            <View style={{ flexDirection: "row", gap: 12 }}>
              <Counter label="In stock" value={row.stock} placeholder="0" min={0} onChange={(stock) => update(row.key, { stock })} />
              <Counter label="Minimum order" value={row.minOrder} placeholder="1" min={1} onChange={(minOrder) => update(row.key, { minOrder })} />
            </View>
            {rowErrors.length > 0 ? (
              <T size={13} lh={18} color="danger">
                {rowErrors.join(" ")}
              </T>
            ) : null}
          </View>
        );
      })}
      {rows.length < MAX_UNITS && <Action label="Add another unit" variant="soft" onPress={() => setRows((list) => [...list, blankRow()])} />}

      <BottomSheet visible={picking !== null} onClose={() => setPicking(null)}>
        <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header">
          Sold per
        </T>
        <ScrollView style={{ maxHeight: 380 }}>
          <ListGroup>
            {unitOptions
              .filter((o) => o.value === rows.find((r) => r.key === picking)?.unitId || !rows.some((r) => r.unitId === o.value))
              .map((o) => (
                <RadioRow
                  key={o.value}
                  title={o.label.charAt(0).toUpperCase() + o.label.slice(1)}
                  selected={rows.find((r) => r.key === picking)?.unitId === o.value}
                  onPress={() => {
                    if (picking) update(picking, { unitId: o.value });
                    setPicking(null);
                  }}
                />
              ))}
          </ListGroup>
        </ScrollView>
      </BottomSheet>
    </ListingStep>
  );
}

/** A soft card with a label and − value + (the value can also be typed). */
function Counter({ label, value, placeholder, min, onChange }: { label: string; value: string; placeholder: string; min: number; onChange: (v: string) => void }) {
  const { c } = useTheme();
  const n = Number(value || "0");
  const step = (d: number) => onChange(String(Math.max(min, (Number.isFinite(n) ? n : 0) + d)));
  const round = { width: 39, height: 39, borderRadius: 20, backgroundColor: c.card, alignItems: "center", justifyContent: "center" } as const;
  return (
    <View style={{ flex: 1, height: 119, borderRadius: 19, backgroundColor: c.soft, paddingTop: 16, paddingHorizontal: 11 }}>
      <T size={14} weight={600} lh={19} color="secondary" style={{ marginLeft: 3 }}>
        {label}
      </T>
      <View style={{ flexDirection: "row", alignItems: "center", marginTop: 23 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Fewer: ${label}`} disabled={n <= min} onPress={() => step(-1)} style={[round, n <= min && { opacity: 0.5 }]}>
          <DMinus size={18} color={c.text} />
        </Pressable>
        <TextInput
          value={value}
          onChangeText={(t) => onChange(t.replace(/\D/g, ""))}
          keyboardType="number-pad"
          placeholder={placeholder}
          placeholderTextColor={c.secondary}
          accessibilityLabel={label}
          style={[ts(21, 700, 28, -3), { flex: 1, minWidth: 0, textAlign: "center", color: c.text, padding: 0 }, Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null]}
        />
        <Pressable accessibilityRole="button" accessibilityLabel={`More: ${label}`} onPress={() => step(1)} style={round}>
          <DPlus size={18} color={c.text} />
        </Pressable>
      </View>
    </View>
  );
}

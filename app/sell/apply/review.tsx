// Farmer sign-up: review your profile before sending it to Farmkeke. Each
// part can be edited, and comes back here. Also where an application Farmkeke
// asked more about is resubmitted. Look: 064.
import { api } from "@convex/_generated/api";
import { useMutation } from "convex/react";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { Receipt } from "@/components/design/order";
import { Action, SectionHead, Spinner, T } from "@/components/design/primitives";
import { DArrow, DCheck } from "@/components/icons/design";
import { useEditableApplication } from "@/features/farmer/useApplication";
import { SellShell, SellTitle } from "@/features/sell/SellShell";
import { errorCode, errorMessage } from "@/lib/errors";
import { displayPhone } from "@/lib/phone";
import { maskedPhone } from "@/features/sell/usePhoneAuth";
import { useTheme } from "@/theme/theme";

/** A section heading with Edit, the problems staff flagged, then the section. */
function Section({ title, onEdit, problems, children }: { title: string; onEdit: () => void; problems: string[]; children: ReactNode }) {
  return (
    <View style={{ gap: 14 }}>
      <SectionHead title={title} link="Edit" onLink={onEdit} />
      {problems.map((p) => (
        <T key={p} size={14} lh={19} color="danger">
          {p}
        </T>
      ))}
      {children}
    </View>
  );
}

export default function Review() {
  const { c } = useTheme();
  const app = useEditableApplication();
  const submit = useMutation(api.farmerApplications.submit);
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const incomplete = app ? Object.keys(app.problems).length > 0 : true;
  const farmPhotos = (app?.documents ?? []).filter((d) => d.kind === "farm_photo" && d.status !== "rejected" && d.status !== "expired");

  const send = async () => {
    if (!terms) return setError("Tick the box to agree to the farmer terms.");
    setBusy(true);
    setError(null);
    try {
      const { reference } = await submit({ acceptTerms: true });
      router.replace({ pathname: "/sell/submitted", params: { reference } });
    } catch (e) {
      const code = errorCode(e);
      setError(code === "PHONE_TAKEN" ? "That phone number is used by another Farmkeke account." : code === "INCOMPLETE" ? "Some details are missing. Fix the parts marked in red." : errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const edit = (path: "/sell/apply/profile" | "/sell/apply/photos" | "/sell/apply/bank") => router.push({ pathname: path, params: { from: "review" } });

  const agree = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: terms }}
        accessibilityLabel="I agree to the Farmkeke farmer terms"
        hitSlop={8}
        onPress={() => {
          setTerms(!terms);
          setError(null);
        }}
        style={{ width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, borderColor: terms ? c.action : c.rule, backgroundColor: terms ? c.action : c.card, alignItems: "center", justifyContent: "center" }}
      >
        {terms ? <DCheck size={16} color={c.onAction} strokeWidth={2.4} /> : null}
      </Pressable>
      <T size={14} lh={19} style={{ flex: 1 }}>
        I agree to the{" "}
        <T size={14} weight={600} lh={19} color="accent" accessibilityRole="link" onPress={() => router.push("/farm-settings/terms")}>
          Farmkeke farmer terms
        </T>
      </T>
    </View>
  );

  return (
    <SellShell
      step={{ current: 5, progress: terms ? 0.9 : 0.5 }}
      pinFooter={false}
      footer={
        <>
          {agree}
          {error ? (
            <T size={14} lh={19} color="danger">
              {error}
            </T>
          ) : null}
          <Action label={app?.status === "more_info" ? "Resubmit application" : "Submit application"} icon={DArrow} loading={busy} disabled={incomplete} onPress={() => void send()} />
        </>
      }
    >
      <SellTitle title="Check your application" />
      {app?.status === "more_info" && app.moreInfo ? (
        <View style={{ borderRadius: 15, padding: 14, gap: 4, backgroundColor: c.warning }}>
          <T size={14} weight={600} lh={19} color="gold">
            Farmkeke asked for more information
          </T>
          <T size={14} lh={19} color="gold">
            {app.moreInfo.note}
          </T>
        </View>
      ) : null}
      {app === undefined ? (
        <Spinner style={{ marginTop: 40 }} />
      ) : (
        <>
          <Section title="You and your farm" onEdit={() => edit("/sell/apply/profile")} problems={app.problems.farm ?? []}>
            <Receipt
        dense
              rows={[
                { label: "Full name", value: app.fullName || "Not added yet" },
                { label: "Farm", value: app.farmName || "Not added yet" },
                { label: "Mobile", value: app.phone ? maskedPhone(displayPhone(app.phone)) : "Not added yet" },
                { label: "NIN", value: app.nin ? `•••••••${app.nin.slice(-4)}` : "Not added yet" },
                { label: "Location", value: [app.lga, app.state].filter(Boolean).join(", ") || "Not added yet" },
              ]}
            />
          </Section>
          <Section title="Farm photos" onEdit={() => edit("/sell/apply/photos")} problems={app.problems.documents ?? []}>
            {farmPhotos.length > 0 ? (
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 9 }}>
                {farmPhotos.map((d) =>
                  d.url ? (
                    <Image key={d._id} source={{ uri: d.url }} style={{ width: "31.5%", height: 90, borderRadius: 12 }} contentFit="cover" />
                  ) : (
                    <View key={d._id} style={{ width: "31.5%", height: 90, borderRadius: 12, backgroundColor: c.soft }} />
                  ),
                )}
              </View>
            ) : (
              <T size={15} lh={21} color="secondary">
                Not added yet
              </T>
            )}
          </Section>
          <Section title="Bank details" onEdit={() => edit("/sell/apply/bank")} problems={app.problems.payout ?? []}>
            <Receipt
        dense
              rows={[
                { label: "Bank", value: app.bankName && app.accountNumber ? `${app.bankName} ••${app.accountNumber.slice(-4)}` : "Not added yet" },
                { label: "Account name", value: app.accountName ? app.accountName.toUpperCase() : "Not added yet" },
              ]}
            />
          </Section>
        </>
      )}
    </SellShell>
  );
}

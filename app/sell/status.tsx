// F-09a Under review, F-09b More information needed, F-09c Approved,
// F-09d Not approved (066). Drafts (F-09e) continue at the next missing step.
import { api } from "@convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Linking, View } from "react-native";
import { Stages } from "@/components/design/order";
import { Page } from "@/components/design/Page";
import { NavRow, Spinner, T } from "@/components/design/primitives";
import { StateScreen } from "@/components/design/StateScreen";
import { DCheck, DClock, DClose, DInfo, DMail } from "@/components/icons/design";
import { SUPPORT_EMAIL } from "@/content/help";
import { nextStepPath, STEPS } from "@/features/farmer/constants";
import { useSwitchMode } from "@/features/farmer/useSwitchMode";
import { errorMessage } from "@/lib/errors";


const day = (ms: number) => new Date(ms).toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short" });

export default function ApplicationStatus() {
  const app = useQuery(api.farmerApplications.mine);
  const start = useMutation(api.farmerApplications.start);
  const switchMode = useSwitchMode();
  const [error, setError] = useState<string | null>(null);

  const back = () => (router.canGoBack() ? router.back() : router.replace("/home"));
  if (app === undefined) {
    return (
      <Page brand onBack={back}>
        <Spinner style={{ marginTop: 80 }} />
      </Page>
    );
  }
  if (app === null) return <Redirect href="/sell" />;
  if (app.status === "draft") return <Redirect href={nextStepPath(app.problems)} />;

  const reference = app.reference ? `Application ${app.reference}` : "Your application";

  if (app.status === "submitted") {
    return (
      <StateScreen
        art="066"
        icon={DClock}
        eyebrow="Farmer application"
        title="Under review"
        message={`${reference} arrived${app.submittedAt ? ` on ${day(app.submittedAt)}` : ""}. Expect a decision by ${
          app.expectedDecisionAt ? day(app.expectedDecisionAt) : "the next 2 working days"
        }.`}
        onBack={back}
        action={{ label: "Back to shopping", onPress: () => router.replace("/home") }}
      />
    );
  }

  if (app.status === "more_info") {
    const sections = STEPS.filter((st) => st.section !== "review" && app.moreInfo?.sections.includes(st.section));
    return (
      <StateScreen
        art="066"
        icon={DInfo}
        tone="warm"
        eyebrow="Farmer application"
        title="We need a bit more"
        message={app.moreInfo?.note ?? "Farmkeke asked for changes."}
        onBack={back}
        action={{ label: "Review and resubmit", onPress: () => router.push("/sell/apply/review") }}
      >
        <View style={{ marginTop: 14 }}>
          {sections.map((st, i) => (
            <NavRow key={st.path} title={`Update ${st.title.toLowerCase()}`} onPress={() => router.push(st.path)} last={i === sections.length - 1} />
          ))}
        </View>
      </StateScreen>
    );
  }

  if (app.status === "approved") {
    return (
      <StateScreen
        art="066"
        icon={DCheck}
        eyebrow="Farmer application"
        title="You're approved"
        message="Welcome to Farmkeke. Switch to farmer mode to finish setting up your farm, then add your first listing."
        onBack={back}
        action={{ label: "Switch to farmer mode", onPress: () => switchMode("farm") }}
      >
        <Stages
          stages={[
            { title: "Complete your farm profile", state: "current" },
            { title: "Confirm when riders can collect", state: "todo" },
            { title: "Add your first listing", state: "todo" },
          ]}
          style={{ marginTop: 18, marginLeft: 3 }}
        />
      </StateScreen>
    );
  }

  // Rejected (F-09d)
  const canReapply = app.rejection ? app.rejection.reapplyAfter <= Date.now() : true;
  const contact = () => void Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=Application ${app.reference ?? ""}`);
  return (
    <StateScreen
      art="066"
      icon={DClose}
      tone="warm"
      eyebrow="Farmer application"
      title="Not approved this time"
      message={app.rejection?.reason ?? "Your application wasn't approved."}
      onBack={back}
      action={
        canReapply
          ? {
              label: "Start a new application",
              onPress: () =>
                void start({})
                  .then(() => router.replace("/sell/apply/profile"))
                  .catch((e: unknown) => setError(errorMessage(e))),
            }
          : { label: "Contact support", icon: DMail, onPress: contact }
      }
      link={canReapply ? { label: "Contact support", onPress: contact } : undefined}
    >
      {app.rejection?.note ? (
        <T size={15} lh={22} color="secondary" style={{ marginTop: 10 }}>
          {app.rejection.note}
        </T>
      ) : null}
      {!canReapply && app.rejection ? (
        <T size={14} lh={19} color="secondary" style={{ marginTop: 10 }}>
          You can apply again from {day(app.rejection.reapplyAfter)}. Your bank details are kept.
        </T>
      ) : null}
      {error !== null ? (
        <T size={14} lh={19} color="danger" style={{ marginTop: 10 }}>
          {error}
        </T>
      ) : null}
    </StateScreen>
  );
}

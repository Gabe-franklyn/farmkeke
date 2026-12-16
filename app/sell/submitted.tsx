// F-09 Application submitted (065): the illustrated header with "Application
// sent", a thank-you line, what happens next, then Track application and
// Back to shopping.
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { Stages, type Stage } from "@/components/design/order";
import { HeaderPage } from "@/components/design/Page";
import { Action, Link, T } from "@/components/design/primitives";
import { DArrow } from "@/components/icons/design";
import { successFeedback } from "@/lib/haptics";

const NEXT: Stage[] = [
  { title: "Profile review", note: "Usually within two working days", state: "current" },
  { title: "Decision", note: "In the app, by notification and email", state: "todo" },
  { title: "Start selling", note: "Set collection hours and add your first listing", state: "todo" },
];

export default function ApplicationSubmitted() {
  const { reference } = useLocalSearchParams<{ reference?: string }>();
  const home = () => {
    if (router.canDismiss()) router.dismissAll();
    router.replace("/home");
  };
  useEffect(() => successFeedback(), []);

  return (
    <HeaderPage
      art="065"
      navTitle="Farmkeke growers"
      title={"Application\nsent"}
      onBack={home}
      footer={
        <>
          <Action label="Track application" icon={DArrow} onPress={() => router.replace("/sell/status")} />
          <Link label="Back to shopping" onPress={home} style={{ alignSelf: "center", marginTop: 8 }} />
        </>
      }
    >
      <T size={15} lh={22} color="secondary" style={{ marginTop: 28, marginHorizontal: 20 }}>
        {reference ? `Thank you. We'll be in touch soon. Your reference is ${reference}.` : "Thank you. We'll be in touch soon."}
      </T>
      <Stages stages={NEXT} style={{ marginTop: 20, marginHorizontal: 23 }} />
    </HeaderPage>
  );
}

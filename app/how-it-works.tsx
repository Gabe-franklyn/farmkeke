// M-92 How Farmkeke works (052): the illustrated header, the five steps from
// choosing produce to checking the order, and how the farmer gets paid.
import { router } from "expo-router";
import { Stages, type Stage } from "@/components/design/order";
import { HeaderPage } from "@/components/design/Page";
import { Action, Guidance, T } from "@/components/design/primitives";
import { DArrow, DLock } from "@/components/icons/design";

const STEPS: Stage[] = [
  { title: "Choose produce", note: "One cart can include several farms.", state: "done" },
  { title: "Farmers accept", note: "Within 24 hours. No charge before acceptance.", state: "done" },
  { title: "Pay your bill", note: "Paystack • Pay within 12 hours of billing.", state: "done" },
  { title: "Delivery or collection", note: "Meet your rider or bring your pickup code.", state: "done" },
  { title: "Check your order", note: "Confirm receipt or report issues within a day.", state: "done" },
];

export default function HowItWorks() {
  return (
    <HeaderPage
      art="052"
      title={"How it\nworks"}
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/account"))}
      footer={<Action label="Start shopping" icon={DArrow} onPress={() => router.navigate("/home")} />}
    >
      <T size={15} lh={22} color="secondary" style={{ marginTop: 19, marginHorizontal: 20 }}>
        From the farm, directly to your home.
      </T>
      <Stages stages={STEPS} style={{ marginTop: 18, marginHorizontal: 23 }} />
      <Guidance icon={DLock} style={{ marginTop: 14, marginHorizontal: 20 }}>
        Once you confirm that everything is in order, we release the farmer's share.
      </Guidance>
    </HeaderPage>
  );
}

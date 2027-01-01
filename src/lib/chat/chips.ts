import { isCallbackInvite } from "@/lib/chat/callback";
import { isDiscoveryReply } from "@/lib/chat/discovery";
import { isHumanHandoffReply } from "@/lib/chat/handoff";

export const DEFAULT_CHIPS = [
  "What do you automate?",
  "Pricing",
  "I run a ___ business",
  "How do I get started?",
  "Book a call",
  "Have someone call me back",
] as const;

export const DISCOVERY_CHIPS = [
  "We're about 10 people",
  "Missed calls are the bottleneck",
  "We use Jobber",
  "Have someone call me back",
] as const;

export const AFTER_HANDOFF_CHIPS = [
  "What do you automate?",
  "Pricing",
  "How do I get started?",
] as const;

type ChipTurn = {
  role: "user" | "helper";
  text: string;
  showCallbackForm?: boolean;
  pending?: boolean;
};

export function suggestedChips(turns: ChipTurn[]): string[] {
  const lastUser = [...turns].reverse().find((turn) => turn.role === "user" && !turn.pending);
  const lastHelper = [...turns]
    .reverse()
    .find((turn) => turn.role === "helper" && !turn.pending);
  const showingForm = turns.some((turn) => turn.showCallbackForm);
  let chips: readonly string[] = DEFAULT_CHIPS;
  if (showingForm) {
    chips = AFTER_HANDOFF_CHIPS;
  } else if (lastHelper && isDiscoveryReply(lastHelper.text)) {
    chips = DISCOVERY_CHIPS;
  } else if (
    lastHelper &&
    (isCallbackInvite(lastHelper.text) || isHumanHandoffReply(lastHelper.text))
  ) {
    chips = AFTER_HANDOFF_CHIPS;
  }
  return chips.filter((chip) => chip !== lastUser?.text);
}

export const BOOK_A_CALL_CHIP = "Book a call";
export const CALLBACK_CHIP = "Have someone call me back";

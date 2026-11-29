import { CheckCircle, HelpCircle, XCircle } from "lucide-react";
import type { Verdict } from "../services/api";
import type { BadgeTone } from "../components/ui/Badge";

export const VERDICT_UI: Record<Verdict, { label: string; tone: BadgeTone; panel: string; badge: string; Icon: typeof CheckCircle }> = {
  likely_eligible: {
    label: "Likely eligible",
    tone: "ok",
    panel: "bg-ok-soft border-ok-line",
    badge: "bg-ok-soft text-ok",
    Icon: CheckCircle,
  },
  needs_details: {
    label: "Need more details",
    tone: "warn",
    panel: "bg-warn-soft border-warn-line",
    badge: "bg-warn-soft text-warn",
    Icon: HelpCircle,
  },
  likely_not_eligible: {
    label: "Likely not eligible",
    tone: "danger",
    panel: "bg-danger-soft border-danger-line",
    badge: "bg-danger-soft text-danger",
    Icon: XCircle,
  },
};

/** Unverified (AI-only) results never claim "Likely eligible". */
export const verdictLabel = (verdict: Verdict, verified: boolean) =>
  !verified && verdict === "likely_eligible" ? "Possibly eligible (unverified)" : VERDICT_UI[verdict].label;

/** Unverified results show "likely eligible" in the neutral tone, so colour doesn't overstate it. */
export const verdictTone = (verdict: Verdict, verified: boolean): BadgeTone =>
  !verified && verdict === "likely_eligible" ? "neutral" : VERDICT_UI[verdict].tone;

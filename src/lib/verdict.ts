import { CheckCircle, HelpCircle, XCircle } from "lucide-react";
import type { Verdict } from "../services/api";

export const VERDICT_UI: Record<Verdict, { label: string; panel: string; badge: string; Icon: typeof CheckCircle }> = {
  likely_eligible: { label: "Likely Eligible", panel: "bg-emerald-50 border-emerald-200", badge: "bg-emerald-100 text-emerald-600", Icon: CheckCircle },
  needs_details: { label: "Need More Details", panel: "bg-amber-50 border-amber-200", badge: "bg-amber-100 text-amber-600", Icon: HelpCircle },
  likely_not_eligible: { label: "Likely Not Eligible", panel: "bg-red-50 border-red-200", badge: "bg-red-100 text-red-600", Icon: XCircle },
};

/** Unverified (AI-only) results never claim "Likely Eligible". */
export const verdictLabel = (verdict: Verdict, verified: boolean) =>
  !verified && verdict === "likely_eligible" ? "Possibly eligible (unverified)" : VERDICT_UI[verdict].label;

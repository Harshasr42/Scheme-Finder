import { HelpCircle } from "lucide-react";
import type { Verdict } from "../services/api";
import { VERDICT_UI, verdictLabel, verdictTone } from "../lib/verdict";
import { Badge } from "./ui/Badge";

/** The verdict as icon + words. verified=false caps "likely eligible" at "possibly eligible (unverified)". */
export function VerdictBadge({ verdict, verified, className }: { verdict: Verdict; verified: boolean; className?: string }) {
  const Icon = !verified && verdict === "likely_eligible" ? HelpCircle : VERDICT_UI[verdict].Icon;
  return (
    <Badge tone={verdictTone(verdict, verified)} className={className}>
      <Icon aria-hidden />
      {verdictLabel(verdict, verified)}
    </Badge>
  );
}

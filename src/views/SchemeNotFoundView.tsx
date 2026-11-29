import { SearchX } from "lucide-react";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/States";

/** A #/schemes/<id> link opened without matching results in memory (e.g. a new tab). */
export function SchemeNotFoundView({ onBack }: { onBack: () => void }) {
  return (
    <EmptyState icon={SearchX} title="Scheme not found" action={<Button onClick={onBack}>Back to scholarships</Button>}>
      Search again to see this scheme's details.
    </EmptyState>
  );
}

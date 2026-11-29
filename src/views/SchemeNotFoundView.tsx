import { motion } from "motion/react";
import { HelpCircle } from "lucide-react";

/** A #/schemes/<id> link opened without matching results in memory (e.g. a new tab). */
export function SchemeNotFoundView({ onBack }: { onBack: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center py-12 bg-white rounded-3xl border border-dashed border-stone-200">
      <HelpCircle className="w-12 h-12 text-stone-300 mx-auto mb-4" />
      <h2 className="text-lg font-bold text-stone-700">Scheme not found</h2>
      <p className="text-stone-500 mb-6">Search again to see this scheme's details.</p>
      <button onClick={onBack} className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors">
        Back to search
      </button>
    </motion.div>
  );
}

import { ArrowRight, CheckCircle, FileText } from "lucide-react";
import { cn } from "../lib/cn";
import type { SchemeLink } from "../lib/schemeLinks";

type Props = { documents: readonly string[]; links: SchemeLink[]; intro?: string };

export function DocumentChecklist({ documents, links, intro = "Based on scheme criteria, you will likely need:" }: Props) {
  return (
    <section className="bg-white p-6 rounded-3xl border border-stone-100 shadow-sm">
      <h3 className="font-bold flex items-center gap-2 mb-4">
        <FileText className="w-5 h-5 text-emerald-600" /> Document Checklist
      </h3>
      <p className="text-xs text-stone-500 mb-4">{intro}</p>
      <ul className="space-y-3">
        {documents.map((doc, i) => (
          <li key={i} className="flex items-center gap-3 text-sm text-stone-700">
            <div className="w-5 h-5 rounded border border-stone-200 flex items-center justify-center shrink-0">
              <CheckCircle className="w-3 h-3 text-emerald-500 opacity-50" />
            </div>
            {doc}
          </li>
        ))}
      </ul>
      <div className="mt-6 space-y-2">
        {links.map((link, i) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2",
              i === 0 ? "bg-emerald-600 text-white hover:bg-emerald-700" : "border border-emerald-200 text-emerald-700 hover:bg-emerald-50"
            )}
          >
            {link.applyLabel} <ArrowRight className="w-4 h-4" />
          </a>
        ))}
      </div>
    </section>
  );
}

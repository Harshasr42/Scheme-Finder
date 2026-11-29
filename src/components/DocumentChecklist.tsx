import { ExternalLink, Square } from "lucide-react";
import type { SchemeLink } from "../lib/schemeLinks";
import { buttonStyles } from "./ui/Button";

type Props = { documents: readonly string[]; links: SchemeLink[]; intro?: string };

export function DocumentChecklist({ documents, links, intro = "Based on the scheme's criteria, you'll likely need:" }: Props) {
  return (
    <section aria-labelledby="documents-heading" className="space-y-3">
      <h2 id="documents-heading" className="text-lg">
        Documents
      </h2>
      <p className="text-sm text-ink-muted">{intro}</p>
      {documents.length > 0 ? (
        <ul className="space-y-2">
          {documents.map((doc, i) => (
            <li key={i} className="flex gap-2.5">
              <Square className="mt-1 size-4 shrink-0 text-ink-faint" aria-hidden />
              <span>{doc}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-muted">Not stated in the source.</p>
      )}
      {links.length > 0 && (
        <div className="flex flex-col gap-2 pt-2 sm:flex-row">
          {links.map((link, i) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonStyles(i === 0 ? "primary" : "secondary")}
            >
              {link.applyLabel} <ExternalLink aria-hidden />
            </a>
          ))}
        </div>
      )}
    </section>
  );
}

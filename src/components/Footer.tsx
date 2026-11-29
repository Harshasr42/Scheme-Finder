import { Disclaimer } from "./Disclaimer";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-12 border-t border-line">
      <div className="mx-auto max-w-4xl space-y-3 px-4 py-8">
        <Logo />
        <p className="max-w-prose text-sm text-ink-muted">
          Find scholarships and check whether you can apply, using rules copied from official scheme pages.
        </p>
        <Disclaimer />
      </div>
    </footer>
  );
}

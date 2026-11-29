import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// #/design (component gallery) and #/design/verified (verified page with test data) are dev-only;
// import.meta.env.DEV is false in builds, so both are dropped.
const DesignGallery = import.meta.env.DEV ? lazy(() => import("./views/DesignGallery")) : null;
const VerifiedPreview = import.meta.env.DEV ? lazy(() => import("./views/VerifiedPreview")) : null;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {VerifiedPreview && window.location.hash === "#/design/verified" ? (
      <Suspense>
        <VerifiedPreview />
      </Suspense>
    ) : DesignGallery && window.location.hash === "#/design" ? (
      <Suspense>
        <DesignGallery />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
);

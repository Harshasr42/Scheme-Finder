import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// #/design is a dev-only component gallery; import.meta.env.DEV is false in builds, so it's dropped.
const DesignGallery = import.meta.env.DEV ? lazy(() => import("./views/DesignGallery")) : null;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {DesignGallery && window.location.hash === "#/design" ? (
      <Suspense>
        <DesignGallery />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
);

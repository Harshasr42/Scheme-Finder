import { useCallback, useEffect, useState } from "react";
import type { View } from "../types";

export type Route = { view: View; schemeId?: string };

/**
 * Routes: #/ (landing), #/profile, #/schemes, #/schemes/<id>.
 * Hash routing works on any static host and keeps browser Back/Forward working.
 * Scheme ids are slugs ([a-z0-9-], no dots), so they're safe in the URL.
 */
export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (parts[0] === "profile") return { view: "profile" };
  if (parts[0] === "schemes" && parts[1]) return { view: "scheme-detail", schemeId: decodeURIComponent(parts[1]) };
  if (parts[0] === "schemes") return { view: "dashboard" };
  return { view: "landing" };
}

export function routeToHash(route: Route): string {
  switch (route.view) {
    case "profile":
      return "#/profile";
    case "dashboard":
      return "#/schemes";
    case "scheme-detail":
      return `#/schemes/${encodeURIComponent(route.schemeId ?? "")}`;
    default:
      return "#/";
  }
}

export function useHashRoute() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  const navigate = useCallback((next: Route) => {
    window.location.hash = routeToHash(next);
  }, []);

  return { route, navigate };
}

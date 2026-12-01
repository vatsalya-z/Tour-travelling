"use client";

import { useEffect, useState } from "react";
import { DEFAULT_TOURS } from "@/lib/tour-default-data";

export interface PackageNavLink {
  name: string;
  href: string;
}

interface TourLike {
  state?: string | null;
  status?: string | null;
  destination?: { name?: string | null; state?: string | null } | null;
}

/** Friendly label + search key for a state. */
function describeState(state: string): { label: string; search: string } {
  const s = state.trim();
  const lower = s.toLowerCase();
  if (lower.includes("kashmir")) return { label: "Kashmir", search: "kashmir" };
  if (lower.includes("odisha") || lower.includes("odissa") || lower.includes("orissa")) {
    return { label: "Odisha", search: "odisha" };
  }
  return { label: s, search: lower };
}

/** Builds dropdown links ONLY for destinations that have published tours. */
export function buildPackageNavLinks(tours: TourLike[]): PackageNavLink[] {
  const seen = new Map<string, PackageNavLink>();
  for (const t of tours) {
    if (t.status && t.status !== "published") continue;
    const state = (t.state || t.destination?.state || t.destination?.name || "").trim();
    if (!state) continue;
    const { label, search } = describeState(state);
    if (!seen.has(search)) {
      seen.set(search, {
        name: `${label} Tour Packages`,
        href: `/packages?search=${encodeURIComponent(search)}`,
      });
    }
  }
  return [{ name: "All Tour Packages", href: "/packages" }, ...seen.values()];
}

const FALLBACK_LINKS = buildPackageNavLinks(DEFAULT_TOURS);
let cachedLinks: PackageNavLink[] | null = null;

/**
 * Shared by Header & Footer. Renders instantly from the bundled catalog,
 * then refreshes from the live published tours API.
 */
export function usePackageNavLinks(): PackageNavLink[] {
  const [links, setLinks] = useState<PackageNavLink[]>(cachedLinks || FALLBACK_LINKS);

  useEffect(() => {
    if (cachedLinks) return;
    let cancelled = false;
    fetch("/api/tours?limit=100")
      .then((r) => r.json())
      .then((json) => {
        if (cancelled || !json?.success || !Array.isArray(json.data) || json.data.length === 0) return;
        cachedLinks = buildPackageNavLinks(json.data);
        setLinks(cachedLinks);
      })
      .catch(() => {
        /* keep fallback */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return links;
}

"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const STATE_KEY = "sumbarhub:manifest-state";

type ManifestState = "ok" | "fallback" | "disabled";

function readState(): ManifestState | null {
  try {
    const value = sessionStorage.getItem(STATE_KEY);
    return value === "ok" || value === "fallback" || value === "disabled" ? value : null;
  } catch {
    return null;
  }
}

function writeState(state: ManifestState) {
  try {
    sessionStorage.setItem(STATE_KEY, state);
  } catch {
    return;
  }
}

function getManifestLink() {
  return document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
}

async function isUsableManifest(url: string) {
  const response = await fetch(url, { credentials: "include", mode: "cors" });
  if (!response.ok) return false;
  if (new URL(response.url).origin !== window.location.origin) return false;
  const contentType = response.headers.get("content-type") ?? "";
  return contentType.includes("json");
}

export function ManifestGuard() {
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;
    const link = getManifestLink();
    if (!link) return;

    const state = readState();
    if (state === "disabled") {
      link.remove();
      return;
    }
    if (state === "fallback") {
      link.setAttribute("href", "/manifest.json");
      return;
    }
    if (state === "ok") return;

    const href = link.getAttribute("href") || "/manifest.webmanifest";
    isUsableManifest(href)
      .then((usable) => {
        if (cancelled) return;
        if (usable) {
          writeState("ok");
          return;
        }
        link.setAttribute("href", "/manifest.json");
        writeState("fallback");
      })
      .catch(() => {
        if (cancelled) return;
        link.setAttribute("href", "/manifest.json");
        writeState("fallback");
      });

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return null;
}

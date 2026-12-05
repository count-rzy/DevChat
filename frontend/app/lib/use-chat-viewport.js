"use client";

import { useCallback } from "react";

// Capability-based keyboard handling; do not resize the app during pinch zoom.
export function useChatViewport() {
  return useCallback((element) => {
    if (!element) return;
    const viewport = window.visualViewport;
    const update = () => {
      if (!viewport || viewport.scale !== 1) {
        element.style.removeProperty("--chat-viewport-height");
        element.style.removeProperty("--chat-viewport-top");
        return;
      }
      element.style.setProperty("--chat-viewport-height", `${viewport.height}px`);
      element.style.setProperty("--chat-viewport-top", `${viewport.offsetTop}px`);
    };
    update();
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
}

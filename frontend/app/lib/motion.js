"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { arrivingMessageIds, scrollEdges } from "./motion.mjs";

export function motionDuration(element, token = "--motion-enter") {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.glassIntensity === "reduced") return 0;
  return parseFloat(getComputedStyle(element).getPropertyValue(token)) || 0;
}

export function useMessageMotion(historyRef, messages, loadedId, conversationId) {
  const cursor = useRef(null);
  useLayoutEffect(() => {
    const result = arrivingMessageIds(cursor.current, conversationId, loadedId, messages);
    cursor.current = result.cursor;
    const history = historyRef.current;
    if (!history) return;
    const duration = motionDuration(history);
    if (!duration) return;
    const tokens = getComputedStyle(history);
    const stagger = parseFloat(tokens.getPropertyValue("--motion-stagger")) || 0;
    result.ids.forEach((id, index) => {
      const bubble = history.querySelector(`[data-message-id="${id}"]`);
      bubble?.animate([{ opacity: 0, transform: "translateY(8px) scale(.98)" }, { opacity: 1, transform: "none" }], {
        duration, delay: Math.min(index, 4) * stagger, easing: tokens.getPropertyValue("--ease-out").trim() || "ease-out",
      });
    });
  }, [historyRef, messages, loadedId, conversationId]);
}

// Native scroll remains untouched. Measurements are coalesced to one frame.
export function useScrollAtmosphere(rootRef, dependency, language) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    root.querySelector("[data-scroll-date]")?.setAttribute("data-visible", "false");
    let frame = 0;
    let hideDate;
    const update = () => {
      frame = 0;
      root.querySelectorAll("[data-scroll-surface]").forEach(element => {
        const edges = scrollEdges(element);
        element.dataset.edgeTop = String(edges.top);
        element.dataset.edgeBottom = String(edges.bottom);
      });
    };
    const schedule = event => {
      if (!frame) frame = requestAnimationFrame(update);
      const history = event?.target;
      if (!history?.matches?.('[data-scroll-surface="history"]')) return;
      const badge = root.querySelector("[data-scroll-date]");
      const top = history.getBoundingClientRect().top;
      const bubble = [...history.querySelectorAll("[data-message-id]")].find(node => node.getBoundingClientRect().bottom > top + 10);
      const value = bubble?.querySelector("time")?.dateTime;
      if (badge && value) {
        badge.textContent = new Intl.DateTimeFormat(language, { day: "numeric", month: "long", year: "numeric" }).format(new Date(value));
        badge.dataset.visible = String(history.scrollTop > 2);
        clearTimeout(hideDate);
        hideDate = setTimeout(() => { badge.dataset.visible = "false"; }, 1100);
      }
    };
    const observer = new ResizeObserver(() => schedule());
    root.querySelectorAll("[data-scroll-surface]").forEach(element => observer.observe(element));
    // Message updates/pagination can change scroll height without resizing the viewport.
    const mutations = new MutationObserver(() => schedule());
    root.querySelectorAll("[data-scroll-surface]").forEach(element => mutations.observe(element, { childList: true, subtree: true, characterData: true }));
    root.addEventListener("scroll", schedule, { capture: true, passive: true });
    update();
    return () => {
      root.removeEventListener("scroll", schedule, true);
      observer.disconnect(); mutations.disconnect(); cancelAnimationFrame(frame); clearTimeout(hideDate);
    };
  }, [rootRef, dependency, language]);
}

export function useRailIndicator(rootRef, active, ready) {
  useLayoutEffect(() => {
    const rail = rootRef.current?.querySelector("[data-motion-rail]");
    if (!rail) return;
    const update = () => {
      const button = rail.querySelector(`[data-rail-item="${active}"]`);
      if (button) {
        rail.style.setProperty("--rail-y", `${button.offsetTop}px`);
        rail.style.setProperty("--rail-x", `${button.offsetLeft}px`);
      }
    };
    const observer = new ResizeObserver(update);
    observer.observe(rail); update();
    return () => observer.disconnect();
  }, [rootRef, active, ready]);
}

export function Skeleton({ label }) {
  return <div className="motion-skeleton" role="status"><span className="motion-sr-only">{label}</span>{[0, 1, 2].map(i => <span aria-hidden="true" key={i} style={{ "--stagger-index": i }} />)}</div>;
}

export function TypingDots() {
  return <span className="motion-typing" aria-hidden="true"><i /><i /><i /></span>;
}

export function ConnectionNotice({ connected, label, className }) {
  const node = useRef(null);
  const interrupted = useRef(false);
  useEffect(() => {
    const element = node.current;
    let timer;
    if (!connected) interrupted.current = true;
    element.dataset.visible = String(!connected || interrupted.current);
    if (connected && interrupted.current) timer = setTimeout(() => { element.dataset.visible = "false"; }, 1800);
    return () => clearTimeout(timer);
  }, [connected]);
  return <p ref={node} data-connection-notice data-visible="false" className={className} role="status">{label}</p>;
}

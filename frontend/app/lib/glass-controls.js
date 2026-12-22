"use client";

import { Glass } from "glisse";
import { useGlassIntensity } from "./theme-controls";
import { usesGlisse } from "./theme.mjs";

export function GlassButton({ loading = false, disabled = false, children, ...props }) {
  const { variant, ...nativeProps } = props;
  void variant;
  return <button disabled={disabled || loading} {...nativeProps}>{children}</button>;
}

export function GlassInput(props) {
  return <input {...props} />;
}

export function GlassSearchField({ onValueChange, ...props }) {
  return <input type="search" onChange={(event) => onValueChange(event.target.value)} {...props} />;
}

export function GlassSurface({ children, ...props }) {
  return <div {...props}>{children}</div>;
}

// Keep optical decoration separate from form state and focus.
export function GlassLens({ className }) {
  const intensity = useGlassIntensity();
  return <div className={className} data-optical-lens aria-hidden="true">
    {usesGlisse(intensity) && <Glass variant="regular" style={{ position: "absolute", inset: 0, borderRadius: "inherit" }} />}
  </div>;
}

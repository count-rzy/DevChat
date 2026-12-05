"use client";

import { Button, Glass, Input, SearchField } from "glisse";
import { useGlassIntensity } from "./theme-controls";
import { usesGlisse } from "./theme.mjs";

export function GlassButton({ loading = false, disabled = false, children, ...props }) {
  const intensity = useGlassIntensity();
  if (usesGlisse(intensity)) {
    return <Button loading={loading} disabled={disabled} {...props}>{children}</Button>;
  }
  const { variant, ...nativeProps } = props;
  void variant;
  return <button disabled={disabled || loading} {...nativeProps}>{children}</button>;
}

export function GlassInput(props) {
  const intensity = useGlassIntensity();
  return usesGlisse(intensity) ? <Input {...props} /> : <input {...props} />;
}

export function GlassSearchField({ onValueChange, ...props }) {
  const intensity = useGlassIntensity();
  return usesGlisse(intensity)
    ? <SearchField onValueChange={onValueChange} {...props} />
    : <input type="search" onChange={(event) => onValueChange(event.target.value)} {...props} />;
}

export function GlassSurface({ children, ...props }) {
  const intensity = useGlassIntensity();
  return usesGlisse(intensity) ? <Glass variant="regular" {...props}>{children}</Glass> : <div {...props}>{children}</div>;
}

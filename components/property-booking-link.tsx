"use client";

import type { ReactNode } from "react";

export function BookingButton({ propertyId, className = "button", label, children }: { propertyId?: string; className?: string; label?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      onClick={() => window.dispatchEvent(new CustomEvent("open-booking", { detail: propertyId ?? null }))}
    >
      {children}
    </button>
  );
}

export const PropertyBookingLink = BookingButton;

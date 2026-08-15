"use client";

import type { ReactNode } from "react";

export function PropertyBookingLink({ propertyId, label, children }: { propertyId: string; label: string; children: ReactNode }) {
  return (
    <a
      className="storyLink"
      href="#booking"
      aria-label={label}
      onClick={() => window.dispatchEvent(new CustomEvent("select-booking-property", { detail: propertyId }))}
    >
      {children}
    </a>
  );
}

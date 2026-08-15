type IconName = "users" | "family" | "fire" | "pin" | "wifi" | "parking" | "paw" | "arrow" | "phone" | "menu";

const paths: Record<IconName, React.ReactNode> = {
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
  family: <><path d="M12 21s-7-4.35-9.2-8.18C.7 9.15 2.45 5 6.2 5c2.08 0 3.14 1.15 3.8 2.1C10.66 6.15 11.72 5 13.8 5c3.75 0 5.5 4.15 3.4 7.82C15 16.65 12 18.65 12 21Z"/><path d="M18 8h4M20 6v4"/></>,
  fire: <><path d="M12 22c4 0 7-2.7 7-6.3 0-2.1-1.3-4.2-3.6-6.2.2 2.5-1 4-2.1 4.6.3-3.8-1.8-7.3-5-10.1.2 3.9-3.3 6.1-3.3 10.7C5 18.8 8.1 22 12 22Z"/><path d="M9.5 19c-1.2-2 .1-3.6 2.5-5.7 0 2 1.6 2.6 1.6 4.1 0 1.1-.6 1.8-1.6 2.1"/></>,
  pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  wifi: <><path d="M5 12.55a11 11 0 0 1 14 0M8.5 16a6 6 0 0 1 7 0M12 20h.01M2 9a16 16 0 0 1 20 0"/></>,
  parking: <><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></>,
  paw: <><circle cx="12" cy="14" r="4"/><circle cx="6.5" cy="9" r="2"/><circle cx="10" cy="5.5" r="2"/><circle cx="14" cy="5.5" r="2"/><circle cx="17.5" cy="9" r="2"/></>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13 1 .37 2 .72 2.94a2 2 0 0 1-.45 2.11L8.1 10.05a16 16 0 0 0 6 6l1.28-1.28a2 2 0 0 1 2.11-.45c.95.35 1.94.59 2.94.72A2 2 0 0 1 22 16.9Z"/>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
};

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

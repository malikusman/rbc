import type { StaffRole } from "./store";

export type RoleDef = {
  id: StaffRole;
  label: string;
  person: { name: string; title: string };
  summary: string;
  /** Path prefixes this role can open. "*" means everything. */
  allow: string[] | "*";
};

export const ROLES: RoleDef[] = [
  { id: "admin", label: "Admin", person: { name: "Brooke Grant", title: "Executive Director" }, summary: "Everything, including settings, roles and billing.", allow: "*" },
  {
    id: "events",
    label: "Events & membership",
    person: { name: "Priya Nair", title: "Membership Manager" },
    summary: "Members, applications, sponsors, events, check-in and WhatsApp. No billing or settings.",
    allow: ["/admin", "/admin/lana", "/admin/calendar", "/admin/crm", "/admin/applications", "/admin/sponsors", "/admin/events", "/admin/communications"],
  },
  {
    id: "finance",
    label: "Finance",
    person: { name: "Daniel Hughes", title: "Finance Lead" },
    summary: "Billing, invoices and payments. Can see members and sponsors, can’t change events or settings.",
    allow: ["/admin", "/admin/lana", "/admin/billing", "/admin/crm", "/admin/sponsors", "/admin/calendar"],
  },
  {
    id: "door",
    label: "Door staff",
    person: { name: "Yousef Hamdan", title: "Events Assistant" },
    summary: "Check-in only — scan QR codes and see who has arrived. Nothing else.",
    allow: ["/admin/events"],
  },
];

export const roleById = (id: StaffRole) => ROLES.find((r) => r.id === id)!;

export function canOpen(role: StaffRole, path: string) {
  const r = roleById(role);
  if (r.allow === "*") return true;
  if (role === "door") return path === "/admin/events" || /^\/admin\/events\/[^/]+\/check-in$/.test(path);
  return r.allow.some((a) => (a === "/admin" ? path === "/admin" : path === a || path.startsWith(a + "/"))) && !path.startsWith("/admin/lana/knowledge");
}

/** The permission grid shown on the Team & roles page. */
export const AREAS: { area: string; roles: StaffRole[] }[] = [
  { area: "Dashboard & Ask Lana", roles: ["admin", "events", "finance"] },
  { area: "Members, contacts & applications", roles: ["admin", "events", "finance"] },
  { area: "Sponsors & partners", roles: ["admin", "events", "finance"] },
  { area: "Events & WhatsApp", roles: ["admin", "events"] },
  { area: "Event check-in", roles: ["admin", "events", "door"] },
  { area: "Billing & payments", roles: ["admin", "finance"] },
  { area: "AML & KYC, data hygiene", roles: ["admin"] },
  { area: "Integrations, settings & roles", roles: ["admin"] },
];

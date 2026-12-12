"use client";

import { AnimatePresence, motion } from "motion/react";
import { CheckCheck, MessageCircle, Reply, Send, Ticket, Users } from "lucide-react";
import { useStore, type Broadcast } from "@/lib/store";
import { cn, relLabel } from "@/lib/utils";
import { Badge, Card, CardHeader, Toggle } from "./ui";

export const WA_GREEN = "#17784E";

export type WaTemplate = { id: string; name: string; category: "Marketing" | "Utility"; title: string; body: string; button?: string };

export const WA_TEMPLATES: WaTemplate[] = [
  { id: "event_invite", name: "Event invitation", category: "Marketing", title: "You’re invited: {{event}}", body: "Hi {{name}}, join us for {{event}} on {{date}} at {{venue}}. Member price applies — book in one tap.", button: "Book my place" },
  { id: "event_reminder", name: "Event reminder", category: "Utility", title: "{{event}} · tomorrow", body: "Hi {{name}}, a reminder that {{event}} starts at {{time}} tomorrow at {{venue}}. Your ticket QR is below — show it at the door, or reply CHECK IN when you arrive.", button: "View my ticket" },
  { id: "renewal_reminder", name: "Membership renewal", category: "Utility", title: "Your membership renews soon", body: "Hi {{name}}, your membership renews in 30 days. Renew in one tap with Apple Pay, card or Aani.", button: "Renew now" },
  { id: "sponsor_update", name: "Partner update", category: "Utility", title: "Partner update", body: "Hi {{name}}, your branding for {{event}} is confirmed. Proofs and results are in your partner portal.", button: "Open partner portal" },
  { id: "announcement", name: "Chamber announcement", category: "Marketing", title: "News from the Chamber", body: "Hi {{name}}, {{message}}", button: "Read more" },
];

export function fill(t: string, v: Record<string, string>) {
  return t.replace(/\{\{(\w+)\}\}/g, (_, k) => v[k] ?? `{{${k}}}`);
}

/** A WhatsApp-style phone preview of a template message. */
export function WhatsAppPreview({ title, body, button, footer = "BCC RAK · reply STOP to opt out" }: { title: string; body: string; button?: string; footer?: string }) {
  return (
    <div className="mx-auto w-full max-w-[320px] overflow-hidden rounded-[30px] border-[7px] border-navy bg-navy shadow-[var(--shadow-lift)]">
      <div className="flex items-center gap-2.5 px-4 py-3 text-white" style={{ background: "#0E5A44" }}>
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[9px] font-bold text-navy">BCC</span>
        <div className="leading-tight">
          <div className="text-[13.5px] font-semibold">BCC RAK</div>
          <div className="text-[10.5px] text-white/70">Business account</div>
        </div>
      </div>
      <div className="min-h-[300px] px-3 py-4" style={{ background: "#ECE5DD" }}>
        <div className="mx-auto mb-3 w-fit rounded-md bg-white/70 px-2 py-0.5 text-[10px] text-navy-2">Today</div>
        <AnimatePresence mode="popLayout">
          <motion.div key={title + body} initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="max-w-[92%] rounded-xl rounded-tl-sm bg-white p-2.5 shadow-sm">
            <div className="text-[13px] font-semibold text-[#111]">{title}</div>
            <div className="mt-1 text-[12.5px] leading-snug whitespace-pre-line text-[#222]">{body}</div>
            <div className="mt-1.5 text-[10px] text-[#667]">{footer}</div>
            <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#667]">
              09:41 <CheckCheck size={13} className="text-[#34B7F1]" />
            </div>
            {button && (
              <div className="-mx-2.5 mt-2 -mb-2.5 border-t border-[#eee] py-2 text-center text-[12.5px] font-semibold" style={{ color: "#0B7A5A" }}>
                {button}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Bar({ v, of, color }: { v: number; of: number; color: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone">
      <motion.div className="h-full rounded-full" style={{ background: color }} initial={false} animate={{ width: `${of ? (v / of) * 100 : 0}%` }} transition={{ duration: 0.6 }} />
    </div>
  );
}

export function BroadcastRow({ b }: { b: Broadcast }) {
  const stats = [
    { l: "Delivered", v: b.delivered, c: "#2B5EA8", i: Send },
    { l: "Read", v: b.read, c: WA_GREEN, i: CheckCheck },
    { l: "Replied", v: b.replied, c: "#B5713E", i: Reply },
  ];
  return (
    <div className="px-6 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-[14px] font-semibold text-navy">{b.title}</div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[12px] text-muted">
            <span className="flex items-center gap-1">
              <Users size={12} /> {b.audience} · {b.recipients}
            </span>
            <span>{relLabel(b.time)}</span>
            {b.auto && <Badge tone="info">Automatic</Badge>}
          </div>
        </div>
        {b.booked > 0 && (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-ok-soft px-2.5 py-1 text-[12px] font-semibold text-ok">
            <Ticket size={12} /> {b.booked} booked
          </span>
        )}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.l}>
            <div className="mb-1 flex items-center justify-between text-[11.5px]">
              <span className="flex items-center gap-1 text-muted">
                <s.i size={11} /> {s.l}
              </span>
              <span className="font-semibold text-navy tabular">{s.v}</span>
            </div>
            <Bar v={s.v} of={b.recipients} color={s.c} />
          </div>
        ))}
      </div>
    </div>
  );
}

export const AUTOMATIONS = [
  { id: "confirm", t: "Ticket confirmation", d: "Sent the moment someone books — with their QR ticket", sent: 412 },
  { id: "reminder", t: "Day-before reminder", d: "To everyone booked, the afternoon before the event", sent: 286 },
  { id: "invoice", t: "Invoice & renewal reminders", d: "Payment link 7 days before the due date", sent: 64 },
  { id: "noshow", t: "No-show follow-up", d: "A friendly “sorry we missed you” with the next event", sent: 0 },
];

export function AutomationsCard() {
  const on = useStore((s) => s.waAutomations);
  const set = useStore((s) => s.setWaAutomation);
  const toast = useStore((s) => s.toast);
  return (
    <Card>
      <CardHeader title="Automatic WhatsApp messages" sub="Approved templates, sent by the platform" action={<MessageCircle size={17} style={{ color: WA_GREEN }} />} />
      <div className="divide-y divide-hair border-t border-hair">
        {AUTOMATIONS.map((a) => (
          <div key={a.id} className="flex items-center gap-4 px-6 py-3.5">
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-medium text-navy">{a.t}</div>
              <div className="text-[12px] text-muted">{a.d}</div>
            </div>
            <span className={cn("hidden text-[11.5px] tabular sm:block", on[a.id] ? "text-muted" : "text-faint")}>{on[a.id] && a.sent ? `${a.sent} sent` : ""}</span>
            <Toggle
              checked={!!on[a.id]}
              onChange={(v) => {
                set(a.id, v);
                toast({ title: `${a.t} ${v ? "on" : "off"}`, tone: "info" });
              }}
              label={a.t}
            />
          </div>
        ))}
      </div>
    </Card>
  );
}

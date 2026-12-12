"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Bell, Mail, MessageCircle, Send, Users } from "lucide-react";
import { Badge, Button, Card, CardHeader, Field, Input, PageHeader, Segmented, Select, Textarea, Toggle } from "@/components/ui";
import { AutomationsCard, BroadcastRow, WA_GREEN, WA_TEMPLATES, WhatsAppPreview, fill } from "@/components/whatsapp";
import { EVENTS, STAFF, isMember, sponsorFor } from "@/lib/data";
import { fmtDate, fmtTime, daysFromNow } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { cn, relLabel } from "@/lib/utils";

const SEGMENTS = [
  { id: "all", label: "All members", count: 41 },
  { id: "founding", label: "Founding members", count: 23 },
  { id: "sponsors", label: "Sponsors & partners", count: 26 },
  { id: "prospects", label: "Prospects", count: 58 },
  { id: "new", label: "Joined in last 30 days", count: 9 },
];

const CAMPAIGNS = [
  { name: "Weekly Update — launch countdown", sent: "Tue 09:00", audience: 412, open: 61, click: 18, status: "Sent" },
  { name: "Founding status closes at launch", sent: "3 days ago", audience: 58, open: 72, click: 31, status: "Sent" },
  { name: "Weekly Update — e-invoicing explainer", sent: "Next Tue 09:00", audience: 419, open: 0, click: 0, status: "Scheduled" },
];

export default function Communications() {
  const [tab, setTab] = useState<"whatsapp" | "announce" | "email">("whatsapp");
  return (
    <div>
      <PageHeader eyebrow="Communications" title="WhatsApp, announcements & email" description="Reach members and sponsors where they actually read — WhatsApp — and see who received, read and booked." />
      <div className="mb-5">
        <Segmented
          id="comms"
          value={tab}
          onChange={setTab}
          options={[
            { value: "whatsapp", label: "WhatsApp" },
            { value: "announce", label: "Announcements" },
            { value: "email", label: "Email · Mailchimp" },
          ]}
        />
      </div>
      {tab === "whatsapp" && <WhatsAppTab />}
      {tab === "announce" && <Announcements />}
      {tab === "email" && <EmailTab />}
    </div>
  );
}

function WhatsAppTab() {
  const companies = useStore((s) => s.companies);
  const sponsors = useStore((s) => s.sponsors);
  const broadcasts = useStore((s) => s.broadcasts);
  const send = useStore((s) => s.sendBroadcast);
  const toast = useStore((s) => s.toast);
  const upcoming = EVENTS.filter((e) => daysFromNow(e.start) >= 0).sort((a, b) => +new Date(a.start) - +new Date(b.start));
  const [eventId, setEventId] = useState(upcoming[0]?.id ?? "e1");
  const ev = EVENTS.find((e) => e.id === eventId)!;
  const members = companies.filter(isMember).length;
  const sponsorCount = sponsors.filter((x) => x.stage === "Active" || x.stage === "Signed").length;
  const both = companies.filter((c) => isMember(c) && sponsorFor(sponsors, c)).length;
  // contacts, not companies: opted-in WhatsApp contacts across member and sponsor companies
  const memberContacts = members * 12;
  const sponsorContacts = sponsorCount * 6;
  const AUD = [
    { id: "members", label: "All members", n: memberContacts },
    { id: "sponsors", label: "Sponsors & partners", n: sponsorContacts },
    { id: "everyone", label: "Members & sponsors", n: memberContacts + sponsorContacts - both * 4 },
    { id: "booked", label: `Booked for ${ev.title}`, n: ev.registered },
    { id: "notbooked", label: `Members not yet booked`, n: Math.max(12, memberContacts - Math.round(ev.registered * 0.6)) },
  ];
  const [aud, setAud] = useState("everyone");
  const [tplId, setTplId] = useState("event_invite");
  const [message, setMessage] = useState("the Weekly Update is out — e-invoicing, the launch evening and new members.");
  const tpl = WA_TEMPLATES.find((t) => t.id === tplId)!;
  const audience = AUD.find((a) => a.id === aud)!;
  const vars = { name: "Sarah", event: ev.title, date: fmtDate(ev.start, "long"), venue: ev.venue, time: fmtTime(ev.start), message };

  return (
    <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
      <div className="space-y-5">
        <Card>
          <CardHeader title="New WhatsApp broadcast" sub="Sent from the Chamber’s WhatsApp Business number to people who opted in" action={<MessageCircle size={18} style={{ color: WA_GREEN }} />} />
          <div className="space-y-4 px-6 pb-6">
            <Field label="Send to">
              <div className="flex flex-wrap gap-2">
                {AUD.map((a) => (
                  <button key={a.id} onClick={() => setAud(a.id)} className={cn("h-8 rounded-full border px-3 text-[12.5px] font-medium transition", aud === a.id ? "border-navy bg-navy text-white" : "border-hair bg-white text-muted hover:text-navy")}>
                    {a.label} <span className="font-normal">· {a.n}</span>
                  </button>
                ))}
              </div>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Template">
                <Select value={tplId} onChange={(e) => setTplId(e.target.value)}>
                  {WA_TEMPLATES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} · {t.category}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Event">
                <Select value={eventId} onChange={(e) => setEventId(e.target.value)}>
                  {upcoming.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.title}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            {tplId === "announcement" && (
              <Field label="Message">
                <Textarea value={message} onChange={(e) => setMessage(e.target.value)} className="min-h-20" />
              </Field>
            )}
            <div className="flex items-center justify-between border-t border-hair pt-4">
              <span className="text-[13px] text-muted">
                Reaches <span className="font-semibold text-navy">{audience.n} people</span> on WhatsApp · names filled in for each person
              </span>
              <Button
                variant="primary"
                onClick={() => {
                  send({ template: tpl.id, title: fill(tpl.title, vars), body: fill(tpl.body, vars), audience: audience.label, recipients: audience.n, eventId: tpl.id.startsWith("event") ? ev.id : undefined });
                  toast({ title: "WhatsApp broadcast sending", body: `${audience.n} people · delivery and reads update live below` });
                }}
              >
                <Send size={15} /> Send on WhatsApp
              </Button>
            </div>
          </div>
        </Card>
        <Card>
          <CardHeader title="Broadcast results" sub="Delivered, read and replied come back from WhatsApp in real time" />
          <div className="divide-y divide-hair border-t border-hair">
            {broadcasts.slice(0, 6).map((b) => (
              <BroadcastRow key={b.id} b={b} />
            ))}
          </div>
        </Card>
      </div>
      <div className="space-y-5">
        <div>
          <div className="eyebrow mb-3">What they’ll see</div>
          <WhatsAppPreview title={fill(tpl.title, vars)} body={fill(tpl.body, vars)} button={tpl.button} />
        </div>
        <AutomationsCard />
      </div>
    </div>
  );
}

function EmailTab() {
  const status = useStore((s) => s.integrationStatus.mailchimp);
  const connect = useStore((s) => s.connectIntegration);
  const sends = useStore((s) => s.mailchimpSends);
  const sendMc = useStore((s) => s.sendMailchimp);
  const toast = useStore((s) => s.toast);
  const [subject, setSubject] = useState("Weekly Update: launch evening, e-invoicing and new members");
  const [seg, setSeg] = useState("all");
  const reach = SEGMENTS.find((s) => s.id === seg)!.count;
  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <Card>
        <CardHeader
          title="Send an email via Mailchimp"
          sub="Members and sponsors sync to your Mailchimp audience with tags — design the email there, or send a simple one from here"
          action={<span className="inline-flex h-7 items-center rounded-lg bg-[#FFE01B] px-2 text-[11px] font-bold text-[#241C15]">Mailchimp</span>}
        />
        <div className="space-y-4 px-6 pb-6">
          <Field label="Audience (Mailchimp tag)">
            <div className="flex flex-wrap gap-2">
              {SEGMENTS.map((s) => (
                <button key={s.id} onClick={() => setSeg(s.id)} className={cn("h-8 rounded-full border px-3 text-[12.5px] font-medium transition", seg === s.id ? "border-navy bg-navy text-white" : "border-hair bg-white text-muted hover:text-navy")}>
                  {s.label} <span className="font-normal">· {s.count}</span>
                </button>
              ))}
            </div>
          </Field>
          <Field label="Subject">
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
          </Field>
          <div className="flex items-center justify-between border-t border-hair pt-4">
            <span className="text-[13px] text-muted">
              {status === "Connected" ? <>Mailchimp connected · <span className="font-semibold text-navy">{reach} contacts</span></> : "Mailchimp needs attention — reconnect to send"}
            </span>
            {status === "Connected" ? (
              <Button
                variant="primary"
                onClick={() => {
                  sendMc({ subject, audience: SEGMENTS.find((s) => s.id === seg)!.label, recipients: reach });
                  toast({ title: "Sent via Mailchimp", body: `${reach} contacts · opens update below` });
                }}
              >
                <Mail size={15} /> Send via Mailchimp
              </Button>
            ) : (
              <Button variant="dark" onClick={() => { connect("mailchimp"); toast({ title: "Mailchimp connected", body: "Audience and tags synced" }); }}>
                Reconnect Mailchimp
              </Button>
            )}
          </div>
        </div>
      </Card>
      <Card>
        <CardHeader title="Recent emails" sub="From Mailchimp reports" />
        <div className="divide-y divide-hair border-t border-hair">
          {[...sends.map((m) => ({ name: m.subject, sent: relLabel(m.time), audience: m.recipients, open: m.recipients ? Math.round((m.opened / m.recipients) * 100) : 0, click: 0, status: "Sent" })), ...CAMPAIGNS].map((c) => (
            <div key={c.name + c.sent} className="px-6 py-3.5">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate text-[13.5px] font-medium text-navy">{c.name}</span>
                <Badge tone={c.status === "Sent" ? "ok" : "info"}>{c.status}</Badge>
              </div>
              <div className="mt-1 flex gap-4 text-[12px] text-muted">
                <span>{c.sent}</span>
                <span>{c.audience} recipients</span>
                {c.open > 0 && <span className="text-navy">{c.open}% opened</span>}
                {c.click > 0 && <span>{c.click}% clicked</span>}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Announcements() {
  const toast = useStore((s) => s.toast);
  const addPost = useStore((s) => s.addPost);
  const posts = useStore((s) => s.posts);
  const [seg, setSeg] = useState("all");
  const [title, setTitle] = useState("Parking at the launch evening");
  const [body, setBody] = useState("Valet parking is available at The Harbour Club from 18:45. If you’re coming by taxi, ask for the Al Hamra Village marina entrance.");
  const [ch, setCh] = useState({ board: true, push: true, email: true, whatsapp: false });
  const reach = SEGMENTS.find((s) => s.id === seg)!.count;

  const send = () => {
    addPost({ author: STAFF.admin.name, role: STAFF.admin.role, title, body, topic: "Announcement" });
    toast({ title: "Announcement sent", body: `${reach} recipients · ${Object.entries(ch).filter(([, v]) => v).map(([k]) => k).join(", ")}` });
  };

  return (
    <div>
      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardHeader title="New announcement" />
          <div className="space-y-4 px-6 pb-6">
            <Field label="Audience">
              <div className="flex flex-wrap gap-2">
                {SEGMENTS.map((s) => (
                  <button key={s.id} onClick={() => setSeg(s.id)} className={cn("h-8 rounded-full border px-3 text-[12.5px] font-medium transition", seg === s.id ? "border-navy bg-navy text-white" : "border-hair bg-white text-muted hover:text-navy")}>
                    {s.label} <span className="font-normal">· {s.count}</span>
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Title">
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field label="Message">
              <Textarea value={body} onChange={(e) => setBody(e.target.value)} className="min-h-28" />
            </Field>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { k: "board" as const, l: "Message board", i: Users },
                { k: "push" as const, l: "Push notification", i: Bell },
                { k: "email" as const, l: "Email", i: Mail },
                { k: "whatsapp" as const, l: "WhatsApp", i: MessageCircle },
              ].map((x) => (
                <div key={x.k} className="flex items-center justify-between rounded-xl border border-hair px-3.5 py-3">
                  <span className="flex items-center gap-2 text-[13.5px] text-navy">
                    <x.i size={15} className="text-muted" /> {x.l}
                  </span>
                  <Toggle checked={ch[x.k]} onChange={(v) => setCh((c) => ({ ...c, [x.k]: v }))} label={x.l} />
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-hair pt-4">
              <span className="text-[13px] text-muted">
                Reaches <span className="font-semibold text-navy">{reach} people</span>
              </span>
              <Button variant="primary" onClick={send}>
                <Send size={15} /> Send now
              </Button>
            </div>
          </div>
        </Card>

        <div className="space-y-5">
          <div>
            <div className="eyebrow mb-3">Phone preview</div>
            <div className="rounded-[28px] bg-gradient-to-b from-[#2B3A57] to-[#14213A] p-4">
              <div className="mb-10 text-center text-[42px] font-light text-white/90 tabular">09:41</div>
              <motion.div key={title + body} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="rounded-2xl bg-white/85 p-3.5 backdrop-blur">
                <div className="flex items-center gap-2 text-[11.5px] text-muted">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-navy text-[8px] font-bold text-white">BCC</span>
                  BCC RAK Hub · now
                </div>
                <div className="mt-1.5 text-[13.5px] font-semibold text-navy">{title}</div>
                <div className="line-clamp-2 text-[12.5px] text-navy-2">{body}</div>
              </motion.div>
            </div>
          </div>

        </div>
      </div>

      <Card className="mt-5">
        <CardHeader title="Recent posts" />
        <div className="divide-y divide-hair border-t border-hair">
          {posts.slice(0, 4).map((p) => (
            <div key={p.id} className="flex items-center gap-4 px-6 py-3.5">
              <Badge tone={p.topic === "Announcement" ? "navy" : "neutral"}>{p.topic}</Badge>
              <span className="flex-1 truncate text-[13.5px] text-navy">{p.title}</span>
              <span className="text-[12px] text-faint">{p.author}</span>
              <span className="w-24 text-right text-[12px] text-faint">{relLabel(p.time)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

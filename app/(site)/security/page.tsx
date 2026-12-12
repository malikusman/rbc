"use client";

import Link from "next/link";
import { BadgeCheck, Bot, CreditCard, Eye, FileLock2, Fingerprint, KeyRound, Lock, MapPin, ShieldCheck, UserCog } from "lucide-react";
import { Container, PageHero, Reveal, SectionHead } from "@/components/site";

const PILLARS = [
  { i: MapPin, t: "Your data stays in the UAE", b: "Member, sponsor, event and payment records are hosted and backed up in data centres inside the United Arab Emirates." },
  { i: Lock, t: "Encrypted everywhere", b: "Information is encrypted on its way to us and while it’s stored — including every backup. Nothing travels or sits in plain text." },
  { i: CreditCard, t: "Card details never reach us", b: "Payments go through a certified bank payment gateway. We never see or store your full card number." },
  { i: UserCog, t: "The right people see the right things", b: "Chamber staff only see what their role needs — door staff see check-in, finance sees billing. Nobody sees everything by default." },
  { i: Fingerprint, t: "Two-step sign-in", b: "Staff sign in with two-step verification. Members sign in with a secure email link or UAE Pass — no passwords to leak." },
  { i: Eye, t: "Every action is recorded", b: "A tamper-evident audit trail shows who viewed or changed a record, and when." },
  { i: KeyRound, t: "You’re in control", b: "See, correct, download or delete your information at any time, and choose whether we contact you by email or WhatsApp." },
  { i: Bot, t: "AI that respects your privacy", b: "Lana, our assistant, only answers within each person’s access. Your data is never used to train AI models." },
];

const PRACTICE = [
  "Built to align with the UAE Personal Data Protection Law and recognised international practice",
  "Independent security testing before launch and every year after",
  "Daily encrypted backups, kept in the UAE, with regular restore tests",
  "A clear incident-response plan — affected members are told promptly",
  "We collect only what we need, and delete it when it’s no longer needed",
  "We never sell or rent your information, to anyone",
];

const FAQ = [
  { q: "Who at the Chamber can see my details?", a: "Only staff who need them for their role — for example, the membership team for your membership and the finance team for your invoices. Every access is logged." },
  { q: "Do you share my number for WhatsApp?", a: "Only if you opt in. We share the minimum needed — your name and number — with the messaging service to deliver your tickets and reminders. Reply STOP at any time." },
  { q: "What about my company’s documents?", a: "Trade licences and other documents you upload are encrypted, stored in the UAE and only visible to the staff who review them." },
  { q: "Can I ask you to delete my data?", a: "Yes. Ask from your member settings or email us, and we’ll delete it except where the law requires us to keep records, such as tax invoices." },
];

export default function Security() {
  return (
    <>
      <PageHero eyebrow="Security & privacy" title={<>Your information is safe with us.</>} intro="We look after members’ and partners’ data as carefully as our own: protected, encrypted and kept in the UAE." />

      <Container className="mt-20">
        <SectionHead eyebrow="How we protect it" title={<>Eight commitments, built in from day one.</>} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p, idx) => (
            <Reveal key={p.t} delay={idx * 0.04}>
              <div className="h-full rounded-2xl border border-hair bg-white p-6">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-white">
                  <p.i size={19} />
                </span>
                <h3 className="mt-4 text-[16px] font-semibold text-navy">{p.t}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{p.b}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>

      <Container className="mt-20">
        <div className="grid gap-10 rounded-[28px] bg-navy p-8 text-white md:p-14 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <ShieldCheck size={30} className="text-[#E9C7A8]" />
            <h2 className="font-display mt-4 text-[36px] leading-tight md:text-[44px]">How we work, every day.</h2>
            <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-white/70">Security isn’t a feature we switch on. It’s how the platform is built, run and checked.</p>
          </div>
          <ul className="space-y-4">
            {PRACTICE.map((x) => (
              <li key={x} className="flex gap-3 text-[15.5px] leading-relaxed text-white/90">
                <BadgeCheck size={19} className="mt-0.5 shrink-0 text-[#E9C7A8]" /> {x}
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <Container className="mt-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionHead eyebrow="Questions" title={<>What members ask us.</>} />
            <div className="flex items-start gap-3 rounded-2xl border border-hair bg-white p-5">
              <FileLock2 size={20} className="mt-0.5 shrink-0 text-copper" />
              <p className="text-[14px] leading-relaxed text-muted">
                Questions about your data? Email <span className="font-medium text-navy">privacy@britishchamberrak.net</span> or read our{" "}
                <Link href="/privacy" className="font-medium text-navy underline underline-offset-4">
                  privacy notice
                </Link>
                .
              </p>
            </div>
          </div>
          <div className="divide-y divide-hair rounded-2xl border border-hair bg-white">
            {FAQ.map((f) => (
              <details key={f.q} className="group px-6 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-semibold text-navy">
                  {f.q}
                  <span className="text-faint transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Container>
    </>
  );
}

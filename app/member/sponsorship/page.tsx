"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Check, Handshake, IdCard, Send } from "lucide-react";
import { Badge, Button, Card, CardHeader, Field, PageHeader, Textarea } from "@/components/ui";
import { COMPANIES, ME_MEMBER, LEVEL_STYLE, STAFF, tierById, type Sponsor } from "@/lib/data";
import { SPONSOR_LEVELS } from "@/lib/content";
import { useStore } from "@/lib/store";
import { aed, cn } from "@/lib/utils";

const STEPS: Sponsor["stage"][] = ["Enquiry", "Proposal", "Signed", "Active"];

export default function BecomeSponsor() {
  const company = COMPANIES.find((c) => c.id === ME_MEMBER.companyId)!;
  const tier = tierById(company.tier)!;
  const sponsor = useStore((s) => s.sponsors.find((x) => x.companyId === company.id));
  const addSponsor = useStore((s) => s.addSponsor);
  const toast = useStore((s) => s.toast);
  const [level, setLevel] = useState<Sponsor["level"]>("Silver");
  const [note, setNote] = useState("We’d like to support the breakfast series and meet more members in engineering and construction.");

  const submit = () => {
    const lv = SPONSOR_LEVELS.find((l) => l.level === level)!;
    addSponsor({ name: company.name, sector: company.sector, level, amount: lv.price, contact: ME_MEMBER.name, email: ME_MEMBER.email, note, source: "Member portal", companyId: company.id, stage: "Enquiry" });
    toast({ title: "Sponsorship enquiry sent", body: `${STAFF.rm.name} will be in touch within two working days.` });
  };

  const stepIdx = sponsor ? STEPS.indexOf(sponsor.stage === "Renewal talks" ? "Proposal" : sponsor.stage) : -1;

  return (
    <div>
      <PageHeader
        eyebrow="Sponsorship"
        title={sponsor ? "Your sponsorship" : "Become a sponsor"}
        description={`${company.name} is a ${tier.name} member. Add a sponsorship to the same account — your membership, seats and invoices stay exactly as they are.`}
      />

      <div className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl border border-hair bg-white px-5 py-4">
        <span className="flex items-center gap-2 text-[13.5px] font-medium text-navy">
          <IdCard size={16} className="text-muted" /> {tier.name} member
        </span>
        <span className="text-faint">+</span>
        <span className={cn("flex items-center gap-2 text-[13.5px] font-medium", sponsor ? "text-navy" : "text-faint")}>
          <Handshake size={16} className={sponsor ? "text-copper" : "text-faint"} /> {sponsor ? `${sponsor.level} sponsor` : "Sponsor"}
        </span>
        <span className="ml-auto text-[12.5px] text-muted">One company · one login · both relationships</span>
      </div>

      {sponsor ? (
        <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          <Card>
            <CardHeader title={`${sponsor.level} sponsorship · ${aed(sponsor.amount)}`} sub={`Relationship manager: ${sponsor.rm}`} action={<Badge tone="copper">{sponsor.stage}</Badge>} />
            <ol className="grid grid-cols-4 gap-2 px-6 pb-6">
              {STEPS.map((st, i) => (
                <li key={st}>
                  <motion.div initial={false} animate={{ backgroundColor: i <= stepIdx ? "#14213A" : "#ECE8DF" }} className="h-1.5 rounded-full" />
                  <div className={cn("mt-2 flex items-center gap-1 text-[12.5px]", i <= stepIdx ? "font-semibold text-navy" : "text-faint")}>
                    {i < stepIdx && <Check size={12} />} {st === "Enquiry" ? "Enquiry received" : st === "Proposal" ? "Proposal" : st === "Signed" ? "Contract signed" : "Live"}
                  </div>
                </li>
              ))}
            </ol>
            <div className="border-t border-hair px-6 py-4 text-[13.5px] text-muted">
              {sponsor.stage === "Active"
                ? "Your sponsorship is live. Benefits, sponsored events and results now appear in the Sponsor view."
                : sponsor.stage === "Signed"
                  ? "Contract signed — the team is setting up your branding and benefits."
                  : sponsor.stage === "Proposal"
                    ? "A proposal is with you. Reply to your relationship manager on WhatsApp or by email."
                    : `${STAFF.rm.name} has your enquiry and will send a proposal shortly.`}
            </div>
          </Card>
          <Card className="p-6">
            <div className="eyebrow mb-2">What you’ll get</div>
            <ul className="space-y-2.5">
              {SPONSOR_LEVELS.find((l) => l.level === sponsor.level)!.benefits.map((b) => (
                <li key={b} className="flex gap-2 text-[13.5px] text-navy">
                  <Check size={15} className="mt-0.5 shrink-0 text-ok" /> {b}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <div className="grid gap-4 sm:grid-cols-2">
            {SPONSOR_LEVELS.map((l) => {
              const lv = l.level as Sponsor["level"];
              const on = level === lv;
              return (
                <button
                  key={l.level}
                  onClick={() => setLevel(lv)}
                  className={cn("rounded-2xl border bg-white p-5 text-left transition", on ? "border-navy shadow-[var(--shadow-lift)]" : "border-hair hover:border-line")}
                >
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${LEVEL_STYLE[lv].bg} ${LEVEL_STYLE[lv].text}`}>{l.level}</span>
                  <div className="font-display mt-3 text-[24px] text-navy">{aed(l.price)}</div>
                  <div className="text-[12.5px] text-muted">{l.blurb}</div>
                </button>
              );
            })}
          </div>
          <Card className="p-6">
            <div className="eyebrow mb-1">Enquiry</div>
            <div className="text-[17px] font-semibold text-navy">{level} sponsorship</div>
            <p className="mt-1 text-[13px] text-muted">Sent from your member account — no new forms or logins. Your relationship manager replies with a proposal.</p>
            <Field label="What would you like to achieve?" className="mt-5">
              <Textarea value={note} onChange={(e) => setNote(e.target.value)} className="min-h-24" />
            </Field>
            <Button variant="primary" className="mt-5 w-full justify-center" onClick={submit}>
              <Send size={15} /> Send sponsorship enquiry
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
}

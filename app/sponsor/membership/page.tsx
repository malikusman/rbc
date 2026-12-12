"use client";

import Link from "next/link";
import { ArrowRight, Check, Handshake, IdCard, Ticket } from "lucide-react";
import { Avatar, Badge, Button, Card, CardHeader, PageHeader, ProgressRing } from "@/components/ui";
import { ME_SPONSOR, PEOPLE, TIERS, isMember, tierById } from "@/lib/data";
import { useStore } from "@/lib/store";
import { aed, daysFromNow, fmtDate } from "@/lib/utils";

export default function SponsorMembership() {
  const sponsors = useStore((s) => s.sponsors);
  const sp = sponsors.find((x) => x.id === ME_SPONSOR.sponsorId)!;
  const company = useStore((s) => s.companies.find((c) => c.id === sp.companyId));
  const addApplication = useStore((s) => s.addApplication);
  const toast = useStore((s) => s.toast);
  const member = company && isMember(company);
  const tier = tierById(company?.tier);
  const team = PEOPLE.filter((p) => p.companyId === company?.id);
  const renewIn = company?.renews ? daysFromNow(company.renews) : 0;

  return (
    <div>
      <PageHeader
        eyebrow="Membership"
        title={member ? `${tier?.name} membership` : "Become a member"}
        description={
          member
            ? `${sp.name} is a ${sp.level} sponsor and a ${tier?.name} member. Both live on the same account — switch between them any time.`
            : `Add a membership to ${sp.name}’s account to get member pricing and named seats, alongside your sponsorship.`
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl border border-hair bg-white px-5 py-4">
        <span className="flex items-center gap-2 text-[13.5px] font-medium text-navy">
          <Handshake size={16} className="text-copper" /> {sp.level} sponsor
        </span>
        <span className="text-faint">+</span>
        <span className="flex items-center gap-2 text-[13.5px] font-medium text-navy">
          <IdCard size={16} className={member ? "text-navy" : "text-faint"} /> {member ? `${tier?.name} member` : "Member"}
        </span>
        <span className="ml-auto text-[12.5px] text-muted">One company · one login · both relationships</span>
      </div>

      {member && company && tier ? (
        <div className="grid gap-5 lg:grid-cols-3">
          <Card className="flex items-center gap-5 p-6">
            <ProgressRing value={renewIn / 365} size={92} stroke={7} color="#B5713E">
              <div className="font-display text-[22px] leading-none text-navy">{renewIn}</div>
              <div className="mt-0.5 text-[10.5px] text-faint">days left</div>
            </ProgressRing>
            <div>
              <div className="eyebrow mb-1">Renews</div>
              <div className="text-[15px] font-semibold text-navy">{fmtDate(company.renews!, "long")}</div>
              <div className="text-[12.5px] text-muted">{aed(tier.price)} + VAT a year</div>
            </div>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader title={`${tier.name} benefits`} sub="On top of your sponsorship benefits" />
            <ul className="grid gap-2.5 px-6 pb-6 sm:grid-cols-2">
              {tier.benefits.map((b) => (
                <li key={b} className="flex gap-2 text-[13.5px] text-navy">
                  <Check size={15} className="mt-0.5 shrink-0 text-ok" /> {b}
                </li>
              ))}
            </ul>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader title="Member seats" sub={`${team.length} of ${tier.seats} used — colleagues get member pricing and their own login`} action={<Badge>{tier.seats - team.length} free</Badge>} />
            <div className="divide-y divide-hair border-t border-hair">
              {team.map((p) => (
                <div key={p.id} className="flex items-center gap-3 px-6 py-3">
                  <Avatar name={p.name} size={32} />
                  <div className="flex-1">
                    <div className="text-[13.5px] font-semibold text-navy">{p.name}</div>
                    <div className="text-[12px] text-muted">{p.role}</div>
                  </div>
                  {p.name === ME_SPONSOR.name && <Badge tone="navy">You</Badge>}
                </div>
              ))}
            </div>
          </Card>
          <Card className="p-6">
            <Ticket size={20} className="text-copper" />
            <div className="mt-3 text-[15px] font-semibold text-navy">Book at member prices</div>
            <p className="mt-1 text-[13px] text-muted">Your team pays member rates at every Chamber event — including the ones you sponsor.</p>
            <Button variant="dark" href="/events" className="mt-4">
              See events <ArrowRight size={14} />
            </Button>
          </Card>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {TIERS.map((t) => (
            <Card key={t.id} className="p-6">
              <div className="text-[15px] font-semibold text-navy">{t.name}</div>
              <div className="font-display mt-2 text-[26px] text-navy">{aed(t.price)}</div>
              <div className="text-[12.5px] text-muted">{t.blurb}</div>
              <Button
                variant="dark"
                className="mt-5"
                onClick={() => {
                  addApplication({ company: sp.name, contact: ME_SPONSOR.name, email: ME_SPONSOR.email, tier: t.id, sector: sp.sector, emirate: "RAK Mainland", note: `Sponsor adding a ${t.name} membership from the partner portal` });
                  toast({ title: "Membership application sent", body: "The membership team will confirm and send the invoice." });
                }}
              >
                Add {t.name} membership
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

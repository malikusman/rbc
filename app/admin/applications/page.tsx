"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CalendarClock,
  Check,
  ChevronDown,
  GripVertical,
  Lock,
  MoreHorizontal,
  Pause,
  Pencil,
  Play,
  Plus,
  Settings2,
  ShieldCheck,
  StickyNote,
  Trash2,
} from "lucide-react";
import { Avatar, Badge, Button, CloseButton, Field, Input, Modal, PageHeader, Select, Textarea, statusTone } from "@/components/ui";
import { tierById, type AppEvent, type AppStage, type Application, type PipelineStage } from "@/lib/data";
import { useStore } from "@/lib/store";
import { aed, cn, fmtDate, relLabel } from "@/lib/utils";

const NEXT_MSG: Record<string, (a: Application) => string> = {
  "Intro call": () => "Calendly link sent for an intro call",
  KYC: () => "Screening started — results in a few minutes",
  Approved: (a) => `Invoice sent with a payment link (${aed(tierById(a.tier)!.price * 1.05)})`,
  Paid: () => "Payment received — member added to the CRM",
};

export default function Applications() {
  const apps = useStore((s) => s.applications);
  const stages = useStore((s) => s.pipelineStages);
  const move = useStore((s) => s.moveApplication);
  const setAppStatus = useStore((s) => s.setAppStatus);
  const updateStage = useStore((s) => s.updateStage);
  const toast = useStore((s) => s.toast);
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<AppStage | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [manage, setManage] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [menu, setMenu] = useState<AppStage | null>(null);
  const [deleting, setDeleting] = useState<PipelineStage | null>(null);

  const board = stages.filter((x) => x.status !== "Archived");
  const archivedApps = apps.filter((a) => a.status === "Archived");
  const nameOf = (id: AppStage) => stages.find((x) => x.id === id)?.name ?? id;
  const idxOf = (id: AppStage) => board.findIndex((x) => x.id === id);

  const go = (a: Application, dir: 1 | -1, reason?: string) => {
    const i = idxOf(a.stage);
    const target = board[i + dir];
    if (!target) return;
    if (target.status === "On hold") {
      toast({ title: `${target.name} is on hold`, body: "Resume the stage first, or move the application past it.", tone: "warn" });
      return;
    }
    move(a.id, target.id, reason);
    toast({ title: `${a.company} → ${target.name}`, body: dir === 1 ? NEXT_MSG[target.id]?.(a) : reason ? `Moved back: ${reason}` : "Moved back a stage" });
  };

  const current = openId ? apps.find((a) => a.id === openId) ?? null : null;

  return (
    <div>
      <PageHeader
        eyebrow="Applications"
        title="Joining pipeline"
        description="From ‘register interest’ to a paid, active member. Drag cards between stages, open one to add notes, and shape the stages to fit how your team works."
        actions={
          <>
            <Button variant="secondary" onClick={() => setShowArchived(true)}>
              <Archive size={15} /> Archived · {archivedApps.length}
            </Button>
            <Button variant="dark" onClick={() => setManage(true)}>
              <Settings2 size={15} /> Manage stages
            </Button>
          </>
        }
      />

      <div className="no-scrollbar -mx-5 overflow-x-auto px-5 pb-4 md:-mx-10 md:px-10">
        <div className="flex gap-3" style={{ minWidth: board.length * 236 }}>
          {board.map((stage) => {
            const list = apps.filter((a) => a.stage === stage.id && a.status !== "Archived");
            const held = stage.status === "On hold";
            return (
              <div
                key={stage.id}
                onDragOver={(e) => {
                  if (held) return;
                  e.preventDefault();
                  setOver(stage.id);
                }}
                onDragLeave={() => setOver((o) => (o === stage.id ? null : o))}
                onDrop={() => {
                  if (drag && !held) {
                    const a = apps.find((x) => x.id === drag);
                    if (a && a.stage !== stage.id) {
                      const back = idxOf(stage.id) < idxOf(a.stage);
                      move(drag, stage.id);
                      toast({ title: `${a.company} moved ${back ? "back " : ""}to ${stage.name}` });
                    }
                  }
                  setDrag(null);
                  setOver(null);
                }}
                className={cn(
                  "flex min-h-[540px] w-[236px] shrink-0 flex-col rounded-2xl border p-3 transition-colors",
                  held ? "border-dashed border-line bg-paper/60" : over === stage.id ? "border-navy/30 bg-white" : "border-hair bg-stone/40",
                )}
              >
                <div className="relative mb-3 px-1.5 pt-1">
                  <div className="flex items-center gap-1.5">
                    <span className={cn("truncate text-[13.5px] font-semibold", held ? "text-muted" : "text-navy")}>{stage.name}</span>
                    {stage.final && <Lock size={11} className="shrink-0 text-faint" aria-label="Final stage" />}
                    <span className="ml-auto rounded-full bg-white px-2 text-[12px] font-semibold text-navy tabular shadow-sm">{list.length}</span>
                    <button onClick={() => setMenu((m) => (m === stage.id ? null : stage.id))} className="rounded-md p-0.5 text-faint hover:bg-white hover:text-navy" aria-label={`Options for ${stage.name}`}>
                      <MoreHorizontal size={15} />
                    </button>
                  </div>
                  <div className="text-[11.5px] text-faint">{held ? "On hold — no new cards" : stage.hint}</div>
                  <AnimatePresence>
                    {menu === stage.id && (
                      <>
                        <div className="fixed inset-0 z-20" onClick={() => setMenu(null)} />
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="absolute top-7 right-0 z-30 w-48 overflow-hidden rounded-xl border border-hair bg-white p-1 text-[13px] shadow-[var(--shadow-lift)]"
                        >
                          <MenuItem icon={Pencil} label="Rename or edit" onClick={() => { setMenu(null); setManage(true); }} />
                          {!stage.final && (
                            <MenuItem
                              icon={held ? Play : Pause}
                              label={held ? "Resume stage" : "Put stage on hold"}
                              onClick={() => {
                                updateStage(stage.id, { status: held ? "Active" : "On hold" });
                                setMenu(null);
                                toast({ title: `${stage.name} ${held ? "resumed" : "put on hold"}`, tone: "info" });
                              }}
                            />
                          )}
                          {!stage.final && (
                            <MenuItem
                              icon={Archive}
                              label="Archive stage"
                              onClick={() => {
                                updateStage(stage.id, { status: "Archived" });
                                setMenu(null);
                                toast({ title: `${stage.name} archived`, body: "Restore it any time from Manage stages.", tone: "info" });
                              }}
                            />
                          )}
                          {!stage.final && <MenuItem icon={Trash2} label="Delete stage" danger onClick={() => { setMenu(null); setDeleting(stage); }} />}
                          {stage.final && <div className="px-2.5 py-2 text-[11.5px] text-faint">Final stage — creates the member. It can be renamed, not removed.</div>}
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
                <div className="flex-1 space-y-2.5">
                  <AnimatePresence>
                    {list.map((a) => {
                      const i = idxOf(a.stage);
                      const onHold = a.status === "On hold";
                      const notes = (a.history ?? []).filter((e) => e.kind === "note").length;
                      return (
                        <motion.div
                          key={a.id}
                          layout
                          layoutId={a.id}
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: drag === a.id ? 0.4 : 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        >
                          <div
                            draggable
                            onDragStart={() => setDrag(a.id)}
                            onDragEnd={() => setDrag(null)}
                            onClick={() => setOpenId(a.id)}
                            className={cn(
                              "group cursor-grab rounded-xl border bg-white p-3.5 shadow-[var(--shadow-card)] transition hover:border-line hover:shadow-[var(--shadow-lift)] active:cursor-grabbing",
                              onHold ? "border-dashed border-line opacity-70" : "border-hair",
                            )}
                          >
                            <div className="flex items-start gap-2">
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-[13.5px] font-semibold text-navy">{a.company}</div>
                                <div className="truncate text-[12px] text-muted">{a.contact}</div>
                              </div>
                              <GripVertical size={14} className="mt-0.5 shrink-0 text-line group-hover:text-faint" />
                            </div>
                            <div className="mt-2.5 flex flex-wrap gap-1">
                              {onHold && <Badge tone="warn">On hold</Badge>}
                              <Badge>{tierById(a.tier)?.name}</Badge>
                              {a.founding && <Badge tone="copper">Founding</Badge>}
                              {a.source === "Website" && <Badge tone="info">Website</Badge>}
                              {a.risk && <Badge tone={statusTone(a.risk)}>{a.risk} risk</Badge>}
                            </div>
                            <div className="mt-2.5 line-clamp-2 text-[12px] leading-snug text-muted">{lastNote(a) ?? a.note}</div>
                            <div className="mt-3 flex items-center justify-between border-t border-hair pt-2.5">
                              <span className="flex items-center gap-2 text-[11px] text-faint">
                                {relLabel(a.received)}
                                {notes > 0 && (
                                  <span className="flex items-center gap-0.5">
                                    <StickyNote size={11} /> {notes}
                                  </span>
                                )}
                              </span>
                              <span className="flex items-center gap-2 opacity-0 transition group-hover:opacity-100">
                                {i > 0 && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      go(a, -1);
                                    }}
                                    className="flex items-center text-[12px] font-semibold text-muted hover:text-navy"
                                    aria-label="Move back a stage"
                                  >
                                    <ArrowLeft size={12} /> Back
                                  </button>
                                )}
                                {i < board.length - 1 && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      go(a, 1);
                                    }}
                                    className="flex items-center gap-0.5 text-[12px] font-semibold text-navy hover:text-red"
                                  >
                                    Next <ArrowRight size={12} />
                                  </button>
                                )}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <AppSheet app={current} onClose={() => setOpenId(null)} board={board} nameOf={nameOf} go={go} />
      <ManageStages open={manage} onClose={() => setManage(false)} onDelete={(st) => setDeleting(st)} />
      <DeleteStage stage={deleting} onClose={() => setDeleting(null)} />

      <Modal open={showArchived} onClose={() => setShowArchived(false)} side>
        <div>
          <div className="flex items-center justify-between border-b border-hair px-6 py-4">
            <div className="text-[15px] font-semibold text-navy">Archived applications</div>
            <CloseButton onClick={() => setShowArchived(false)} />
          </div>
          <div className="divide-y divide-hair">
            {archivedApps.length === 0 && <div className="p-8 text-center text-[13.5px] text-muted">Nothing archived. Archive an application from its card to tidy the board — you can always restore it.</div>}
            {archivedApps.map((a) => (
              <div key={a.id} className="flex items-center gap-3 px-6 py-4">
                <Avatar name={a.company} size={34} className="!rounded-xl" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13.5px] font-semibold text-navy">{a.company}</div>
                  <div className="text-[12px] text-muted">Was in {nameOf(a.stage)}</div>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setAppStatus(a.id, "Active");
                    toast({ title: `${a.company} restored`, body: `Back in ${nameOf(a.stage)}` });
                  }}
                >
                  <ArchiveRestore size={14} /> Restore
                </Button>
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}

function lastNote(a: Application) {
  const n = [...(a.history ?? [])].reverse().find((e) => e.kind === "note");
  return n?.text;
}

function MenuItem({ icon: Icon, label, onClick, danger }: { icon: typeof Pencil; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button onClick={onClick} className={cn("flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-paper", danger ? "text-bad" : "text-navy")}>
      <Icon size={14} /> {label}
    </button>
  );
}

/* --------------------------- Application side sheet --------------------------- */

const EV_LABEL: Record<AppEvent["kind"], string> = {
  created: "Application received",
  moved: "Moved here",
  note: "Note",
  hold: "Put on hold",
  resumed: "Resumed",
  archived: "Archived",
  restored: "Restored",
};

function AppSheet({
  app,
  onClose,
  board,
  nameOf,
  go,
}: {
  app: Application | null;
  onClose: () => void;
  board: PipelineStage[];
  nameOf: (id: AppStage) => string;
  go: (a: Application, dir: 1 | -1, reason?: string) => void;
}) {
  const move = useStore((s) => s.moveApplication);
  const addNote = useStore((s) => s.addAppNote);
  const setAppStatus = useStore((s) => s.setAppStatus);
  const toast = useStore((s) => s.toast);
  const [openStage, setOpenStage] = useState<AppStage | null>(null);
  const [note, setNote] = useState("");
  const [backReason, setBackReason] = useState<string | null>(null);

  const byStage = useMemo(() => {
    const m: Record<string, AppEvent[]> = {};
    for (const e of app?.history ?? []) (m[e.stage] ??= []).push(e);
    return m;
  }, [app]);

  if (!app) return <Modal open={false} onClose={onClose} side>{null}</Modal>;
  const idx = board.findIndex((x) => x.id === app.stage);
  const expanded = openStage ?? app.stage;
  const onHold = app.status === "On hold";

  return (
    <Modal open={!!app} onClose={() => { onClose(); setOpenStage(null); setBackReason(null); }} side>
      <div>
        <div className="flex items-center justify-between border-b border-hair px-6 py-4">
          <div className="flex gap-1.5">
            <Badge tone="navy">{nameOf(app.stage)}</Badge>
            {onHold && <Badge tone="warn">On hold</Badge>}
          </div>
          <CloseButton onClick={() => { onClose(); setOpenStage(null); setBackReason(null); }} />
        </div>
        <div className="p-6">
          <div className="flex items-center gap-4">
            <Avatar name={app.company} size={52} className="!rounded-2xl" />
            <div>
              <h2 className="font-display text-[26px] leading-tight text-navy">{app.company}</h2>
              <div className="text-[13px] text-muted">
                {app.contact} · {tierById(app.tier)?.name} · {aed(tierById(app.tier)!.price)} / year
              </div>
            </div>
          </div>

          {/* Move */}
          <div className="mt-6 grid grid-cols-2 gap-2">
            <Button variant="secondary" disabled={idx <= 0} onClick={() => setBackReason((r) => (r === null ? "" : null))}>
              <ArrowLeft size={15} /> Move back
            </Button>
            <Button variant="dark" disabled={idx >= board.length - 1} onClick={() => go(app, 1)}>
              {idx < board.length - 1 ? <>Move to {board[idx + 1].name} <ArrowRight size={15} /></> : <><Check size={15} /> Final stage</>}
            </Button>
          </div>
          <AnimatePresence>
            {backReason !== null && idx > 0 && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="mt-3 rounded-xl border border-hair bg-paper/60 p-3">
                  <label className="text-[12px] font-medium text-navy" htmlFor="back-reason">
                    Back to {board[idx - 1].name} — why? (saved in the history)
                  </label>
                  <div className="mt-2 flex gap-2">
                    <Input id="back-reason" value={backReason} onChange={(e) => setBackReason(e.target.value)} placeholder="e.g. Licence copy was expired" />
                    <Button
                      variant="dark"
                      onClick={() => {
                        go(app, -1, backReason || undefined);
                        setBackReason(null);
                      }}
                    >
                      Move back
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setAppStatus(app.id, onHold ? "Active" : "On hold");
                toast({ title: `${app.company} ${onHold ? "resumed" : "put on hold"}`, tone: "info" });
              }}
            >
              {onHold ? <Play size={15} /> : <Pause size={15} />} {onHold ? "Resume" : "Put on hold"}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setAppStatus(app.id, "Archived");
                toast({ title: `${app.company} archived`, body: "Find it under Archived to restore.", tone: "info" });
                onClose();
              }}
            >
              <Archive size={15} /> Archive
            </Button>
          </div>

          {/* Stages with drill-in */}
          <div className="eyebrow mt-8 mb-3">Stages · click to open notes</div>
          <ol className="space-y-1.5">
            {board.map((st, i) => {
              const events = byStage[st.id] ?? [];
              const done = i <= idx;
              const isOpen = expanded === st.id;
              const entered = [...events].reverse().find((e) => e.kind === "moved" || e.kind === "created");
              return (
                <li key={st.id} className={cn("rounded-xl border transition", isOpen ? "border-hair bg-white shadow-[var(--shadow-card)]" : "border-transparent")}>
                  <button onClick={() => setOpenStage(isOpen ? "__none" : st.id)} className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13.5px]", i === idx ? "font-semibold text-navy" : done ? "text-navy" : "text-faint", !isOpen && "hover:bg-paper")}>
                    <span className={cn("inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold", done ? "bg-navy text-white" : "border border-line")}>{i < idx ? <Check size={13} /> : i + 1}</span>
                    <span className="flex-1 truncate">{st.name}</span>
                    {st.status === "On hold" && <Badge tone="warn">On hold</Badge>}
                    {events.filter((e) => e.kind === "note").length > 0 && (
                      <span className="flex items-center gap-0.5 text-[11.5px] font-normal text-faint">
                        <StickyNote size={11} /> {events.filter((e) => e.kind === "note").length}
                      </span>
                    )}
                    <span className="w-[84px] text-right text-[11.5px] font-normal whitespace-nowrap text-faint">{entered ? fmtDate(entered.at) : ""}</span>
                    <ChevronDown size={14} className={cn("shrink-0 text-faint transition", isOpen && "rotate-180")} />
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                        <div className="px-3 pb-3">
                          {events.length === 0 && <div className="pb-2 pl-9 text-[12.5px] text-faint">Nothing here yet.</div>}
                          <ul className="space-y-2 pl-9">
                            {events.map((e) => (
                              <li key={e.id} className="text-[12.5px]">
                                <div className="flex items-baseline justify-between gap-2">
                                  <span className={cn("font-medium", e.kind === "note" ? "text-navy" : "text-muted")}>
                                    {e.kind === "moved" && e.from ? `Moved here from ${nameOf(e.from)}` : EV_LABEL[e.kind]}
                                  </span>
                                  <span className="shrink-0 text-[11px] text-faint">{fmtDate(e.at)}</span>
                                </div>
                                {e.text && <div className={cn("mt-0.5 leading-snug", e.kind === "note" ? "rounded-lg bg-paper px-2.5 py-1.5 text-navy-2" : "text-muted")}>{e.text}</div>}
                                <div className="text-[11px] text-faint">{e.by}</div>
                              </li>
                            ))}
                          </ul>
                          <div className="mt-3 pl-9">
                            <Textarea value={note} onChange={(ev) => setNote(ev.target.value)} placeholder={`Add a note to ${st.name}…`} className="min-h-[60px] text-[13px]" aria-label={`Note for ${st.name}`} />
                            <div className="mt-2 flex items-center justify-between">
                              {st.id !== app.stage && st.status !== "On hold" ? (
                                <button
                                  onClick={() => {
                                    move(app.id, st.id);
                                    toast({ title: `${app.company} moved to ${st.name}` });
                                  }}
                                  className="text-[12px] font-semibold text-navy hover:text-red"
                                >
                                  Move application here
                                </button>
                              ) : (
                                <span />
                              )}
                              <Button
                                size="sm"
                                variant="dark"
                                disabled={!note.trim()}
                                onClick={() => {
                                  addNote(app.id, st.id, note.trim());
                                  setNote("");
                                  toast({ title: "Note added", body: `${st.name} · ${app.company}` });
                                }}
                              >
                                <Plus size={13} /> Add note
                              </Button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => toast({ title: "Calendly link sent", body: `to ${app.contact}`, tone: "info" })}>
              <CalendarClock size={15} /> Intro call
            </Button>
            <Button variant="secondary" href="/admin/compliance">
              <ShieldCheck size={15} /> KYC case
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* ------------------------------- Manage stages ------------------------------- */

function ManageStages({ open, onClose, onDelete }: { open: boolean; onClose: () => void; onDelete: (st: PipelineStage) => void }) {
  const stages = useStore((s) => s.pipelineStages);
  const apps = useStore((s) => s.applications);
  const update = useStore((s) => s.updateStage);
  const moveStage = useStore((s) => s.moveStage);
  const addStage = useStore((s) => s.addStage);
  const toast = useStore((s) => s.toast);
  const [name, setName] = useState("");
  const [hint, setHint] = useState("");

  return (
    <Modal open={open} onClose={onClose} className="max-w-3xl max-h-[92vh] !overflow-y-auto">
      <div className="p-7">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-display text-[26px] text-navy">Manage stages</h3>
            <p className="mt-1 text-[13.5px] text-muted">Rename, reorder, put on hold, archive or delete stages. Changes apply to the board straight away.</p>
          </div>
          <CloseButton onClick={onClose} />
        </div>
        <div className="mt-6 space-y-2">
          {stages.map((st, i) => {
            const count = apps.filter((a) => a.stage === st.id && a.status !== "Archived").length;
            return (
              <div key={st.id} className={cn("flex flex-wrap items-center gap-2 rounded-xl border p-2.5", st.status === "Archived" ? "border-dashed border-line bg-paper/60" : "border-hair")}>
                <div className="flex flex-col">
                  <button disabled={st.final || i === 0} onClick={() => moveStage(st.id, -1)} className="rounded p-0.5 text-faint hover:text-navy disabled:opacity-30" aria-label={`Move ${st.name} up`}>
                    <ArrowUp size={13} />
                  </button>
                  <button disabled={st.final || stages[i + 1]?.final || i === stages.length - 1} onClick={() => moveStage(st.id, 1)} className="rounded p-0.5 text-faint hover:text-navy disabled:opacity-30" aria-label={`Move ${st.name} down`}>
                    <ArrowDown size={13} />
                  </button>
                </div>
                <div className="grid min-w-0 flex-1 gap-1.5 sm:grid-cols-[1fr_1.4fr]">
                  <Input value={st.name} onChange={(e) => update(st.id, { name: e.target.value })} aria-label="Stage name" className="!h-9 text-[13.5px] font-medium" />
                  <Input value={st.hint} onChange={(e) => update(st.id, { hint: e.target.value })} aria-label="Stage description" className="!h-9 text-[12.5px]" />
                </div>
                <span className="w-8 text-center text-[12px] text-muted tabular" title="Applications in this stage">
                  {count}
                </span>
                {st.final ? (
                  <span className="flex w-[148px] items-center gap-1 text-[11.5px] text-faint">
                    <Lock size={12} /> Final · creates member
                  </span>
                ) : (
                  <>
                    <Select value={st.status} onChange={(e) => update(st.id, { status: e.target.value as PipelineStage["status"] })} aria-label={`Status of ${st.name}`} className="!h-9 !w-[112px] text-[12.5px]">
                      <option>Active</option>
                      <option>On hold</option>
                      <option>Archived</option>
                    </Select>
                    <button onClick={() => onDelete(st)} className="rounded-lg p-2 text-faint hover:bg-bad-soft hover:text-bad" aria-label={`Delete ${st.name}`}>
                      <Trash2 size={15} />
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-5 rounded-xl border border-dashed border-line p-3.5">
          <div className="mb-2 text-[12.5px] font-semibold text-navy">Add a stage</div>
          <div className="grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Board approval" aria-label="New stage name" />
            <Input value={hint} onChange={(e) => setHint(e.target.value)} placeholder="Short description" aria-label="New stage description" />
            <Button
              variant="dark"
              disabled={!name.trim()}
              onClick={() => {
                addStage(name.trim(), hint.trim() || "Custom stage");
                toast({ title: `Stage “${name.trim()}” added`, body: "Placed before the final stage — reorder it with the arrows." });
                setName("");
                setHint("");
              }}
            >
              <Plus size={15} /> Add
            </Button>
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <Button variant="dark" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function DeleteStage({ stage, onClose }: { stage: PipelineStage | null; onClose: () => void }) {
  const stages = useStore((s) => s.pipelineStages);
  const apps = useStore((s) => s.applications);
  const del = useStore((s) => s.deleteStage);
  const toast = useStore((s) => s.toast);
  const others = stages.filter((x) => x.id !== stage?.id && x.status !== "Archived");
  const [to, setTo] = useState<string>("");
  const count = stage ? apps.filter((a) => a.stage === stage.id).length : 0;
  const pos = stage ? stages.findIndex((x) => x.id === stage.id) : -1;
  const prev = [...stages.slice(0, Math.max(0, pos))].reverse().find((x) => x.status !== "Archived");
  const target = to || prev?.id || others[0]?.id || "";
  return (
    <Modal open={!!stage} onClose={onClose}>
      {stage && (
        <div className="p-7">
          <div className="flex items-start justify-between">
            <h3 className="font-display text-[24px] text-navy">Delete “{stage.name}”?</h3>
            <CloseButton onClick={onClose} />
          </div>
          <p className="mt-2 text-[13.5px] text-muted">
            {count > 0 ? `${count} application${count > 1 ? "s are" : " is"} in this stage. Choose where to move ${count > 1 ? "them" : "it"} first — nothing is lost, and the move is recorded in each history.` : "No applications are in this stage."}
          </p>
          {count > 0 && (
            <Field label="Move applications to" className="mt-4">
              <Select value={target} onChange={(e) => setTo(e.target.value)}>
                {others.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <p className="mt-3 text-[12.5px] text-faint">Prefer to keep it? Archive the stage instead — you can restore it later.</p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="quiet" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="dark"
              onClick={() => {
                del(stage.id, target);
                toast({ title: `Stage “${stage.name}” deleted`, body: count ? `${count} moved to ${stages.find((x) => x.id === target)?.name}` : undefined });
                setTo("");
                onClose();
              }}
            >
              <Trash2 size={15} /> Delete stage
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

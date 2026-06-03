"use client";

import { useCallback, useMemo, useState } from "react";
import { MONO } from "@/components/site/theme";
import type { Resume } from "@/features/resumes/lib/types";
import { ResumePreview } from "./ResumePreview";

type SaveState = "saved" | "saving" | "dirty";

export function ResumeEditor({ initial }: { initial: Resume }) {
  const [resume, setResume] = useState<Resume>(initial);
  const [saveState] = useState<SaveState>("saved");

  const update = useCallback((patch: Partial<Resume>) => {
    setResume((r) => ({ ...r, ...patch }));
  }, []);

  const updateBasics = useCallback((patch: Partial<Resume["basics"]>) => {
    setResume((r) => ({ ...r, basics: { ...r.basics, ...patch } }));
  }, []);

  return (
    <div className="flex h-screen flex-col bg-bg">
      <EditorTopBar resume={resume} saveState={saveState} onTitleChange={(t) => update({ title: t })} />

      <div className="grid flex-1 overflow-hidden md:grid-cols-2">
        {/* Editor pane */}
        <div className="flex flex-col overflow-hidden border-r border-border bg-surface">
          <SectionTabs />
          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto max-w-2xl px-8 py-10">
              <BasicsBlock basics={resume.basics} onChange={updateBasics} />

              <SectionBlock label="Summary">
                <Editable
                  value={resume.summary}
                  onChange={(v) => update({ summary: v })}
                  placeholder="A short paragraph that frames your career story…"
                  className="text-[16px] leading-relaxed text-fg"
                />
              </SectionBlock>

              <SectionBlock
                label="Experience"
                action={
                  <AddButton
                    onClick={() =>
                      update({
                        work: [
                          ...resume.work,
                          {
                            id: `w${Date.now()}`,
                            company: "",
                            role: "",
                            period: "",
                            bullets: [""],
                          },
                        ],
                      })
                    }
                  />
                }
              >
                <div className="space-y-6">
                  {resume.work.map((w, i) => (
                    <div key={w.id} className="group">
                      <div className="grid gap-1">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <Editable
                            value={w.company}
                            onChange={(v) => {
                              const next = [...resume.work];
                              next[i] = { ...w, company: v };
                              update({ work: next });
                            }}
                            placeholder="Company"
                            className="text-[16px] font-semibold"
                          />
                          <span className="text-muted">·</span>
                          <Editable
                            value={w.role}
                            onChange={(v) => {
                              const next = [...resume.work];
                              next[i] = { ...w, role: v };
                              update({ work: next });
                            }}
                            placeholder="Role"
                            className="text-[16px] text-muted"
                          />
                        </div>
                        <Editable
                          value={w.period}
                          onChange={(v) => {
                            const next = [...resume.work];
                            next[i] = { ...w, period: v };
                            update({ work: next });
                          }}
                          placeholder="2022 — Now"
                          className={`${MONO} text-[11px] text-subtle`}
                        />
                      </div>

                      <ul className="mt-3 space-y-1.5">
                        {w.bullets.map((b, bi) => (
                          <li key={bi} className="flex gap-2">
                            <span className="mt-2 size-1 shrink-0 rounded-full bg-zinc-900/40" />
                            <Editable
                              value={b}
                              onChange={(v) => {
                                const next = [...resume.work];
                                next[i] = {
                                  ...w,
                                  bullets: w.bullets.map((bb, bbi) => (bbi === bi ? v : bb)),
                                };
                                update({ work: next });
                              }}
                              placeholder="Quantified accomplishment, role-specific, true."
                              className="flex-1 text-[15px] leading-relaxed text-fg"
                            />
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...resume.work];
                          next[i] = { ...w, bullets: [...w.bullets, ""] };
                          update({ work: next });
                        }}
                        className={`${MONO} mt-2 ml-3 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-subtle transition-colors duration-150 hover:bg-primary-soft hover:text-primary cursor-pointer`}
                      >
                        + bullet
                      </button>
                    </div>
                  ))}
                </div>
              </SectionBlock>

              <SectionBlock
                label="Education"
                action={
                  <AddButton
                    onClick={() =>
                      update({
                        education: [
                          ...resume.education,
                          { id: `e${Date.now()}`, school: "", degree: "", period: "", detail: "" },
                        ],
                      })
                    }
                  />
                }
              >
                <div className="space-y-4">
                  {resume.education.map((e, i) => (
                    <div key={e.id}>
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <Editable
                          value={e.school}
                          onChange={(v) => {
                            const next = [...resume.education];
                            next[i] = { ...e, school: v };
                            update({ education: next });
                          }}
                          placeholder="School"
                          className="text-[16px] font-semibold"
                        />
                        <span className="text-muted">·</span>
                        <Editable
                          value={e.degree}
                          onChange={(v) => {
                            const next = [...resume.education];
                            next[i] = { ...e, degree: v };
                            update({ education: next });
                          }}
                          placeholder="Degree"
                          className="text-[16px] text-muted"
                        />
                      </div>
                      <div className="mt-1 flex flex-wrap gap-x-3">
                        <Editable
                          value={e.period}
                          onChange={(v) => {
                            const next = [...resume.education];
                            next[i] = { ...e, period: v };
                            update({ education: next });
                          }}
                          placeholder="2014 — 2018"
                          className={`${MONO} text-[11px] text-subtle`}
                        />
                        <Editable
                          value={e.detail}
                          onChange={(v) => {
                            const next = [...resume.education];
                            next[i] = { ...e, detail: v };
                            update({ education: next });
                          }}
                          placeholder="Honours · GPA"
                          className="text-[13px] text-muted"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </SectionBlock>

              <SectionBlock label="Skills">
                <SkillsEditor
                  skills={resume.skills}
                  onChange={(skills) => update({ skills })}
                />
              </SectionBlock>

              <SectionBlock
                label="Projects"
                action={
                  <AddButton
                    onClick={() =>
                      update({
                        projects: [
                          ...resume.projects,
                          { id: `p${Date.now()}`, name: "", description: "", link: "" },
                        ],
                      })
                    }
                  />
                }
              >
                <div className="space-y-4">
                  {resume.projects.map((p, i) => (
                    <div key={p.id}>
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <Editable
                          value={p.name}
                          onChange={(v) => {
                            const next = [...resume.projects];
                            next[i] = { ...p, name: v };
                            update({ projects: next });
                          }}
                          placeholder="Project name"
                          className="text-[16px] font-semibold"
                        />
                        <span className="text-muted">—</span>
                        <Editable
                          value={p.link}
                          onChange={(v) => {
                            const next = [...resume.projects];
                            next[i] = { ...p, link: v };
                            update({ projects: next });
                          }}
                          placeholder="github.com/you/project"
                          className={`${MONO} text-[12px] text-primary`}
                        />
                      </div>
                      <Editable
                        value={p.description}
                        onChange={(v) => {
                          const next = [...resume.projects];
                          next[i] = { ...p, description: v };
                          update({ projects: next });
                        }}
                        placeholder="What it is. Why it mattered."
                        className="mt-1 text-[15px] text-fg"
                      />
                    </div>
                  ))}
                </div>
              </SectionBlock>
            </div>
          </div>
        </div>

        {/* Preview pane */}
        <ResumePreview resume={resume} />
      </div>
    </div>
  );
}

function EditorTopBar({
  resume,
  saveState,
  onTitleChange,
}: {
  resume: Resume;
  saveState: SaveState;
  onTitleChange: (v: string) => void;
}) {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-border bg-bg px-4 py-2.5">
      <div className="flex min-w-0 items-center gap-2">
        <a
          href="/resumes"
          className="grid size-8 place-items-center rounded-md border border-border bg-surface text-muted transition-colors duration-150 hover:border-border-strong hover:text-fg cursor-pointer"
          aria-label="Back to resumes"
        >
          <IconBack className="size-4" />
        </a>
        <Editable
          value={resume.title}
          onChange={onTitleChange}
          placeholder="Untitled resume"
          className="min-w-0 truncate rounded-md px-2 py-1 text-sm font-semibold text-fg"
        />
        <SaveIndicator state={saveState} />
      </div>

      <div className="flex items-center gap-1.5">
        <span className="hidden items-center gap-1 rounded-md bg-success-soft px-2 py-0.5 text-[12px] font-medium text-success md:inline-flex">
          ATS · 98%
        </span>
        <button
          type="button"
          className="hidden items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-sm font-medium text-fg transition-colors duration-150 hover:border-border-strong sm:inline-flex cursor-pointer"
        >
          <IconWand className="size-3.5 text-primary" />
          Tailor with AI
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-zinc-800 cursor-pointer"
        >
          <IconDownload className="size-3.5" />
          Download
        </button>
      </div>
    </header>
  );
}

function SaveIndicator({ state }: { state: SaveState }) {
  const map = {
    saved: { label: "Saved", color: "bg-success", text: "text-success" },
    saving: { label: "Saving…", color: "bg-warn", text: "text-warn" },
    dirty: { label: "Unsaved", color: "bg-warn", text: "text-warn" },
  } as const;
  const cfg = map[state];
  return (
    <span className={`hidden items-center gap-1.5 sm:inline-flex ${cfg.text} text-[12px] font-medium`}>
      <span className={`size-1.5 rounded-full ${cfg.color}`} />
      {cfg.label}
    </span>
  );
}

function SectionTabs() {
  const tabs = ["Editor", "Tailor", "Versions"];
  return (
    <div className="flex items-center gap-0.5 border-b border-border bg-surface px-3">
      {tabs.map((t, i) => (
        <button
          key={t}
          type="button"
          className={`relative px-3 py-2.5 text-[14px] transition-colors duration-150 cursor-pointer ${
            i === 0 ? "font-medium text-fg" : "text-muted hover:text-fg"
          }`}
        >
          {t}
          {i === 0 && (
            <span className="absolute inset-x-3 -bottom-px h-px bg-zinc-900" />
          )}
        </button>
      ))}
    </div>
  );
}

function SectionBlock({
  label,
  children,
  action,
}: {
  label: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="mt-10 first:mt-0">
      <div className="mb-3 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 text-[12px] font-medium text-subtle">
          <span className="h-px w-4 bg-border-strong" />
          {label}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function BasicsBlock({
  basics,
  onChange,
}: {
  basics: Resume["basics"];
  onChange: (patch: Partial<Resume["basics"]>) => void;
}) {
  return (
    <section>
      <Editable
        value={basics.name}
        onChange={(v) => onChange({ name: v })}
        placeholder="Your name"
        className="font-display text-4xl leading-tight"
      />
      <Editable
        value={basics.headline}
        onChange={(v) => onChange({ headline: v })}
        placeholder="Senior Frontend Engineer · Payments"
        className="mt-1 text-[16px] text-muted"
      />
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
        <Editable
          value={basics.location}
          onChange={(v) => onChange({ location: v })}
          placeholder="City, Country"
        />
        <Editable
          value={basics.email}
          onChange={(v) => onChange({ email: v })}
          placeholder="email@domain.com"
        />
        <Editable
          value={basics.phone}
          onChange={(v) => onChange({ phone: v })}
          placeholder="+1 555 555 0142"
        />
        {basics.links.map((l, i) => (
          <Editable
            key={i}
            value={l.label}
            onChange={(v) => {
              const next = [...basics.links];
              next[i] = { ...l, label: v };
              onChange({ links: next });
            }}
            placeholder="link.com/handle"
            className="text-primary"
          />
        ))}
      </div>
      <div className="mt-6 h-px bg-border" />
    </section>
  );
}

function SkillsEditor({
  skills,
  onChange,
}: {
  skills: string[];
  onChange: (skills: string[]) => void;
}) {
  const [draft, setDraft] = useState("");
  const commit = () => {
    const v = draft.trim();
    if (!v) return;
    onChange([...skills, v]);
    setDraft("");
  };
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {skills.map((s, i) => (
        <span
          key={`${s}-${i}`}
          className="group inline-flex items-center gap-1 rounded-md bg-primary-soft px-2 py-0.5 text-[13px] font-medium text-primary"
        >
          {s}
          <button
            type="button"
            onClick={() => onChange(skills.filter((_, j) => j !== i))}
            className="opacity-50 transition-opacity duration-150 hover:opacity-100 cursor-pointer"
            aria-label={`Remove ${s}`}
          >
            ×
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            commit();
          }
        }}
        onBlur={commit}
        placeholder="Add a skill…"
        className="min-w-[100px] flex-1 bg-transparent px-1 py-0.5 text-[13px] outline-none placeholder:text-subtle"
      />
    </div>
  );
}

function AddButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${MONO} inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] text-muted transition-colors duration-150 hover:border-primary hover:text-primary cursor-pointer`}
    >
      + add
    </button>
  );
}

function Editable({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  // Single contenteditable span with paste sanitisation (plain text only).
  const onPaste = useCallback((e: React.ClipboardEvent<HTMLSpanElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text/plain");
    document.execCommand("insertText", false, text);
  }, []);

  // We only push value -> DOM on first render via dangerouslySetInnerHTML to avoid
  // caret reset on every keystroke. After mount, React lets the DOM be the source of truth
  // and we read it back via onInput.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const initial = useMemo(() => value, []); // intentional — first paint only; DOM owns subsequent updates

  return (
    <span
      role="textbox"
      contentEditable
      suppressContentEditableWarning
      onInput={(e) => onChange((e.currentTarget as HTMLSpanElement).innerText)}
      onPaste={onPaste}
      data-placeholder={placeholder}
      className={`editable inline-block min-w-[1ch] outline-none ${className ?? ""}`}
      dangerouslySetInnerHTML={{ __html: escapeHtml(initial) }}
    />
  );
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function IconBack({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  );
}
function IconDownload({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M12 4v12M6 12l6 6 6-6M4 20h16" />
    </svg>
  );
}
function IconWand({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M15 4V2M15 16v-2M8 9h2M20 9h2M17 11l-9 9-3-3 9-9zM17.5 6.5 19 5l-1.5-1.5" />
    </svg>
  );
}

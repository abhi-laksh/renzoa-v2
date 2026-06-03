"use client";

import type { ResumeJson } from "../../../../../api/src/features/resume/schema";

interface Props {
  resume: ResumeJson;
}

function formatRange(start?: string, end?: string): string | null {
  if (!start && !end) return null;
  const s = start ?? "";
  const e = end ?? "Present";
  return `${s} — ${e}`;
}

/**
 * Read-only preview of the canonical resume JSON produced by the
 * LinkedIn sync pipeline. Renders semantic <section>/<article> markup so
 * it remains accessible without additional ARIA scaffolding.
 */
export function ParsedResumePreview({ resume }: Props) {
  const { basics, work, education, skills } = resume;

  return (
    <article
      className="rounded-xl border border-border bg-surface p-6"
      aria-label="Parsed resume preview"
    >
      <header className="border-b border-border pb-4">
        <h2 className="text-xl font-semibold text-fg">{basics.name}</h2>
        {basics.headline && (
          <p className="mt-1 text-sm text-muted">{basics.headline}</p>
        )}
        <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1 text-sm text-muted sm:grid-cols-2">
          {basics.email && (
            <div className="flex gap-2">
              <dt className="font-medium text-fg">Email</dt>
              <dd>{basics.email}</dd>
            </div>
          )}
          {basics.phone && (
            <div className="flex gap-2">
              <dt className="font-medium text-fg">Phone</dt>
              <dd>{basics.phone}</dd>
            </div>
          )}
          {basics.location && (
            <div className="flex gap-2">
              <dt className="font-medium text-fg">Location</dt>
              <dd>{basics.location}</dd>
            </div>
          )}
        </dl>
        {basics.links.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2 text-sm">
            {basics.links.map((link) => (
              <li key={`${link.label}-${link.url}`}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-full border border-border px-3 py-1 text-primary transition-opacity duration-150 hover:opacity-80"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </header>

      {basics.summary && (
        <section className="mt-6" aria-labelledby="resume-summary">
          <h3 id="resume-summary" className="text-sm font-semibold uppercase tracking-wide text-muted">
            Summary
          </h3>
          <p className="mt-2 whitespace-pre-line text-sm text-fg">
            {basics.summary}
          </p>
        </section>
      )}

      {work.length > 0 && (
        <section className="mt-6" aria-labelledby="resume-experience">
          <h3 id="resume-experience" className="text-sm font-semibold uppercase tracking-wide text-muted">
            Experience
          </h3>
          <ul className="mt-3 space-y-4">
            {work.map((entry, i) => {
              const range = formatRange(entry.startDate, entry.endDate);
              return (
                <li key={`${entry.company}-${entry.title}-${i}`}>
                  <article>
                    <h4 className="text-base font-semibold text-fg">
                      {entry.title}
                    </h4>
                    <p className="text-sm text-fg">
                      {entry.company}
                      {entry.location ? ` — ${entry.location}` : ""}
                    </p>
                    {range && (
                      <p className="text-xs text-muted">{range}</p>
                    )}
                    {entry.description && (
                      <p className="mt-2 whitespace-pre-line text-sm text-fg">
                        {entry.description}
                      </p>
                    )}
                  </article>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {education.length > 0 && (
        <section className="mt-6" aria-labelledby="resume-education">
          <h3 id="resume-education" className="text-sm font-semibold uppercase tracking-wide text-muted">
            Education
          </h3>
          <ul className="mt-3 space-y-4">
            {education.map((entry, i) => {
              const range = formatRange(entry.startDate, entry.endDate);
              const studyLine = [entry.studyType, entry.area]
                .filter(Boolean)
                .join(", ");
              return (
                <li key={`${entry.institution}-${i}`}>
                  <article>
                    <h4 className="text-base font-semibold text-fg">
                      {entry.institution}
                    </h4>
                    {studyLine && (
                      <p className="text-sm text-fg">{studyLine}</p>
                    )}
                    {range && (
                      <p className="text-xs text-muted">{range}</p>
                    )}
                    {entry.score && (
                      <p className="text-xs text-muted">Score: {entry.score}</p>
                    )}
                  </article>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {skills.length > 0 && (
        <section className="mt-6" aria-labelledby="resume-skills">
          <h3 id="resume-skills" className="text-sm font-semibold uppercase tracking-wide text-muted">
            Skills
          </h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {skills.map((skill) => (
              <li
                key={skill}
                className="inline-flex items-center rounded-full border border-border bg-bg px-3 py-1 text-xs font-medium text-fg"
              >
                {skill}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

interface PolicySection {
  heading: string;
  body: string[];
}

interface PolicyPageShellProps {
  eyebrow: string;
  title: string;
  lastUpdated: string;
  sections: PolicySection[];
}

export function PolicyPageShell({
  eyebrow,
  title,
  lastUpdated,
  sections,
}: PolicyPageShellProps) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent-hover">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
          {title}
        </h1>
        <p className="mt-2 text-xs text-muted">Last updated: {lastUpdated}</p>
      </header>

      <div
        role="note"
        className="mt-6 rounded-2xl border border-accent/50 bg-surface px-5 py-4 text-xs leading-relaxed text-foreground"
      >
        <strong className="uppercase tracking-[0.14em] text-accent-hover">
          Placeholder Draft — For Owner Review:
        </strong>{" "}
        This policy uses starter placeholder copy tailored for Zinnorraa. Please
        review and customize all timelines, fees, email addresses, and legal
        clauses before publishing.
      </div>

      <div className="mt-8 space-y-8">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-serif text-2xl font-medium text-foreground">
              {section.heading}
            </h2>
            <div className="mt-2.5 space-y-3 text-sm leading-relaxed text-muted sm:text-base">
              {section.body.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}

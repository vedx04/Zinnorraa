interface PolicyPageShellProps {
  eyebrow: string;
  title: string;
  sections: Array<{ heading: string; body: string[] }>;
}

export function PolicyPageShell({
  eyebrow,
  title,
  sections,
}: PolicyPageShellProps) {
  return (
    <article className="container-page max-w-3xl py-10 sm:py-16">
      <header className="border-b border-border pb-6">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="page-title mt-2">{title}</h1>
      </header>

      <div className="mt-8 space-y-8">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-serif text-2xl font-medium">
              {section.heading}
            </h2>
            <div className="mt-2.5 space-y-3 text-sm leading-relaxed text-muted sm:text-base">
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}

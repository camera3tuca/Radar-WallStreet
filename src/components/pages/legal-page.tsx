export function LegalPage({ title, paragraphs }: { title: string; paragraphs: string[] }) {
  return (
    <article className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {paragraphs.map((paragraph) => (
        <p key={paragraph} className="text-sm leading-relaxed text-muted">
          {paragraph}
        </p>
      ))}
    </article>
  );
}

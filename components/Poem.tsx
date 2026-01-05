type PoemProps = {
  title: string;
  date: string;
  mood?: string;
  children: React.ReactNode;
};

export function Poem({ title, date, mood, children }: PoemProps) {
  return (
    <article className="poem">
      <header className="poem-header">
        <h1>{title}</h1>
        <p className="poem-meta">
          {mood && <span>{mood}</span>}
          {mood && " • "}
          <time dateTime={date}>{date}</time>
        </p>
      </header>
      <section className="poem-body">{children}</section>
    </article>
  );
}

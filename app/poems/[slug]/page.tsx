import { notFound } from "next/navigation";
import Link from "next/link";
import { getAllPoemSlugs, getPoemBySlug } from "@/lib/poems";
import { Poem } from "@/components/Poem";
import { AutoScroll } from "@/components/AutoScroll";

type Props = {
  params: { slug: string };
};

export function generateStaticParams() {
  const slugs = getAllPoemSlugs();
  return slugs.map((slug) => ({ slug }));
}

export default function PoemPage({ params }: Props) {
  const poem = getPoemBySlug(params.slug);

  if (!poem) {
    notFound();
    return null; // TypeScript: notFound() throws, but TS doesn't know
  }

  const { frontmatter, content } = poem;

  return (
    <>
      <nav className="back-nav">
        <Link href="/poems">← Back to Poems</Link>
      </nav>
      <Poem
        title={frontmatter.title}
        date={frontmatter.date}
        mood={frontmatter.mood}
      >
        <div
          className="poem-content"
          dangerouslySetInnerHTML={{
            __html: content
              .split("\n")
              .map((line: string) =>
                line.trim() === "" ? "<br />" : `<p>${line}</p>`
              )
              .join(""),
          }}
        />
      </Poem>
      <AutoScroll />
    </>
  );
}

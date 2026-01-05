import { getAllPoems } from "@/lib/poems";
import Link from "next/link";

export default function PoemsIndex() {
  const poems = getAllPoems();

  return (
    <section>
      <h1>Poems</h1>
      <ul className="poems-list">
        {poems.map((poem) => (
          <li key={poem.slug}>
            <Link href={`/poems/${poem.slug}`}>
              <span className="poem-title">{poem.frontmatter.title}</span>
              <span className="poem-meta">{poem.frontmatter.date}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

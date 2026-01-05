import fs from "fs";
import path from "path";
import matter from "gray-matter";

const POEMS_DIR = path.join(process.cwd(), "content", "poems");

export type PoemFrontmatter = {
  title: string;
  date: string;
  mood: string;
  tags?: string[];
  collection?: string;
  excerpt?: string;
  audio?: boolean;
};

export type PoemData = {
  slug: string;
  frontmatter: PoemFrontmatter;
  content: string;
};

const REQUIRED_FIELDS: (keyof PoemFrontmatter)[] = ["title", "date", "mood"];

function validateFrontmatter(
  frontmatter: Record<string, unknown>,
  filename: string
): PoemFrontmatter {
  for (const field of REQUIRED_FIELDS) {
    if (!frontmatter[field]) {
      throw new Error(
        `Missing required frontmatter field "${field}" in ${filename}`
      );
    }
  }

  return {
    title: String(frontmatter.title),
    date: String(frontmatter.date),
    mood: String(frontmatter.mood),
    tags: frontmatter.tags as string[] | undefined,
    collection: frontmatter.collection as string | undefined,
    excerpt: frontmatter.excerpt as string | undefined,
    audio: frontmatter.audio as boolean | undefined,
  };
}

export function getAllPoems(): PoemData[] {
  if (!fs.existsSync(POEMS_DIR)) {
    return [];
  }

  const files = fs.readdirSync(POEMS_DIR).filter((f) => f.endsWith(".mdx"));
  const slugs = new Set<string>();
  const poems: PoemData[] = [];

  for (const filename of files) {
    const slug = filename.replace(/\.mdx$/, "");

    if (slugs.has(slug)) {
      throw new Error(`Duplicate slug found: "${slug}"`);
    }
    slugs.add(slug);

    const filePath = path.join(POEMS_DIR, filename);
    const fileContent = fs.readFileSync(filePath, "utf-8");
    const { data, content } = matter(fileContent);

    const frontmatter = validateFrontmatter(data, filename);

    poems.push({
      slug,
      frontmatter,
      content,
    });
  }

  return poems.sort(
    (a, b) =>
      new Date(b.frontmatter.date).getTime() -
      new Date(a.frontmatter.date).getTime()
  );
}

export function getPoemBySlug(slug: string): PoemData | null {
  const filePath = path.join(POEMS_DIR, `${slug}.mdx`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  const fileContent = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(fileContent);
  const frontmatter = validateFrontmatter(data, `${slug}.mdx`);

  return {
    slug,
    frontmatter,
    content,
  };
}

export function getAllPoemSlugs(): string[] {
  if (!fs.existsSync(POEMS_DIR)) {
    return [];
  }

  return fs
    .readdirSync(POEMS_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""));
}

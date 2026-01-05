const GITHUB_API = "https://api.github.com";

export type GitHubConfig = {
  token: string;
  owner: string;
  repo: string;
  branch?: string;
};

export type PoemFile = {
  slug: string;
  path: string;
  sha: string;
  content: string;
  frontmatter: {
    title: string;
    date: string;
    mood: string;
    tags?: string[];
    collection?: string;
    excerpt?: string;
  };
};

function getHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github.v3+json",
    "Content-Type": "application/json",
  };
}

function parseFrontmatter(content: string): {
  frontmatter: PoemFile["frontmatter"];
  body: string;
} {
  const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) {
    return {
      frontmatter: { title: "", date: "", mood: "" },
      body: content,
    };
  }

  const [, frontmatterStr, body] = match;
  const frontmatter: PoemFile["frontmatter"] = {
    title: "",
    date: "",
    mood: "",
  };

  frontmatterStr.split("\n").forEach((line) => {
    const colonIndex = line.indexOf(":");
    if (colonIndex > 0) {
      const key = line.slice(0, colonIndex).trim();
      let value = line.slice(colonIndex + 1).trim();
      
      // Remove quotes if present
      if ((value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }

      if (key === "title") frontmatter.title = value;
      if (key === "date") frontmatter.date = value;
      if (key === "mood") frontmatter.mood = value;
      if (key === "collection") frontmatter.collection = value;
      if (key === "excerpt") frontmatter.excerpt = value;
      if (key === "tags") {
        // Parse YAML array
        const tagsMatch = value.match(/\[(.*)\]/);
        if (tagsMatch) {
          frontmatter.tags = tagsMatch[1]
            .split(",")
            .map((t) => t.trim().replace(/['"]/g, ""));
        }
      }
    }
  });

  return { frontmatter, body };
}

function createFrontmatter(frontmatter: PoemFile["frontmatter"]): string {
  const lines = ["---"];
  lines.push(`title: "${frontmatter.title}"`);
  lines.push(`date: "${frontmatter.date}"`);
  lines.push(`mood: "${frontmatter.mood}"`);
  if (frontmatter.collection) {
    lines.push(`collection: "${frontmatter.collection}"`);
  }
  if (frontmatter.excerpt) {
    lines.push(`excerpt: "${frontmatter.excerpt}"`);
  }
  if (frontmatter.tags && frontmatter.tags.length > 0) {
    lines.push(`tags: [${frontmatter.tags.map((t) => `"${t}"`).join(", ")}]`);
  }
  lines.push("---");
  return lines.join("\n");
}

export async function listPoems(config: GitHubConfig): Promise<PoemFile[]> {
  const { token, owner, repo, branch = "main" } = config;
  const path = "content/poems";

  const response = await fetch(
    `${GITHUB_API}/repos/${owner}/${repo}/contents/${path}?ref=${branch}`,
    { headers: getHeaders(token) }
  );

  if (!response.ok) {
    // If folder doesn't exist yet, return empty array instead of throwing
    if (response.status === 404) {
      console.log("No poems folder found yet. Create your first poem to get started!");
      return [];
    }
    throw new Error(`Failed to list poems: ${response.statusText}`);
  }

  const files = await response.json();
  
  // Handle case where folder exists but is empty or not an array
  if (!Array.isArray(files)) {
    return [];
  }
  
  const poems: PoemFile[] = [];

  for (const file of files) {
    if (file.name.endsWith(".mdx")) {
      const contentResponse = await fetch(file.url, {
        headers: getHeaders(token),
      });
      const contentData = await contentResponse.json();
      const content = atob(contentData.content);
      const { frontmatter } = parseFrontmatter(content);

      poems.push({
        slug: file.name.replace(".mdx", ""),
        path: file.path,
        sha: file.sha,
        content,
        frontmatter,
      });
    }
  }

  return poems.sort(
    (a, b) =>
      new Date(b.frontmatter.date).getTime() -
      new Date(a.frontmatter.date).getTime()
  );
}

export async function getPoem(
  config: GitHubConfig,
  slug: string
): Promise<PoemFile | null> {
  const { token, owner, repo, branch = "main" } = config;
  const path = `content/poems/${slug}.mdx`;

  const response = await fetch(
    `${GITHUB_API}/repos/${owner}/${repo}/contents/${path}?ref=${branch}`,
    { headers: getHeaders(token) }
  );

  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error(`Failed to get poem: ${response.statusText}`);
  }

  const data = await response.json();
  const content = atob(data.content);
  const { frontmatter } = parseFrontmatter(content);

  return {
    slug,
    path: data.path,
    sha: data.sha,
    content,
    frontmatter,
  };
}

export async function createPoem(
  config: GitHubConfig,
  slug: string,
  frontmatter: PoemFile["frontmatter"],
  body: string
): Promise<void> {
  const { token, owner, repo, branch = "main" } = config;
  const path = `content/poems/${slug}.mdx`;
  const content = `${createFrontmatter(frontmatter)}\n\n${body}`;

  const response = await fetch(
    `${GITHUB_API}/repos/${owner}/${repo}/contents/${path}`,
    {
      method: "PUT",
      headers: getHeaders(token),
      body: JSON.stringify({
        message: `Add poem: ${frontmatter.title}`,
        content: btoa(unescape(encodeURIComponent(content))),
        branch,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Failed to create poem: ${error.message}`);
  }
}

export async function updatePoem(
  config: GitHubConfig,
  slug: string,
  sha: string,
  frontmatter: PoemFile["frontmatter"],
  body: string
): Promise<void> {
  const { token, owner, repo, branch = "main" } = config;
  const path = `content/poems/${slug}.mdx`;
  const content = `${createFrontmatter(frontmatter)}\n\n${body}`;

  const response = await fetch(
    `${GITHUB_API}/repos/${owner}/${repo}/contents/${path}`,
    {
      method: "PUT",
      headers: getHeaders(token),
      body: JSON.stringify({
        message: `Update poem: ${frontmatter.title}`,
        content: btoa(unescape(encodeURIComponent(content))),
        sha,
        branch,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Failed to update poem: ${error.message}`);
  }
}

export async function deletePoem(
  config: GitHubConfig,
  slug: string,
  sha: string
): Promise<void> {
  const { token, owner, repo, branch = "main" } = config;
  const path = `content/poems/${slug}.mdx`;

  const response = await fetch(
    `${GITHUB_API}/repos/${owner}/${repo}/contents/${path}`,
    {
      method: "DELETE",
      headers: getHeaders(token),
      body: JSON.stringify({
        message: `Delete poem: ${slug}`,
        sha,
        branch,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Failed to delete poem: ${error.message}`);
  }
}

export async function validateToken(config: GitHubConfig): Promise<boolean> {
  const { token, owner, repo } = config;

  try {
    const response = await fetch(`${GITHUB_API}/repos/${owner}/${repo}`, {
      headers: getHeaders(token),
    });
    return response.ok;
  } catch {
    return false;
  }
}

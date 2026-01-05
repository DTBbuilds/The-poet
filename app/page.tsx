import Link from "next/link";

// Sample featured poems for homepage
const featuredPoems = [
  {
    slug: "whispers-of-dawn",
    title: "Whispers of Dawn",
    excerpt: "In the quiet hours before the world wakes, there is a language spoken only by light...",
    date: "2024-12-15",
  },
  {
    slug: "autumn-letters",
    title: "Autumn Letters",
    excerpt: "The trees write their final words in gold and crimson, scattered across the waiting earth...",
    date: "2024-11-28",
  },
  {
    slug: "silent-waters",
    title: "Silent Waters",
    excerpt: "Beneath the surface, where no wind can reach, the truth of things settles like sediment...",
    date: "2024-10-12",
  },
];

export default function Home() {
  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="home-hero">
        <div className="hero-icon">✦</div>
        <h1>Poetry Blog</h1>
        <p className="hero-tagline">
          A space for words that matter. Poetry for the soul.
        </p>
        <div className="hero-actions">
          <Link href="/poems" className="btn-primary">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 19l7-7 3 3-7 7-3-3z"/>
              <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>
            </svg>
            Explore Poems
          </Link>
          <Link href="/about" className="btn-secondary">
            About the Poet
          </Link>
        </div>
      </section>

      {/* Featured Poems */}
      <section className="home-section">
        <div className="section-header">
          <h2>Featured Works</h2>
          <Link href="/poems" className="section-link">
            View all →
          </Link>
        </div>
        <div className="featured-grid">
          {featuredPoems.map((poem) => (
            <article key={poem.slug} className="featured-card">
              <Link href={`/poems/${poem.slug}`}>
                <h3>{poem.title}</h3>
                <p className="featured-excerpt">{poem.excerpt}</p>
                <span className="featured-date">{poem.date}</span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* About Preview */}
      <section className="home-section home-about-preview">
        <div className="about-preview-content">
          <h2>The Poet</h2>
          <p>
            Words have always been my compass. They guide me through the maze
            of what it means to be human. Each poem is an invitation to pause,
            reflect, and feel something real.
          </p>
          <Link href="/about" className="section-link">
            Read more about the journey →
          </Link>
        </div>
      </section>

      {/* Newsletter / Connect */}
      <section className="home-section home-connect">
        <div className="connect-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
            <polyline points="22,6 12,13 2,6"/>
          </svg>
        </div>
        <h2>Stay Connected</h2>
        <p>New poems delivered to your inbox. No spam, just poetry.</p>
        <div className="connect-actions">
          <Link href="/about" className="btn-primary">
            Get in Touch
          </Link>
        </div>
      </section>
    </div>
  );
}

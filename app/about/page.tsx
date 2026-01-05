import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About | Poetry Blog",
  description: "Learn about the poet behind the words",
};

export default function AboutPage() {
  return (
    <article className="about-page">
      {/* Hero Section */}
      <header className="about-hero">
        <div className="about-avatar">
          <span className="avatar-icon">✦</span>
        </div>
        <h1>About the Poet</h1>
        <p className="about-tagline">
          Crafting verses that speak to the soul
        </p>
      </header>

      {/* Bio Section */}
      <section className="about-section">
        <h2>The Journey</h2>
        <div className="about-content">
          <p>
            Words have always been my compass. They guide me through the maze
            of what it means to be human. I write because I want to understand,
            to reach out, and to hold onto the small moments that shape who we are.
          </p>
          <p>
            My poetry digs into love, loss, nature, and the quiet truths hiding
            in ordinary days. Each poem is a conversation. It asks you to slow down,
            to sit with your thoughts, and to let yourself feel something real.
          </p>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="about-section">
        <h2>Philosophy</h2>
        <blockquote className="about-quote">
          <p>
            "Poetry is the art of giving weight to the weightless, voice to the
            silent, and permanence to the ephemeral."
          </p>
        </blockquote>
        <div className="about-content">
          <p>
            I believe in the power of simplicity. The most profound truths often
            hide in plain sight, waiting to be uncovered by those who take the
            time to look. My work strips away the unnecessary, leaving only what
            matters.
          </p>
        </div>
      </section>

      {/* Connect Section */}
      <section className="about-section about-connect">
        <h2>Connect</h2>
        <div className="about-content">
          <p>
            Poetry is meant to be shared. If my words resonate with you, I'd
            love to hear your thoughts. Every reader brings their own story to
            the page, and those stories enrich the work itself.
          </p>
        </div>
        <div className="about-links">
          <a
            href="mailto:poet@example.com"
            className="about-link"
            aria-label="Email"
          >
            <span className="link-icon">✉</span>
            <span>Email</span>
          </a>
          <a
            href="https://twitter.com"
            target="_blank"
            rel="noopener noreferrer"
            className="about-link"
            aria-label="Twitter"
          >
            <span className="link-icon">𝕏</span>
            <span>Twitter</span>
          </a>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="about-link"
            aria-label="Instagram"
          >
            <span className="link-icon">◎</span>
            <span>Instagram</span>
          </a>
        </div>
      </section>

      {/* Footer Note */}
      <footer className="about-footer">
        <p>
          Thank you for reading. Every poem shared is a bridge built between
          hearts.
        </p>
      </footer>
    </article>
  );
}

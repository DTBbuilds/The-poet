import Link from "next/link";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-content">
        <div className="footer-brand">
          <Link href="/" className="footer-logo">
            <span className="logo-icon">✦</span>
            <span className="logo-text">Poetry Blog</span>
          </Link>
          <p className="footer-tagline">Words that matter. Poetry for the soul.</p>
        </div>

        <nav className="footer-nav">
          <div className="footer-nav-group">
            <h4>Explore</h4>
            <ul>
              <li><Link href="/">Home</Link></li>
              <li><Link href="/poems">Poems</Link></li>
              <li><Link href="/about">About</Link></li>
            </ul>
          </div>
          <div className="footer-nav-group">
            <h4>Connect</h4>
            <ul>
              <li>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
                  Twitter
                </a>
              </li>
              <li>
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
              </li>
              <li>
                <a href="mailto:hello@example.com">
                  Email
                </a>
              </li>
            </ul>
          </div>
        </nav>
      </div>

      <div className="footer-bottom">
        <p>© {currentYear} Poetry Blog. All rights reserved.</p>
        <p className="footer-credit">
          Crafted with <span className="heart">♥</span> for poetry lovers
        </p>
      </div>
    </footer>
  );
}

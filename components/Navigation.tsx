"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeSwitcher } from "./ThemeSwitcher";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/poems", label: "Poems" },
  { href: "/about", label: "About" },
];

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Close menu on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Main navigation">
        {/* Logo / Site Title */}
        <Link href="/" className="site-logo">
          <span className="logo-icon">✦</span>
          <span className="logo-text">Poetry</span>
        </Link>

        {/* Desktop Navigation */}
        <ul className="nav-links-desktop">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`nav-link ${pathname === item.href ? "active" : ""}`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right side actions */}
        <div className="nav-actions">
          {mounted && <ThemeSwitcher />}

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="menu-toggle"
            onClick={toggleMenu}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? "Close menu" : "Open menu"}
          >
            <span className="menu-icon">
              <span className={`menu-line ${isOpen ? "open" : ""}`} />
              <span className={`menu-line ${isOpen ? "open" : ""}`} />
              <span className={`menu-line ${isOpen ? "open" : ""}`} />
            </span>
          </button>
        </div>

        {/* Mobile Menu Overlay */}
        <div
          className={`menu-overlay ${isOpen ? "open" : ""}`}
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />

        {/* Mobile Menu Panel */}
        <div
          id="mobile-menu"
          className={`mobile-menu ${isOpen ? "open" : ""}`}
          aria-hidden={!isOpen}
        >
          <ul className="nav-links-mobile">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`nav-link-mobile ${
                    pathname === item.href ? "active" : ""
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  );
}

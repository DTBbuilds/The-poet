"use client";

import { clearConfig } from "@/lib/admin-auth";

type Props = {
  onLogout: () => void;
};

export function AdminHeader({ onLogout }: Props) {
  const handleLogout = () => {
    clearConfig();
    onLogout();
  };

  return (
    <header className="admin-nav-header">
      <nav className="admin-nav">
        <a href="/" className="admin-logo">
          ← Back to Blog
        </a>
        <button onClick={handleLogout} className="btn-ghost">
          Logout
        </button>
      </nav>
    </header>
  );
}

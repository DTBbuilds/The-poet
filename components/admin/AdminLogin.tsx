"use client";

import { useState } from "react";
import { validateToken, GitHubConfig } from "@/lib/github";

type Props = {
  onLogin: (config: GitHubConfig) => void;
};

export function AdminLogin({ onLogin }: Props) {
  const [token, setToken] = useState("");
  const [owner, setOwner] = useState("");
  const [repo, setRepo] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Client-side validation
    if (!owner.trim()) {
      setError("Please enter your GitHub username.");
      return;
    }
    if (!repo.trim()) {
      setError("Please enter your repository name.");
      return;
    }
    if (!token.trim() || !token.startsWith("ghp_") && !token.startsWith("github_pat_")) {
      setError("Please enter a valid GitHub personal access token (starts with ghp_ or github_pat_).");
      return;
    }

    setLoading(true);

    const config: GitHubConfig = { 
      token: token.trim(), 
      owner: owner.trim(), 
      repo: repo.trim() 
    };

    try {
      const valid = await validateToken(config);
      if (valid) {
        onLogin(config);
      } else {
        setError("Invalid credentials. Please verify your username, repository name, and token have the correct permissions.");
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes("network")) {
        setError("Network error. Please check your internet connection and try again.");
      } else {
        setError("Connection failed. Please check your credentials and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login">
      <div className="admin-login-card admin-login-wide">
        <div className="admin-login-header">
          <div className="admin-login-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
            </svg>
          </div>
          <div>
            <h1>Poet Admin</h1>
            <p className="admin-login-subtitle">
              Connect your GitHub repository to manage poems
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="admin-form admin-form-grid">
          <div className="form-row form-row-3">
            <div className="form-group">
              <label htmlFor="owner">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                Username
              </label>
              <input
                id="owner"
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="e.g. johndoe"
                required
                autoComplete="username"
              />
            </div>

            <div className="form-group">
              <label htmlFor="repo">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
                </svg>
                Repository
              </label>
              <input
                id="repo"
                type="text"
                value={repo}
                onChange={(e) => setRepo(e.target.value)}
                placeholder="e.g. my-poetry-blog"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="token">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                Access Token
                <a
                  href="https://github.com/settings/tokens/new?scopes=repo&description=Poetry%20Blog%20Admin"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="token-link"
                >
                  Generate →
                </a>
              </label>
              <input
                id="token"
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="ghp_xxxxxxxxxxxx"
                required
                autoComplete="current-password"
              />
              <p className="form-hint">
                Requires <code>repo</code> scope
              </p>
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="btn-primary btn-lg" disabled={loading}>
            {loading ? (
              <>
                <span className="btn-spinner" />
                Connecting...
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                  <polyline points="10 17 15 12 10 7"/>
                  <line x1="15" y1="12" x2="3" y2="12"/>
                </svg>
                Connect Repository
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

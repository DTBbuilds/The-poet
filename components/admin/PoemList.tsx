"use client";

import { PoemFile } from "@/lib/github";

type Props = {
  poems: PoemFile[];
  onEdit: (slug: string) => void;
  onNew: () => void;
  loading: boolean;
};

export function PoemList({ poems, onEdit, onNew, loading }: Props) {
  if (loading) {
    return (
      <div className="admin-loading">
        <div className="loading-spinner" />
        <p>Loading poems...</p>
      </div>
    );
  }

  return (
    <div className="poem-list-admin">
      <div className="admin-header">
        <h1>Your Poems</h1>
        <button onClick={onNew} className="btn-primary">
          <span className="btn-icon">+</span>
          New Poem
        </button>
      </div>

      {poems.length === 0 ? (
        <div className="empty-state">
          <p>No poems yet. Create your first poem!</p>
          <button onClick={onNew} className="btn-primary">
            Create Poem
          </button>
        </div>
      ) : (
        <ul className="admin-poem-list">
          {poems.map((poem) => (
            <li key={poem.slug}>
              <button
                onClick={() => onEdit(poem.slug)}
                className="poem-list-item"
              >
                <div className="poem-list-content">
                  <span className="poem-list-title">
                    {poem.frontmatter.title}
                  </span>
                  <span className="poem-list-meta">
                    {poem.frontmatter.mood} • {poem.frontmatter.date}
                  </span>
                </div>
                <span className="poem-list-arrow">→</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { PoemFile } from "@/lib/github";

type Props = {
  poem?: PoemFile;
  onSave: (
    slug: string,
    frontmatter: PoemFile["frontmatter"],
    body: string
  ) => Promise<void>;
  onCancel: () => void;
  onDelete?: () => void;
};

export function PoemEditor({ poem, onSave, onCancel, onDelete }: Props) {
  const isEditing = !!poem;

  const [title, setTitle] = useState(poem?.frontmatter.title || "");
  const [slug, setSlug] = useState(poem?.slug || "");
  const [date, setDate] = useState(
    poem?.frontmatter.date || new Date().toISOString().split("T")[0]
  );
  const [mood, setMood] = useState(poem?.frontmatter.mood || "");
  const [collection, setCollection] = useState(
    poem?.frontmatter.collection || ""
  );
  const [excerpt, setExcerpt] = useState(poem?.frontmatter.excerpt || "");
  const [tags, setTags] = useState(poem?.frontmatter.tags?.join(", ") || "");
  const [body, setBody] = useState(() => {
    if (!poem?.content) return "";
    const match = poem.content.match(/^---\n[\s\S]*?\n---\n\n?([\s\S]*)$/);
    return match ? match[1] : poem.content;
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!isEditing) {
      setSlug(generateSlug(value));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const frontmatter: PoemFile["frontmatter"] = {
        title,
        date,
        mood,
        collection: collection || undefined,
        excerpt: excerpt || undefined,
        tags: tags
          ? tags.split(",").map((t) => t.trim()).filter(Boolean)
          : undefined,
      };

      await onSave(slug, frontmatter, body);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save poem");
      setSaving(false);
    }
  };

  return (
    <div className="poem-editor">
      <form onSubmit={handleSubmit} className="admin-form">
        <div className="editor-header">
          <h1>{isEditing ? "Edit Poem" : "New Poem"}</h1>
          <div className="editor-actions">
            <button
              type="button"
              onClick={onCancel}
              className="btn-secondary"
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save Poem"}
            </button>
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="editor-grid">
          <div className="editor-main">
            <div className="form-group">
              <label htmlFor="title">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Title
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Enter your poem's title..."
                required
                className="input-large"
              />
            </div>

            <div className="form-group">
              <label htmlFor="body">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                  <polyline points="10 9 9 9 8 9"/>
                </svg>
                Poem Content
              </label>
              <textarea
                id="body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Begin writing your poem here...

Let each line breathe.
Empty lines create stanza breaks.

Your words will find their rhythm."
                rows={20}
                className="poem-textarea"
                required
              />
            </div>
          </div>

          <div className="editor-sidebar">
            <div className="form-group">
              <label htmlFor="slug">URL Slug</label>
              <input
                id="slug"
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="poem-url-slug"
                required
                disabled={isEditing}
                pattern="[a-z0-9-]+"
                title="Lowercase letters, numbers, and hyphens only"
              />
              <p className="form-hint">/poems/{slug || "..."}</p>
            </div>

            <div className="form-group">
              <label htmlFor="date">Date</label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="mood">Mood</label>
              <input
                id="mood"
                type="text"
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                placeholder="melancholic, hopeful, serene..."
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="collection">Collection (optional)</label>
              <input
                id="collection"
                type="text"
                value={collection}
                onChange={(e) => setCollection(e.target.value)}
                placeholder="Collection name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="excerpt">Excerpt (optional)</label>
              <textarea
                id="excerpt"
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Brief description..."
                rows={2}
              />
            </div>

            <div className="form-group">
              <label htmlFor="tags">Tags (optional)</label>
              <input
                id="tags"
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="love, nature, loss"
              />
              <p className="form-hint">Comma-separated</p>
            </div>

            {isEditing && onDelete && (
              <div className="danger-zone">
                {!showDeleteConfirm ? (
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(true)}
                    className="btn-danger"
                  >
                    Delete Poem
                  </button>
                ) : (
                  <div className="delete-confirm">
                    <p>Are you sure? This cannot be undone.</p>
                    <div className="delete-actions">
                      <button
                        type="button"
                        onClick={() => setShowDeleteConfirm(false)}
                        className="btn-secondary"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={onDelete}
                        className="btn-danger"
                      >
                        Yes, Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

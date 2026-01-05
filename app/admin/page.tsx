"use client";

import { useState, useEffect, useCallback } from "react";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { PoemList } from "@/components/admin/PoemList";
import { PoemEditor } from "@/components/admin/PoemEditor";
import { PinLogin } from "@/components/admin/PinLogin";
import { PinSetup } from "@/components/admin/PinSetup";
import {
  getStoredConfig,
  isConfigured,
  isPinSet,
  isSessionValid,
  verifyPin,
  setupPin,
  clearConfig,
  extendSession,
} from "@/lib/admin-auth";
import {
  listPoems,
  getPoem,
  createPoem,
  updatePoem,
  deletePoem,
  validateToken,
  PoemFile,
  GitHubConfig,
} from "@/lib/github";

type AuthState = "loading" | "login" | "pin-setup" | "pin-login" | "authenticated";
type View = "list" | "new" | "edit";

export default function AdminPage() {
  const [authState, setAuthState] = useState<AuthState>("loading");
  const [config, setConfig] = useState<GitHubConfig | null>(null);
  const [tempConfig, setTempConfig] = useState<GitHubConfig | null>(null);
  const [view, setView] = useState<View>("list");
  const [poems, setPoems] = useState<PoemFile[]>([]);
  const [currentPoem, setCurrentPoem] = useState<PoemFile | null>(null);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    checkAuthState();
  }, []);

  const checkAuthState = () => {
    // Check if already has valid session
    if (isSessionValid()) {
      // Try to get legacy config (unencrypted)
      const legacyConfig = getStoredConfig();
      if (legacyConfig) {
        setConfig(legacyConfig);
        setAuthState("authenticated");
        return;
      }
    }

    // Check if configured with PIN
    if (isConfigured() && isPinSet()) {
      if (isSessionValid()) {
        // Session valid but need to get config via PIN
        setAuthState("pin-login");
      } else {
        setAuthState("pin-login");
      }
      return;
    }

    // Check for legacy unencrypted config
    const legacyConfig = getStoredConfig();
    if (legacyConfig) {
      // Has legacy config, prompt to set up PIN
      setTempConfig(legacyConfig);
      setAuthState("pin-setup");
      return;
    }

    // Not configured at all
    setAuthState("login");
  };

  const loadPoems = useCallback(async () => {
    if (!config) return;
    setLoading(true);
    extendSession();
    try {
      const poemList = await listPoems(config);
      setPoems(poemList);
    } catch (error) {
      console.error("Failed to load poems:", error);
    } finally {
      setLoading(false);
    }
  }, [config]);

  useEffect(() => {
    if (authState === "authenticated" && config) {
      loadPoems();
    }
  }, [authState, config, loadPoems]);

  // GitHub login complete - now set up PIN
  const handleGitHubLogin = async (newConfig: GitHubConfig) => {
    const valid = await validateToken(newConfig);
    if (valid) {
      setTempConfig(newConfig);
      setAuthState("pin-setup");
    }
  };

  // PIN setup complete
  const handlePinSetup = async (pin: string) => {
    if (!tempConfig) return;
    await setupPin(tempConfig, pin);
    setConfig(tempConfig);
    setTempConfig(null);
    setAuthState("authenticated");
  };

  // PIN login
  const handlePinVerify = async (pin: string): Promise<boolean> => {
    const decryptedConfig = await verifyPin(pin);
    if (decryptedConfig) {
      setConfig(decryptedConfig);
      setAuthState("authenticated");
      return true;
    }
    return false;
  };

  // Reset credentials
  const handleReset = () => {
    clearConfig();
    setConfig(null);
    setTempConfig(null);
    setAuthState("login");
  };

  const handleLogout = () => {
    // Just clear session, keep encrypted config
    setConfig(null);
    setPoems([]);
    setView("list");
    setAuthState("pin-login");
  };

  const handleNew = () => {
    extendSession();
    setCurrentPoem(null);
    setView("new");
  };

  const handleEdit = async (slug: string) => {
    if (!config) return;
    extendSession();
    setLoading(true);
    try {
      const poem = await getPoem(config, slug);
      if (poem) {
        setCurrentPoem(poem);
        setView("edit");
      }
    } catch (error) {
      console.error("Failed to load poem:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (
    slug: string,
    frontmatter: PoemFile["frontmatter"],
    body: string
  ) => {
    if (!config) return;
    extendSession();

    if (view === "new") {
      await createPoem(config, slug, frontmatter, body);
    } else if (currentPoem) {
      await updatePoem(config, slug, currentPoem.sha, frontmatter, body);
    }

    await loadPoems();
    setView("list");
    setCurrentPoem(null);
  };

  const handleDelete = async () => {
    if (!config || !currentPoem) return;
    extendSession();

    await deletePoem(config, currentPoem.slug, currentPoem.sha);
    await loadPoems();
    setView("list");
    setCurrentPoem(null);
  };

  const handleCancel = () => {
    setView("list");
    setCurrentPoem(null);
  };

  // Prevent hydration mismatch
  if (!mounted || authState === "loading") {
    return (
      <div className="admin-container">
        <div className="admin-loading">
          <div className="loading-spinner" />
        </div>
      </div>
    );
  }

  if (authState === "login") {
    return (
      <div className="admin-container">
        <AdminLogin onLogin={handleGitHubLogin} />
      </div>
    );
  }

  if (authState === "pin-setup" && tempConfig) {
    return (
      <div className="admin-container">
        <PinSetup config={tempConfig} onComplete={handlePinSetup} />
      </div>
    );
  }

  if (authState === "pin-login") {
    return (
      <div className="admin-container">
        <PinLogin onVerify={handlePinVerify} onReset={handleReset} />
      </div>
    );
  }

  return (
    <div className="admin-container">
      <AdminHeader onLogout={handleLogout} />
      <main className="admin-main">
        {view === "list" && (
          <PoemList
            poems={poems}
            onEdit={handleEdit}
            onNew={handleNew}
            loading={loading}
          />
        )}
        {(view === "new" || view === "edit") && (
          <PoemEditor
            poem={currentPoem || undefined}
            onSave={handleSave}
            onCancel={handleCancel}
            onDelete={view === "edit" ? handleDelete : undefined}
          />
        )}
      </main>
    </div>
  );
}

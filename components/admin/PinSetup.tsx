"use client";

import { useState } from "react";
import { GitHubConfig } from "@/lib/github";

type Props = {
  config: GitHubConfig;
  onComplete: (pin: string) => Promise<void>;
};

export function PinSetup({ config, onComplete }: Props) {
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (pin.length !== 4) {
      setError("PIN must be exactly 4 digits");
      return;
    }

    if (!/^\d+$/.test(pin)) {
      setError("PIN must contain only numbers");
      return;
    }

    if (pin !== confirmPin) {
      setError("PINs do not match");
      return;
    }

    setLoading(true);
    try {
      await onComplete(pin);
    } catch (err) {
      setError("Failed to set up PIN");
      setLoading(false);
    }
  };

  return (
    <div className="pin-setup">
      <div className="pin-setup-card">
        <div className="pin-icon">🔒</div>
        <h1>Secure Your Access</h1>
        <p className="pin-subtitle">
          Create a PIN for quick access. Your GitHub credentials will be
          encrypted and stored securely.
        </p>

        <div className="setup-info">
          <p>
            <strong>Connected to:</strong> {config.owner}/{config.repo}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="admin-form">
          <div className="form-group">
            <label htmlFor="pin">Create 4-digit PIN</label>
            <input
              id="pin"
              type="password"
              inputMode="numeric"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              placeholder="••••"
              maxLength={4}
              required
              autoComplete="new-password"
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPin">Confirm PIN</label>
            <input
              id="confirmPin"
              type="password"
              inputMode="numeric"
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              placeholder="••••"
              maxLength={4}
              required
              autoComplete="new-password"
            />
          </div>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Setting up..." : "Set PIN & Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}

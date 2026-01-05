"use client";

import { useState, useRef, useEffect } from "react";

type Props = {
  onVerify: (pin: string) => Promise<boolean>;
  onReset: () => void;
};

export function PinLogin({ onVerify, onReset }: Props) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 4);
    setPin(value);
    setError("");

    // Auto-submit when PIN is 4 digits
    if (value.length === 4) {
      // Small delay to show the last digit
      setTimeout(() => {
        handleSubmit(value);
      }, 150);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && pin.length === 4) {
      handleSubmit(pin);
    }
  };

  const handleSubmit = async (fullPin: string) => {
    if (loading) return;
    setLoading(true);
    setError("");

    const success = await onVerify(fullPin);
    if (!success) {
      setError("Incorrect PIN");
      setPin("");
      inputRef.current?.focus();
    }
    setLoading(false);
  };

  // Visual PIN dots - 4 digits only
  const renderPinDots = () => {
    const dots = [];
    for (let i = 0; i < 4; i++) {
      dots.push(
        <span
          key={i}
          className={`pin-dot ${i < pin.length ? "filled" : ""}`}
        />
      );
    }
    return dots;
  };

  return (
    <div className="pin-login">
      <div className="pin-login-card">
        <div className="pin-icon">🔐</div>
        <h1>Welcome Back</h1>
        <p className="pin-subtitle">Enter your PIN to continue</p>

        <div className="pin-input-wrapper">
          <input
            ref={inputRef}
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            className="pin-hidden-input"
            disabled={loading}
            aria-label="Enter PIN"
            autoComplete="off"
            maxLength={4}
          />
          <div className="pin-dots" onClick={() => inputRef.current?.focus()}>
            {renderPinDots()}
          </div>
        </div>

        <p className="pin-hint">4 digits</p>

        {error && <p className="form-error pin-error">{error}</p>}

        {loading && (
          <div className="pin-loading">
            <div className="loading-spinner" />
          </div>
        )}

        <button
          type="button"
          onClick={onReset}
          className="btn-ghost pin-reset"
        >
          Forgot PIN? Reset credentials
        </button>
      </div>
    </div>
  );
}

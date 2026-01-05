"use client";

import { useState, useEffect, useCallback, useRef } from "react";

type ScrollSpeed = "slow" | "normal" | "fast";

const SCROLL_SPEEDS: Record<ScrollSpeed, number> = {
  slow: 0.5,    // pixels per frame (~30px/sec)
  normal: 1,    // pixels per frame (~60px/sec)
  fast: 2,      // pixels per frame (~120px/sec)
};

const HIDE_DELAY = 3000; // Hide after 3 seconds of inactivity

export function AutoScroll() {
  const [isScrolling, setIsScrolling] = useState(false);
  const [speed, setSpeed] = useState<ScrollSpeed>("normal");
  const [showControls, setShowControls] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastScrollRef = useRef(0);

  const scroll = useCallback(() => {
    if (!isScrolling) return;
    
    window.scrollBy({
      top: SCROLL_SPEEDS[speed],
      behavior: "instant",
    });

    // Stop at bottom
    const scrollHeight = document.documentElement.scrollHeight;
    const scrollTop = window.scrollY;
    const clientHeight = window.innerHeight;
    
    if (scrollTop + clientHeight >= scrollHeight - 10) {
      setIsScrolling(false);
    }
  }, [isScrolling, speed]);

  useEffect(() => {
    if (!isScrolling) return;

    const interval = setInterval(scroll, 16); // ~60fps
    return () => clearInterval(interval);
  }, [isScrolling, scroll]);

  // Show button on scroll, hide after inactivity
  useEffect(() => {
    const resetHideTimer = () => {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
      setIsVisible(true);
      
      // Don't hide if actively scrolling
      if (!isScrolling) {
        hideTimeoutRef.current = setTimeout(() => {
          setIsVisible(false);
        }, HIDE_DELAY);
      }
    };

    const handleScroll = () => {
      const currentScroll = window.scrollY;
      // Only show if user has scrolled down a bit
      if (currentScroll > 100) {
        resetHideTimer();
      } else {
        setIsVisible(false);
      }
      lastScrollRef.current = currentScroll;
    };

    const handleInteraction = () => {
      if (isScrolling) {
        setIsScrolling(false);
      }
      resetHideTimer();
    };

    // Initial check
    if (window.scrollY > 100) {
      resetHideTimer();
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("wheel", handleInteraction);
    window.addEventListener("touchmove", handleInteraction);
    window.addEventListener("keydown", handleInteraction);
    window.addEventListener("mousemove", resetHideTimer);

    return () => {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("wheel", handleInteraction);
      window.removeEventListener("touchmove", handleInteraction);
      window.removeEventListener("keydown", handleInteraction);
      window.removeEventListener("mousemove", resetHideTimer);
    };
  }, [isScrolling]);

  const toggleScroll = () => {
    setIsScrolling(!isScrolling);
  };

  const cycleSpeed = () => {
    const speeds: ScrollSpeed[] = ["slow", "normal", "fast"];
    const currentIndex = speeds.indexOf(speed);
    const nextIndex = (currentIndex + 1) % speeds.length;
    setSpeed(speeds[nextIndex]);
  };

  // Don't render if not visible
  if (!isVisible && !isScrolling) {
    return null;
  }

  return (
    <div className={`auto-scroll-container ${isVisible || isScrolling ? "visible" : ""}`}>
      {/* Main floating button */}
      <button
        className={`auto-scroll-btn ${isScrolling ? "active" : ""}`}
        onClick={toggleScroll}
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => !isScrolling && setShowControls(false)}
        aria-label={isScrolling ? "Pause auto-scroll" : "Start auto-scroll"}
        title={isScrolling ? "Pause" : "Auto-scroll"}
      >
        {isScrolling ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 5v14M5 12l7 7 7-7" />
          </svg>
        )}
      </button>

      {/* Speed control (shows on hover or when active) */}
      {(showControls || isScrolling) && (
        <button
          className="auto-scroll-speed"
          onClick={cycleSpeed}
          aria-label={`Speed: ${speed}`}
          title={`Speed: ${speed} (click to change)`}
        >
          {speed === "slow" && "🐢"}
          {speed === "normal" && "🚶"}
          {speed === "fast" && "🏃"}
        </button>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

// Full-screen, blurred-background loading indicator. Only appears once
// `show` has stayed true for a bit, so quick actions never flash it —
// it's meant for the operations that actually take a while.
export default function LoadingOverlay({ show, message = "Loading..." }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!show) {
      setVisible(false);
      return;
    }
    const timer = setTimeout(() => setVisible(true), 400);
    return () => clearTimeout(timer);
  }, [show]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/60 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4">
        <div className="snail-track w-40">
          <div className="snail-crawler text-6xl leading-none">
            <span>🐌</span>
          </div>
        </div>
        <p className="text-gray-700 font-medium">{message}</p>
      </div>
    </div>
  );
}

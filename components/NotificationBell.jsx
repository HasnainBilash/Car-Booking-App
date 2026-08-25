"use client";

import { useEffect, useRef, useState } from "react";

const POLL_INTERVAL_MS = 8000;

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [markingAllSeen, setMarkingAllSeen] = useState(false);
  const [markingId, setMarkingId] = useState(null);
  const latestSeenIdRef = useRef(null);

  const user =
    typeof window !== "undefined"
      ? JSON.parse(localStorage.getItem("authUser"))
      : null;

  function authHeaders() {
    return { Authorization: `Bearer ${localStorage.getItem("authToken")}` };
  }

  // 🔄 Load notifications, and toast the newest one if it's new since the last poll
  async function loadNotifications() {
    if (!user) return;
    const res = await fetch(`/api/notifications/${user.id}`, {
      headers: authHeaders(),
    });
    const data = await res.json();
    setNotifications(data);

    const newest = data[0];
    if (newest && latestSeenIdRef.current !== null && newest.id !== latestSeenIdRef.current) {
      setToast(newest.message);
      setTimeout(() => setToast(null), 4000);
    }
    if (newest) latestSeenIdRef.current = newest.id;
  }

  // 🔁 Poll for new notifications instead of keeping a live connection open —
  // simpler, and works the same on any host (no long-lived server state to manage)
  useEffect(() => {
    if (!user) return;

    loadNotifications();
    const interval = setInterval(loadNotifications, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  // 🔢 Unread count (CORRECT)
  const unreadCount = notifications.filter((n) => !n.seen).length;

  // ✅ Mark ALL as seen when bell opens
  async function markAllAsSeen() {
    if (!user || markingAllSeen) return;
    setMarkingAllSeen(true);

    try {
      await fetch("/api/notifications/seen", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeaders() },
      });

      await loadNotifications();
    } finally {
      setMarkingAllSeen(false);
    }
  }

  // 🔔 Toggle bell (Uber-style behavior)
  async function toggleBell() {
    setOpen((prev) => {
      if (!prev && unreadCount > 0) {
        // user is opening the dropdown
        markAllAsSeen();
      }
      return !prev;
    });
  }

  // 👆 Mark single notification as read
  async function markAsRead(id) {
    if (markingId) return; // already marking one — ignore repeat clicks
    setMarkingId(id);
    try {
      await fetch(`/api/notifications/${id}/seen`, {
        method: "PATCH",
        headers: authHeaders(),
      });
      await loadNotifications();
    } finally {
      setMarkingId(null);
    }
  }

  return (
    <div className="relative">
      {/* 🔔 Bell */}
      <button
        onClick={toggleBell}
        className="relative text-2xl"
      >
        🔔
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-2 bg-red-600 text-white text-xs rounded-full px-1">
            {unreadCount}
          </span>
        )}
      </button>

      {/* 📥 Dropdown */}
      {open && (
        <div className="absolute right-0 mt-3 w-80 bg-white border rounded shadow-lg z-50">
          <div className="p-3 font-semibold border-b">
            Notifications
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 && (
              <p className="p-4 text-sm text-gray-500">
                No notifications
              </p>
            )}

            {notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => markAsRead(n.id)}
                className={`p-3 text-sm cursor-pointer border-b ${
                  n.seen ? "bg-white" : "bg-gray-100"
                }`}
              >
                {n.message}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ⚡ Toast */}
      {toast && (
        <div className="fixed top-20 right-6 bg-black text-white px-4 py-2 rounded shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

import React from "react";

export const USER_STORAGE_KEY = "sensorIoTUser";

export function getStoredUser() {
  if (typeof window === "undefined") return null;

  for (const storageName of ["localStorage", "sessionStorage"]) {
    try {
      const raw = window[storageName].getItem(USER_STORAGE_KEY);
      const user = raw ? JSON.parse(raw) : null;
      if (typeof user?.token === "string" && user.token) return user;
    } catch {
      // Kiểm tra tiếp bộ nhớ còn lại nếu dữ liệu này không đọc được.
    }
  }

  return null;
}

function getInitials(name) {
  const words = name.trim().normalize("NFC").split(/\s+/u).filter(Boolean);
  if (words.length === 0) return "?";

  const first = Array.from(words[0])[0];
  const last = words.length > 1 ? Array.from(words[words.length - 1])[0] : "";
  return (first + last).toLocaleUpperCase("vi-VN");
}

export default function UserAvatar({ name, size = 38 }) {
  const displayName = name ?? getStoredUser()?.name ?? "";

  return (
    <span
      aria-hidden="true"
      style={{
        boxSizing: "border-box",
        display: "inline-grid",
        placeItems: "center",
        flexShrink: 0,
        width: size,
        height: size,
        border: "2px solid #10b981",
        borderRadius: "50%",
        background: "#ecfdf5",
        color: "#065f46",
        fontSize: Math.round(size * 0.32),
        fontWeight: 700,
        lineHeight: 1,
      }}
    >
      {getInitials(displayName)}
    </span>
  );
}

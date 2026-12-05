"use client";

export async function requestDesktopNotificationPermission(): Promise<NotificationPermission | "unsupported"> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  if (Notification.permission === "granted") {
    return "granted";
  }
  return await Notification.requestPermission();
}

export function triggerDesktopReminder(title: string, body: string, url = "/dashboard/care-log") {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission !== "granted") return false;

  const notification = new Notification(title, {
    body,
    icon: "/favicon.ico",
    tag: `canopy-${title}`,
  });

  notification.onclick = () => {
    window.focus();
    window.location.href = url;
    notification.close();
  };

  return true;
}
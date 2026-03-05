// utils/NotificationService.js

// ---- NoSQL-style Notification Store ----
export const saveNotification = (type, payload) => {
  const all = JSON.parse(localStorage.getItem("notifications")) || [];

  all.unshift({
    id: "NTF-" + Date.now(),
    type,
    payload,
    time: new Date().toLocaleString(),
    read: false,
  });

  localStorage.setItem("notifications", JSON.stringify(all));
};

// ---- WebSocket Simulation ----
export const socketEmit = (event, data) => {
  saveNotification(event, data);
  window.dispatchEvent(
    new CustomEvent("socket-message", { detail: { event, data } })
  );
};

// ---- Email Simulation ----
export const sendEmail = (to, subject, body) => {
  saveNotification("EMAIL", {
    to,
    subject,
    body,
  });
};

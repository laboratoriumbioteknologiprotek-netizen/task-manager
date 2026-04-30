import { useState, useEffect, useRef, useCallback } from "react";

/* ─── PRIORITY MATRIX CONFIG ─── */
const PRIORITY_MATRIX = {
  "urgent-important": {
    label: "Lakukan Segera",
    labelShort: "Segera",
    color: "#E8364E",
    gradient: "linear-gradient(135deg, #E8364E, #FF6B6B)",
    bg: "rgba(232, 54, 78, 0.07)",
    bgSolid: "rgba(232, 54, 78, 0.14)",
    glow: "0 0 20px rgba(232, 54, 78, 0.2)",
    icon: "🔥",
    desc: "Penting & Mendesak",
  },
  "not-urgent-important": {
    label: "Jadwalkan",
    labelShort: "Jadwal",
    color: "#F5A623",
    gradient: "linear-gradient(135deg, #F5A623, #FFCB5C)",
    bg: "rgba(245, 166, 35, 0.07)",
    bgSolid: "rgba(245, 166, 35, 0.14)",
    glow: "0 0 20px rgba(245, 166, 35, 0.2)",
    icon: "📅",
    desc: "Penting & Tidak Mendesak",
  },
  "urgent-not-important": {
    label: "Delegasikan",
    labelShort: "Delegasi",
    color: "#4A90D9",
    gradient: "linear-gradient(135deg, #4A90D9, #74B9FF)",
    bg: "rgba(74, 144, 217, 0.07)",
    bgSolid: "rgba(74, 144, 217, 0.14)",
    glow: "0 0 20px rgba(74, 144, 217, 0.2)",
    icon: "👋",
    desc: "Tidak Penting & Mendesak",
  },
  "not-urgent-not-important": {
    label: "Eliminasi",
    labelShort: "Nanti",
    color: "#8E8E9B",
    gradient: "linear-gradient(135deg, #8E8E9B, #B4B4C0)",
    bg: "rgba(142, 142, 155, 0.07)",
    bgSolid: "rgba(142, 142, 155, 0.14)",
    glow: "0 0 20px rgba(142, 142, 155, 0.15)",
    icon: "💤",
    desc: "Tidak Penting & Tidak Mendesak",
  },
};

const STORAGE_KEY = "eisenhower-tasks-v2";

const loadTasks = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) { console.error(e); }
  return [
    { id: 1, title: "Presentasi klien Q2", priority: "urgent-important", done: false, reminder: "", createdAt: Date.now() },
    { id: 2, title: "Belajar React Native", priority: "not-urgent-important", done: false, reminder: "", createdAt: Date.now() },
    { id: 3, title: "Balas email marketing", priority: "urgent-not-important", done: false, reminder: "", createdAt: Date.now() },
  ];
};

const formatTimeLeft = (d) => {
  if (!d) return null;
  const diff = new Date(d) - new Date();
  if (diff < 0) return { text: "Terlambat!", urgent: true };
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  if (hours > 24) return { text: `${Math.floor(hours / 24)} hari lagi`, urgent: false };
  if (hours > 0) return { text: `${hours}j ${mins}m lagi`, urgent: hours < 3 };
  return { text: `${mins} menit lagi`, urgent: true };
};

const formatDateTime = (d) => {
  if (!d) return "";
  const date = new Date(d);
  const days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} · ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
};

/* ─── CSS ─── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

:root {
  --bg-primary: #0F0F14;
  --bg-secondary: #1A1A24;
  --bg-card: rgba(255, 255, 255, 0.04);
  --bg-glass: rgba(255, 255, 255, 0.06);
  --border-subtle: rgba(255, 255, 255, 0.06);
  --border-light: rgba(255, 255, 255, 0.1);
  --text-primary: #F0F0F5;
  --text-secondary: #8A8A9A;
  --text-muted: #55556A;
  --accent: #6C5CE7;
  --accent-light: #A29BFE;
  --success: #2ED573;
  --danger: #E8364E;
  --font: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
}

* { margin: 0; padding: 0; box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
body { font-family: var(--font); background: var(--bg-primary); color: var(--text-primary); overflow-x: hidden; -webkit-font-smoothing: antialiased; }
::-webkit-scrollbar { width: 0; display: none; }

@keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
@keyframes slideDown { from { opacity: 0; transform: translate(-50%, -120%); } to { opacity: 1; transform: translate(-50%, 0); } }
@keyframes slideUp { from { opacity: 0; transform: translateY(100%); } to { opacity: 1; transform: translateY(0); } }
@keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
@keyframes float { 0%, 100% { transform: translateY(0px); } 33% { transform: translateY(-8px); } 66% { transform: translateY(4px); } }
@keyframes orb1 { 0%, 100% { transform: translate(0,0) scale(1); } 25% { transform: translate(60px,-40px) scale(1.1); } 50% { transform: translate(-30px,50px) scale(0.9); } 75% { transform: translate(40px,20px) scale(1.05); } }
@keyframes orb2 { 0%, 100% { transform: translate(0,0) scale(1); } 25% { transform: translate(-50px,30px) scale(0.95); } 50% { transform: translate(40px,-50px) scale(1.1); } 75% { transform: translate(-20px,-30px) scale(1); } }
@keyframes checkPop { 0% { transform: scale(0.8); } 50% { transform: scale(1.2); } 100% { transform: scale(1); } }
@keyframes notifGlow { 0% { box-shadow: 0 8px 32px rgba(108,92,231,0.3); } 50% { box-shadow: 0 8px 48px rgba(108,92,231,0.5); } 100% { box-shadow: 0 8px 32px rgba(108,92,231,0.3); } }

.task-card { transition: all 0.3s cubic-bezier(0.25,0.46,0.45,0.94); }
.task-card:active { transform: scale(0.98); }
.filter-chip { transition: all 0.25s ease; }
.filter-chip:active { transform: scale(0.95); }
.fab-btn { transition: all 0.3s cubic-bezier(0.25,0.46,0.45,0.94); }
.fab-btn:active { transform: scale(0.9) !important; }
.priority-btn { transition: all 0.2s ease; }
.priority-btn:active { transform: scale(0.97); }

input[type="text"], input[type="datetime-local"] { font-family: var(--font); }
input[type="text"]:focus, input[type="datetime-local"]:focus {
  border-color: var(--accent) !important;
  box-shadow: 0 0 0 3px rgba(108,92,231,0.15);
}
`;

/* ─── MAIN APP ─── */
export default function App() {
  const [tasks, setTasks] = useState(loadTasks);
  const [view, setView] = useState("list");
  const [editTask, setEditTask] = useState(null);
  const [filter, setFilter] = useState("all");
  const [showCompleted, setShowCompleted] = useState(false);
  const [notification, setNotification] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [formTitle, setFormTitle] = useState("");
  const [formPriority, setFormPriority] = useState("urgent-important");
  const [formReminder, setFormReminder] = useState("");
  const notifTimers = useRef({});
  const nextId = useRef(tasks.length > 0 ? Math.max(...tasks.map((t) => t.id)) + 1 : 1);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); } catch (e) { console.error(e); }
  }, [tasks]);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  // Reminder checker every 5s
  useEffect(() => {
    const check = () => {
      const now = new Date();
      tasks.forEach((t) => {
        if (!t.reminder || t.done || notifTimers.current[t.id]) return;
        const diff = new Date(t.reminder) - now;
        if (diff <= 0 && diff > -30000) {
          triggerNotification(t);
          notifTimers.current[t.id] = true;
        }
      });
    };
    check();
    const interval = setInterval(check, 5000);
    return () => clearInterval(interval);
  }, [tasks]);

  const triggerNotification = useCallback((task) => {
    setNotification(task);
    if ("Notification" in window && Notification.permission === "granted") {
      try {
        const n = new Notification("⏰ Pengingat Tugas", {
          body: task.title, icon: "/icon-192.png", badge: "/icon-192.png",
          tag: `task-${task.id}`, requireInteraction: true, vibrate: [200, 100, 200],
        });
        n.onclick = () => { window.focus(); n.close(); };
      } catch (e) { console.error(e); }
    }
    if ("vibrate" in navigator) navigator.vibrate([200, 100, 200, 100, 300]);
    setTimeout(() => setNotification(null), 8000);
  }, []);

  const saveTask = () => {
    if (!formTitle.trim()) return;
    if (editTask) {
      setTasks((prev) => prev.map((t) =>
        t.id === editTask.id ? { ...t, title: formTitle, priority: formPriority, reminder: formReminder } : t
      ));
      if (formReminder) delete notifTimers.current[editTask.id];
    } else {
      setTasks((prev) => [...prev, {
        id: nextId.current++, title: formTitle, priority: formPriority,
        done: false, reminder: formReminder, createdAt: Date.now(),
      }]);
    }
    resetForm(); setView("list");
  };

  const resetForm = () => { setFormTitle(""); setFormPriority("urgent-important"); setFormReminder(""); setEditTask(null); };
  const openEdit = (task) => { setEditTask(task); setFormTitle(task.title); setFormPriority(task.priority); setFormReminder(task.reminder || ""); setView("edit"); };
  const toggleDone = (id) => setTasks((p) => p.map((t) => t.id === id ? { ...t, done: !t.done } : t));
  const deleteTask = (id) => { setTasks((p) => p.filter((t) => t.id !== id)); setDeleteConfirm(null); };

  const filteredTasks = tasks.filter((t) => {
    if (!showCompleted && t.done) return false;
    return filter === "all" || t.priority === filter;
  });
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    const o = ["urgent-important", "not-urgent-important", "urgent-not-important", "not-urgent-not-important"];
    return o.indexOf(a.priority) - o.indexOf(b.priority);
  });
  const matrixTasks = Object.keys(PRIORITY_MATRIX).reduce((acc, k) => {
    acc[k] = tasks.filter((t) => t.priority === k && (!t.done || showCompleted));
    return acc;
  }, {});
  const stats = { total: tasks.filter((t) => !t.done).length, done: tasks.filter((t) => t.done).length };

  /* ── Background ── */
  const BG = () => (
    <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
      <div style={{ position: "absolute", width: 280, height: 280, borderRadius: "50%", background: "radial-gradient(circle, rgba(108,92,231,0.12) 0%, transparent 70%)", top: -60, right: -60, animation: "orb1 20s ease-in-out infinite" }} />
      <div style={{ position: "absolute", width: 220, height: 220, borderRadius: "50%", background: "radial-gradient(circle, rgba(232,54,78,0.08) 0%, transparent 70%)", bottom: 120, left: -40, animation: "orb2 25s ease-in-out infinite" }} />
      <div style={{ position: "absolute", width: 180, height: 180, borderRadius: "50%", background: "radial-gradient(circle, rgba(245,166,35,0.06) 0%, transparent 70%)", top: "40%", right: "20%", animation: "orb1 30s ease-in-out infinite reverse" }} />
    </div>
  );

  /* ── Notification ── */
  const Notif = () => notification && (
    <div style={{
      position: "fixed", top: 16, left: "50%", transform: "translateX(-50%)",
      maxWidth: 400, width: "calc(100% - 32px)", zIndex: 9999,
      background: "linear-gradient(135deg, rgba(108,92,231,0.95), rgba(162,155,254,0.9))",
      backdropFilter: "blur(20px)", borderRadius: 20,
      padding: "16px 20px", display: "flex", alignItems: "center", gap: 14,
      animation: "slideDown 0.5s cubic-bezier(0.34,1.56,0.64,1), notifGlow 2s ease-in-out infinite",
      border: "1px solid rgba(255,255,255,0.15)",
    }}>
      <div style={{ width: 44, height: 44, borderRadius: 14, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, animation: "pulse 1s ease-in-out infinite" }}>⏰</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.7)", letterSpacing: 1.5, textTransform: "uppercase" }}>Pengingat</div>
        <div style={{ fontSize: 15, fontWeight: 600, color: "#fff", marginTop: 3 }}>{notification.title}</div>
      </div>
      <button onClick={() => setNotification(null)} style={{ background: "rgba(255,255,255,0.15)", border: "none", width: 32, height: 32, borderRadius: 10, color: "#fff", fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
    </div>
  );

  /* ── Delete Modal ── */
  const DelModal = () => deleteConfirm && (
    <div onClick={() => setDeleteConfirm(null)} style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(12px)",
      zIndex: 9999, display: "flex", alignItems: "flex-end", justifyContent: "center", padding: 16,
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        background: "var(--bg-secondary)", borderRadius: 24, width: "100%", maxWidth: 400,
        overflow: "hidden", marginBottom: 16, animation: "slideUp 0.3s cubic-bezier(0.34,1.56,0.64,1)",
        border: "1px solid var(--border-subtle)",
      }}>
        <div style={{ textAlign: "center", padding: "28px 20px 0" }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: "rgba(232,54,78,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, margin: "0 auto 16px" }}>🗑️</div>
          <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>Hapus tugas ini?</div>
          <div style={{ fontSize: 17, fontWeight: 700, color: "var(--text-primary)", marginTop: 6 }}>{deleteConfirm.title}</div>
        </div>
        <div style={{ padding: "20px 16px 8px", display: "flex", flexDirection: "column", gap: 8 }}>
          <button onClick={() => deleteTask(deleteConfirm.id)} style={{ width: "100%", padding: 16, borderRadius: 14, border: "none", cursor: "pointer", background: "linear-gradient(135deg, #E8364E, #FF6B6B)", color: "#fff", fontSize: 16, fontWeight: 700, fontFamily: "var(--font)" }}>Hapus</button>
          <button onClick={() => setDeleteConfirm(null)} style={{ width: "100%", padding: 16, borderRadius: 14, cursor: "pointer", border: "1px solid var(--border-light)", background: "transparent", color: "var(--text-secondary)", fontSize: 16, fontWeight: 500, fontFamily: "var(--font)" }}>Batal</button>
        </div>
      </div>
    </div>
  );

  /* ── Task Card ── */
  const Card = ({ task, index }) => {
    const p = PRIORITY_MATRIX[task.priority];
    const tl = formatTimeLeft(task.reminder);
    return (
      <div className="task-card" style={{ background: "var(--bg-card)", borderRadius: 18, marginBottom: 10, border: "1px solid var(--border-subtle)", overflow: "hidden", animation: `fadeUp 0.4s ease ${index * 0.06}s both`, position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: p.gradient, borderRadius: "3px 0 0 3px" }} />
        <div style={{ display: "flex", alignItems: "center", padding: "16px 14px 16px 18px", gap: 14 }}>
          <button onClick={() => toggleDone(task.id)} style={{
            width: 28, height: 28, borderRadius: 10, flexShrink: 0,
            border: task.done ? "none" : `2px solid ${p.color}40`,
            background: task.done ? p.gradient : "transparent",
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.3s", animation: task.done ? "checkPop 0.3s ease" : "none",
          }}>
            {task.done && <span style={{ color: "#fff", fontSize: 13, fontWeight: 800 }}>✓</span>}
          </button>
          <div style={{ flex: 1, minWidth: 0, cursor: "pointer" }} onClick={() => openEdit(task)}>
            <div style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.4, color: task.done ? "var(--text-muted)" : "var(--text-primary)", textDecoration: task.done ? "line-through" : "none", transition: "all 0.3s" }}>{task.title}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 7, flexWrap: "wrap" }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: p.color, background: p.bg, padding: "4px 10px", borderRadius: 8, letterSpacing: 0.3, border: `1px solid ${p.color}15` }}>{p.icon} {p.labelShort}</span>
              {task.reminder && (
                <span style={{ fontSize: 11, fontWeight: tl?.urgent ? 700 : 500, color: tl?.urgent ? "var(--danger)" : "var(--text-secondary)", display: "flex", alignItems: "center", gap: 4, animation: tl?.urgent ? "pulse 2s ease-in-out infinite" : "none" }}>
                  <span style={{ fontSize: 12 }}>🔔</span> {tl ? tl.text : formatDateTime(task.reminder)}
                </span>
              )}
            </div>
          </div>
          <button onClick={() => setDeleteConfirm(task)} style={{ background: "none", border: "none", color: "var(--text-muted)", fontSize: 20, cursor: "pointer", padding: 6, borderRadius: 8 }}>⋮</button>
        </div>
      </div>
    );
  };

  /* ── Matrix ── */
  const Matrix = () => (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 14 }}>
      {Object.entries(PRIORITY_MATRIX).map(([key, p]) => (
        <div key={key} style={{ background: "var(--bg-card)", borderRadius: 20, padding: 16, minHeight: 150, position: "relative", overflow: "hidden", border: "1px solid var(--border-subtle)", animation: "fadeUp 0.5s ease both" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: p.gradient }} />
          <div style={{ position: "absolute", top: -20, right: -20, width: 80, height: 80, borderRadius: "50%", background: `radial-gradient(circle, ${p.color}10, transparent)` }} />
          <div style={{ fontSize: 24, marginBottom: 6, animation: "float 6s ease-in-out infinite" }}>{p.icon}</div>
          <div style={{ fontSize: 13, fontWeight: 800, color: p.color, marginBottom: 3 }}>{p.label}</div>
          <div style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 12, lineHeight: 1.4 }}>{p.desc}</div>
          {matrixTasks[key].length === 0
            ? <div style={{ fontSize: 11, color: "var(--text-muted)", fontStyle: "italic", opacity: 0.6 }}>Belum ada tugas</div>
            : matrixTasks[key].map((t) => (
              <div key={t.id} onClick={() => openEdit(t)} style={{ fontSize: 13, fontWeight: 500, cursor: "pointer", color: t.done ? "var(--text-muted)" : "var(--text-primary)", textDecoration: t.done ? "line-through" : "none", padding: "7px 0", borderBottom: "1px solid var(--border-subtle)", display: "flex", alignItems: "center", gap: 8, lineHeight: 1.3 }}>
                <span style={{ width: 7, height: 7, borderRadius: 4, flexShrink: 0, background: t.done ? "var(--text-muted)" : p.gradient, boxShadow: t.done ? "none" : p.glow }} />
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</span>
              </div>
            ))
          }
          <div style={{ fontSize: 32, fontWeight: 900, position: "absolute", bottom: 8, right: 14, color: `${p.color}12`, fontFamily: "var(--font)" }}>{matrixTasks[key].length}</div>
        </div>
      ))}
    </div>
  );

  /* ── Form ── */
  const Form = () => (
    <div style={{ padding: "0 4px", animation: "fadeUp 0.4s ease" }}>
      <div style={{ marginTop: 24 }}>
        <label style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)", letterSpacing: 1.5, textTransform: "uppercase", display: "block", marginBottom: 10 }}>Nama Tugas</label>
        <input type="text" value={formTitle} onChange={(e) => setFormTitle(e.target.value)} placeholder="Apa yang perlu dikerjakan?" autoFocus
          style={{ width: "100%", padding: "16px 18px", borderRadius: 14, border: "1.5px solid var(--border-light)", fontSize: 16, fontWeight: 500, outline: "none", background: "var(--bg-card)", color: "var(--text-primary)", transition: "all 0.2s" }} />
      </div>
      <div style={{ marginTop: 28 }}>
        <label style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)", letterSpacing: 1.5, textTransform: "uppercase", display: "block", marginBottom: 12 }}>Prioritas</label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {Object.entries(PRIORITY_MATRIX).map(([key, p]) => {
            const on = formPriority === key;
            return (
              <button key={key} className="priority-btn" onClick={() => setFormPriority(key)} style={{
                padding: "16px 14px", borderRadius: 16, cursor: "pointer", textAlign: "left",
                border: on ? `2px solid ${p.color}` : "2px solid var(--border-subtle)",
                background: on ? p.bgSolid : "var(--bg-card)", fontFamily: "var(--font)", position: "relative", overflow: "hidden",
              }}>
                {on && <div style={{ position: "absolute", top: -10, right: -10, width: 50, height: 50, borderRadius: "50%", background: `radial-gradient(circle, ${p.color}20, transparent)` }} />}
                <div style={{ fontSize: 22, marginBottom: 6 }}>{p.icon}</div>
                <div style={{ fontSize: 13, fontWeight: 800, color: on ? p.color : "var(--text-secondary)" }}>{p.label}</div>
                <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 3, lineHeight: 1.3 }}>{p.desc}</div>
              </button>
            );
          })}
        </div>
      </div>
      <div style={{ marginTop: 28 }}>
        <label style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)", letterSpacing: 1.5, textTransform: "uppercase", display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
          <span style={{ fontSize: 14 }}>🔔</span> Pengingat
        </label>
        <input type="datetime-local" value={formReminder} onChange={(e) => setFormReminder(e.target.value)}
          style={{ width: "100%", padding: "16px 18px", borderRadius: 14, border: "1.5px solid var(--border-light)", fontSize: 15, fontWeight: 500, outline: "none", background: "var(--bg-card)", color: "var(--text-primary)", colorScheme: "dark", transition: "all 0.2s" }} />
        {formReminder ? (
          <button onClick={() => setFormReminder("")} style={{ marginTop: 10, background: "none", border: "none", color: "var(--danger)", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "var(--font)", padding: 0 }}>✕ Hapus pengingat</button>
        ) : (
          <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
            {[{ label: "30 mnt", ms: 1800000 }, { label: "1 jam", ms: 3600000 }, { label: "3 jam", ms: 10800000 }, { label: "Besok 9 pagi", ms: null }].map((q) => (
              <button key={q.label} onClick={() => {
                let d;
                if (q.ms) { d = new Date(Date.now() + q.ms); }
                else { d = new Date(); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); }
                setFormReminder(d.toISOString().slice(0, 16));
              }} style={{
                padding: "8px 14px", borderRadius: 10, background: "var(--bg-glass)",
                border: "1px solid var(--border-subtle)", color: "var(--accent-light)",
                fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "var(--font)",
              }}>{q.label}</button>
            ))}
          </div>
        )}
      </div>
      <button onClick={saveTask} disabled={!formTitle.trim()} style={{
        width: "100%", padding: 18, borderRadius: 16, border: "none",
        background: formTitle.trim() ? "linear-gradient(135deg, #6C5CE7, #A29BFE)" : "var(--bg-glass)",
        color: formTitle.trim() ? "#fff" : "var(--text-muted)",
        fontSize: 17, fontWeight: 700, cursor: formTitle.trim() ? "pointer" : "default",
        marginTop: 36, fontFamily: "var(--font)", transition: "all 0.3s",
        boxShadow: formTitle.trim() ? "0 8px 32px rgba(108,92,231,0.3)" : "none",
      }}>{editTask ? "Simpan Perubahan" : "Tambah Tugas"}</button>
    </div>
  );

  /* ── Chips ── */
  const Chips = () => (
    <div style={{ display: "flex", gap: 8, overflowX: "auto", padding: "14px 0 6px", scrollbarWidth: "none" }}>
      {[{ key: "all", label: "Semua", color: "var(--accent)" }, ...Object.entries(PRIORITY_MATRIX).map(([k, v]) => ({ key: k, label: `${v.icon} ${v.labelShort}`, color: v.color }))].map((f) => {
        const on = filter === f.key;
        return (
          <button key={f.key} className="filter-chip" onClick={() => setFilter(f.key)} style={{
            padding: "8px 16px", borderRadius: 12, border: "none", cursor: "pointer",
            background: on ? (f.key === "all" ? "linear-gradient(135deg, #6C5CE7, #A29BFE)" : f.color) : "var(--bg-glass)",
            color: on ? "#fff" : "var(--text-secondary)",
            fontSize: 13, fontWeight: 700, whiteSpace: "nowrap", fontFamily: "var(--font)",
            boxShadow: on ? `0 4px 16px ${f.key === "all" ? "rgba(108,92,231,0.3)" : f.color + "30"}` : "none",
          }}>{f.label}</button>
        );
      })}
    </div>
  );

  const Tab = ({ icon, label, active, onClick }) => (
    <button onClick={onClick} style={{ background: "none", border: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, cursor: "pointer", padding: "6px 24px", fontFamily: "var(--font)", position: "relative" }}>
      {active && <div style={{ position: "absolute", top: -8, width: 20, height: 3, borderRadius: 2, background: "linear-gradient(90deg, #6C5CE7, #A29BFE)" }} />}
      <span style={{ fontSize: 22, transition: "all 0.2s", filter: active ? "none" : "grayscale(1) opacity(0.4)" }}>{icon}</span>
      <span style={{ fontSize: 10, fontWeight: active ? 700 : 500, color: active ? "var(--accent-light)" : "var(--text-muted)" }}>{label}</span>
    </button>
  );

  return (
    <div style={{ maxWidth: 430, margin: "0 auto", minHeight: "100vh", position: "relative", background: "var(--bg-primary)" }}>
      <style>{CSS}</style>
      <BG />
      <Notif />
      <DelModal />

      <div style={{ position: "relative", zIndex: 1 }}>
        {/* Header */}
        <div style={{ padding: "20px 22px 14px", position: "sticky", top: 0, zIndex: 100, background: "rgba(15,15,20,0.8)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)", borderBottom: "1px solid var(--border-subtle)" }}>
          {view === "add" || view === "edit" ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <button onClick={() => { resetForm(); setView("list"); }} style={{ background: "none", border: "none", color: "var(--accent-light)", fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "var(--font)", padding: 0, display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ fontSize: 18 }}>‹</span> Kembali
              </button>
              <span style={{ fontSize: 17, fontWeight: 700, color: "var(--text-primary)" }}>{view === "edit" ? "Edit Tugas" : "Tugas Baru"}</span>
              <div style={{ width: 70 }} />
            </div>
          ) : (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
              <div>
                <div style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 500, letterSpacing: 0.5 }}>
                  {new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" })}
                </div>
                <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: -0.5, marginTop: 4, background: "linear-gradient(135deg, var(--text-primary), var(--text-secondary))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  {stats.total} Tugas
                </div>
              </div>
              {stats.done > 0 && (
                <button onClick={() => setShowCompleted(!showCompleted)} style={{
                  background: showCompleted ? "linear-gradient(135deg, #2ED573, #7BED9F)" : "var(--bg-glass)",
                  border: showCompleted ? "none" : "1px solid var(--border-subtle)",
                  borderRadius: 12, padding: "7px 14px", cursor: "pointer",
                  fontSize: 12, fontWeight: 700, fontFamily: "var(--font)",
                  color: showCompleted ? "#fff" : "var(--text-secondary)", transition: "all 0.3s",
                }}>✓ {stats.done}</button>
              )}
            </div>
          )}
        </div>

        {/* Body */}
        <div style={{ padding: "0 18px 130px" }}>
          {(view === "list" || view === "matrix") && <Chips />}
          {view === "list" && (
            <div style={{ marginTop: 10 }}>
              {sortedTasks.length === 0 ? (
                <div style={{ textAlign: "center", padding: "70px 20px", animation: "fadeUp 0.5s ease" }}>
                  <div style={{ fontSize: 56, marginBottom: 16, animation: "float 4s ease-in-out infinite" }}>📋</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "var(--text-secondary)" }}>Belum ada tugas</div>
                  <div style={{ fontSize: 14, color: "var(--text-muted)", marginTop: 6 }}>Tekan + untuk menambah tugas baru</div>
                </div>
              ) : sortedTasks.map((t, i) => <Card key={t.id} task={t} index={i} />)}
            </div>
          )}
          {view === "matrix" && <Matrix />}
          {(view === "add" || view === "edit") && <Form />}
        </div>
      </div>

      {/* FAB */}
      {(view === "list" || view === "matrix") && (
        <button className="fab-btn" onClick={() => { resetForm(); setView("add"); }} style={{
          position: "fixed", bottom: 96, right: "calc(50% - 195px)",
          width: 60, height: 60, borderRadius: 20, border: "none",
          background: "linear-gradient(135deg, #6C5CE7, #A29BFE)",
          color: "#fff", fontSize: 30, fontWeight: 300, cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 8px 32px rgba(108,92,231,0.4), 0 0 0 4px rgba(108,92,231,0.1)", zIndex: 50,
        }}>+</button>
      )}

      {/* Tab Bar */}
      {(view === "list" || view === "matrix") && (
        <div style={{
          position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
          maxWidth: 430, width: "100%", display: "flex", justifyContent: "space-around",
          padding: "10px 0 28px",
          background: "linear-gradient(to top, rgba(15,15,20,0.98), rgba(15,15,20,0.85))",
          backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
          borderTop: "1px solid var(--border-subtle)", zIndex: 100,
        }}>
          <Tab icon="📝" label="Daftar" active={view === "list"} onClick={() => setView("list")} />
          <Tab icon="⊞" label="Matriks" active={view === "matrix"} onClick={() => setView("matrix")} />
        </div>
      )}
    </div>
  );
}

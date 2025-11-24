/* -------------------------------------------------------
   🌐 GLOBAL APP SCRIPT
   Handles:
   - Theme switching (light/dark)
   - Authentication area updates
   - Auto user loading
------------------------------------------------------- */

const API_BASE = "/api";
const root = document.documentElement;
const toggle = document.getElementById("themeToggle");
const authArea = document.getElementById("authArea");

/* -------------------------------------------------------
   🌙 THEME TOGGLE
------------------------------------------------------- */
function applyTheme(theme) {
  if (theme === "dark") {
    document.body.classList.add("dark-mode", "transition-theme");
    if (toggle) toggle.textContent = "🌞";
  } else {
    document.body.classList.remove("dark-mode");
    document.body.classList.add("transition-theme");
    if (toggle) toggle.textContent = "🌙";
  }
}

const savedTheme = localStorage.getItem("theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

if (toggle) {
  toggle.addEventListener("click", () => {
    toggle.classList.add("animate");
    setTimeout(() => {
      toggle.classList.remove("animate");
      const isDark = document.body.classList.contains("dark-mode");
      const newTheme = isDark ? "light" : "dark";
      applyTheme(newTheme);
      localStorage.setItem("theme", newTheme);
    }, 300);
  });
}

/* -------------------------------------------------------
   👤 USER AUTH MANAGEMENT
------------------------------------------------------- */
async function getUser() {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: "Bearer " + token },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error("User fetch failed:", err);
    return null;
  }
}

async function updateAuthArea() {
  if (!authArea) return;
  const user = await getUser();

  if (user) {
    authArea.innerHTML = `
      <span>👤 ${user.username}</span>
      <button onclick="logout()">Logout</button>
    `;
  } else {
    authArea.innerHTML = `
      <a href="login.html">Login</a> |
      <a href="register.html">Register</a>
    `;
  }
}

function logout() {
  localStorage.removeItem("token");
  updateAuthArea();
}

/* -------------------------------------------------------
   🚀 INIT
------------------------------------------------------- */
updateAuthArea();
// Shared header authentication logic
function updateAuthArea() {
  const authDiv = document.getElementById("authArea");
  const token = localStorage.getItem("token");

  if (token) {
    try {
      const decoded = jwt_decode(token);
      authDiv.innerHTML = `
        👤 Welcome, <b>${decoded.username}</b> |
        <a href="#" onclick="logout()">🚪 Logout</a>
      `;
    } catch (e) {
      localStorage.removeItem("token");
      authDiv.innerHTML = `
        <a href="login.html">🔑 Sign in</a> |
        <a href="register.html">📝 Register</a>
      `;
    }
  } else {
    authDiv.innerHTML = `
      <a href="login.html">🔑 Sign in</a> |
      <a href="register.html">📝 Register</a>
    `;
  }
}

function logout() {
  localStorage.removeItem("token");
  updateAuthArea();
  window.location = "index.html"; // go home after logout
}

// Auto-run on page load
document.addEventListener("DOMContentLoaded", updateAuthArea);

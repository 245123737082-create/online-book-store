// frontend/js/main.js
document.addEventListener("DOMContentLoaded", () => {
  const user = getLoggedUser ? getLoggedUser() : JSON.parse(localStorage.getItem("loggedUser"));
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  const welcomeEl = document.getElementById("welcomeName");
  if (welcomeEl) welcomeEl.innerText = `Welcome, ${user.name || user.fullName || user.email}`;

  // Inject dashboard box if dashboard container exists
  const dash = document.getElementById("dashboard");
  if (dash) {
    dash.innerHTML = `
      <div class="dash-box">
        <div class="avatar">${(user.name||user.fullName||"U").charAt(0).toUpperCase()}</div>
        <h3>${user.name || user.fullName || user.email}</h3>
        <p style="opacity:.9">${user.email || ""}</p>
        <button id="logoutBtn" class="btn">Logout</button>
      </div>
    `;
    const logoutBtn = document.getElementById("logoutBtn");
    logoutBtn && logoutBtn.addEventListener("click", () => { logoutUser(); });
  }
});

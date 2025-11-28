// frontend/js/common.js
// Session helpers used across all pages

function saveUserSession(user) {
  localStorage.setItem("loggedUser", JSON.stringify(user));
}

function getLoggedUser() {
  const u = localStorage.getItem("loggedUser");
  return u ? JSON.parse(u) : null;
}

function logoutUser() {
  localStorage.removeItem("loggedUser");
  window.location.href = "login.html";
}

function requireLogin() {
  const user = getLoggedUser();
  if (!user) {
    window.location.href = "login.html";
    return null;
  }
  return user;
}

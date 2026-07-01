const authCard = document.getElementById("authCard");
const dashboard = document.getElementById("dashboard");
const showSignin = document.getElementById("showSignin");
const showSignup = document.getElementById("showSignup");
const signinForm = document.getElementById("signinForm");
const signupForm = document.getElementById("signupForm");
const message = document.getElementById("message");
const userName = document.getElementById("userName");
const logoutBtn = document.getElementById("logout");

const TOKEN_KEY = "arcsslabs_token";

function showMessage(text, isError = false) {
  message.textContent = text;
  message.style.color = isError ? "#fca5a5" : "#86efac";
}

function setAuthMode(mode) {
  if (mode === "signin") {
    showSignin.classList.add("active");
    showSignup.classList.remove("active");
    signinForm.classList.add("active");
    signupForm.classList.remove("active");
  } else {
    showSignup.classList.add("active");
    showSignin.classList.remove("active");
    signupForm.classList.add("active");
    signinForm.classList.remove("active");
  }
  showMessage("");
}

function setSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem("arcsslabs_user", JSON.stringify(user));
  userName.textContent = user.name;
  authCard.classList.add("hidden");
  dashboard.classList.remove("hidden");
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem("arcsslabs_user");
  dashboard.classList.add("hidden");
  authCard.classList.remove("hidden");
}

async function callApi(path, payload) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
}

showSignin.addEventListener("click", () => setAuthMode("signin"));
showSignup.addEventListener("click", () => setAuthMode("signup"));

signinForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const data = await callApi("/api/signin", {
      email: document.getElementById("signinEmail").value,
      password: document.getElementById("signinPassword").value
    });
    setSession(data.token, data.user);
    showMessage("Signed in successfully.");
  } catch (error) {
    showMessage(error.message, true);
  }
});

signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const data = await callApi("/api/signup", {
      name: document.getElementById("signupName").value,
      email: document.getElementById("signupEmail").value,
      password: document.getElementById("signupPassword").value
    });
    setSession(data.token, data.user);
    showMessage("Account created successfully.");
  } catch (error) {
    showMessage(error.message, true);
  }
});

logoutBtn.addEventListener("click", () => {
  clearSession();
  showMessage("Logged out.");
});

window.addEventListener("load", () => {
  const token = localStorage.getItem(TOKEN_KEY);
  const user = localStorage.getItem("arcsslabs_user");
  if (token && user) {
    try {
      setSession(token, JSON.parse(user));
    } catch {
      clearSession();
    }
  }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }
});

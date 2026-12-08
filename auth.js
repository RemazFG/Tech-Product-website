const signupForm = document.getElementById("signup-form");
const authMessage = document.getElementById("auth-message");

function showMessage(text, type) {
    authMessage.textContent = text;
    authMessage.className = `auth-message ${type}`;
    authMessage.style.display = "block";
}

if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const btn = document.getElementById("signup-btn");
        btn.disabled = true;
        btn.textContent = "Creating account...";

        const formData = new FormData(signupForm);

        try {
            const response = await fetch("signup.php", {
                method: "POST",
                body: formData
            });
            const result = await response.json();

            if (result.success) {
                showMessage("Account created! Redirecting...", "success");
                setTimeout(() => {
                    window.location.href = "account.html";
                }, 1200);
            } else {
                showMessage(result.message || "Something went wrong.", "error");
                btn.disabled = false;
                btn.textContent = "Create Account";
            }
        } catch (err) {
            showMessage("Could not connect to the server. Make sure PHP/XAMPP is running.", "error");
            btn.disabled = false;
            btn.textContent = "Create Account";
        }
    });
}

// login form submission

const loginForm = document.getElementById("login-form");

if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const btn = document.getElementById("login-btn");
        btn.disabled = true;
        btn.textContent = "Logging in...";

        const formData = new FormData(loginForm);

        try {
            const response = await fetch("login.php", {
                method: "POST",
                body: formData
            });
            const result = await response.json();

            if (result.success) {
                showMessage("Login successful! Redirecting...", "success");
                setTimeout(() => {
                    window.location.href = "account.html";
                }, 1000);
            } else {
                showMessage(result.message || "Invalid email or password.", "error");
                btn.disabled = false;
                btn.textContent = "Login";
            }
        } catch (err) {
            showMessage("Could not connect to the server. Make sure PHP/XAMPP is running.", "error");
            btn.disabled = false;
            btn.textContent = "Login";
        }
    });
}
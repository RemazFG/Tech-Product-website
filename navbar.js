async function updateNavbarAuth() {
    const signupBtn = document.querySelector('.nav-actions a[href="signup.html"]');
    if (!signupBtn) return;

    try {
        const res = await fetch("account.php");
        const data = await res.json();

        if (data.logged_in) {
            const initials = data.user.name
                .split(" ")
                .map(n => n[0])
                .join("")
                .slice(0, 2);

            const avatarLink = document.createElement("a");
            avatarLink.href = "account.html";
            avatarLink.className = "nav-avatar";
            avatarLink.title = `${data.user.name} — My Account`;
            avatarLink.textContent = initials || "ST";

            signupBtn.replaceWith(avatarLink);
        }
    } catch (err) {
        // Keep Sign Up button if server check fails
    }
}

updateNavbarAuth();
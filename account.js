// 1. Update Navbar Cart Badge
function updateCartBadge() {
    const badge = document.getElementById("cart-badge");
    if (!badge) return;
    const currentCart = JSON.parse(localStorage.getItem("socoCart")) || [];
    const totalItems = currentCart.reduce((sum, item) => sum + item.qty, 0);
    badge.textContent = totalItems;
    badge.style.display = totalItems > 0 ? "flex" : "none";
}
updateCartBadge();

// 2. Load Logged-In User from PHP Session
async function loadUserProfile() {
    try {
        const res = await fetch("account.php");
        const data = await res.json();

        if (!data.logged_in) {
            window.location.href = "login.html";
            return;
        }

        document.getElementById("welcome-user").textContent = `Signed in as ${data.user.name}`;
        document.getElementById("acc-name").value = data.user.name;
        document.getElementById("acc-email").value = data.user.email;

        // Set avatar initials
        const initials = data.user.name.split(" ").map(n => n[0]).join("").slice(0, 2);
        document.getElementById("user-avatar").textContent = initials || "ST";
    } catch (err) {
        console.error("Failed to load profile:", err);
    }
}
loadUserProfile();

// 3. Tab Switching
const tabs = document.querySelectorAll(".account-tab");
const panels = document.querySelectorAll(".account-panel");

tabs.forEach(tab => {
    tab.addEventListener("click", () => {
        tabs.forEach(t => t.classList.remove("active"));
        panels.forEach(p => p.classList.remove("active"));

        tab.classList.add("active");
        document.getElementById(`tab-${tab.dataset.tab}`).classList.add("active");
    });
});

// 4. Password Modal Open / Close
const passwordModal = document.getElementById("password-modal");
const passwordForm = document.getElementById("password-form");
const passwordMsg = document.getElementById("password-msg");

function closePasswordModal() {
    passwordModal.classList.remove("active");
    passwordForm.reset();
    passwordMsg.style.display = "none";
}

document.getElementById("open-password-modal").addEventListener("click", () => {
    passwordModal.classList.add("active");
});

document.getElementById("close-password-modal").addEventListener("click", closePasswordModal);
document.getElementById("cancel-password-modal").addEventListener("click", closePasswordModal);
passwordModal.addEventListener("click", (e) => {
    if (e.target === passwordModal) closePasswordModal();
});

// 5. Submit Password Change to PHP
passwordForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const newPass = document.getElementById("new-password").value;
    const confirmPass = document.getElementById("confirm-password").value;

    if (newPass !== confirmPass) {
        passwordMsg.textContent = "New passwords do not match.";
        passwordMsg.className = "auth-message error";
        passwordMsg.style.display = "block";
        return;
    }

    const btn = document.getElementById("save-password-btn");
    btn.disabled = true;
    btn.textContent = "Updating...";

    try {
        const res = await fetch("update-password.php", {
            method: "POST",
            body: new FormData(passwordForm)
        });
        const result = await res.json();

        passwordMsg.textContent = result.message;
        passwordMsg.className = `auth-message ${result.success ? "success" : "error"}`;
        passwordMsg.style.display = "block";

        if (result.success) {
            setTimeout(closePasswordModal, 1200);
        }
    } catch (err) {
        passwordMsg.textContent = "Server error. Please try again.";
        passwordMsg.className = "auth-message error";
        passwordMsg.style.display = "block";
    } finally {
        btn.disabled = false;
        btn.textContent = "Update Password";
    }
});

// 6. Log Out
document.getElementById("logout-btn").addEventListener("click", async () => {
    await fetch("logout.php");
    localStorage.removeItem("socoCart");
    localStorage.removeItem("socoCheckoutTotal");
    window.location.href = "login.html";
});

// Save Profile Changes
const profileForm = document.getElementById("profile-form");

if (profileForm) {
    profileForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const newName = document.getElementById("acc-name").value.trim();
        const formData = new FormData();
        formData.append("name", newName);

        try {
            const res = await fetch("update-profile.php", {
                method: "POST",
                body: formData
            });
            const result = await res.json();

            if (result.success) {
                // Update page text and avatar initials immediately
                document.getElementById("welcome-user").textContent = `Signed in as ${result.name}`;
                const initials = result.name.split(" ").map(n => n[0]).join("").slice(0, 2);
                document.getElementById("user-avatar").textContent = initials || "ST";

                const navAvatar = document.querySelector(".nav-avatar");
                if (navAvatar) navAvatar.textContent = initials || "ST";

                alert("Profile updated successfully!");
            } else {
                alert(result.message || "Update failed.");
            }
        } catch (err) {
            alert("Server error. Please try again.");
        }
    });
}

// 7. Load & Render Saved Products from MySQL
async function renderSavedProducts() {
    const savedGrid = document.getElementById("saved-products-grid");
    if (!savedGrid) return;

    try {
        const res = await fetch("get-saved.php");
        const data = await res.json();
        const saved = data.products || [];

        if (saved.length === 0) {
            savedGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 2rem 0; color: #6b7280;">
                    <p style="margin-bottom: 1rem;">You haven't saved any products yet.</p>
                    <a href="index.html#products" class="btn-primary">Browse Products</a>
                </div>
            `;
            return;
        }

        savedGrid.innerHTML = "";

        saved.forEach(product => {
            const card = document.createElement("div");
            card.className = "product-card";
            card.innerHTML = `
                <div>
                    <div class="img-placeholder">
                        ${product.image ? `<img src="${product.image}" alt="${product.name}">` : "Image"}
                    </div>
                    <div class="product-card-info">
                        <strong>${product.name}</strong>
                        <strong>$${product.price.toLocaleString()}</strong>
                    </div>
                </div>
                <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
                    <a href="product-detail.html?id=${product.id}" class="btn-primary" style="flex: 1; text-align: center;">View</a>
                    <button type="button" class="btn-outline-dark remove-saved-btn" style="padding: 0.5rem 0.75rem;">Remove</button>
                </div>
            `;

            card.querySelector(".remove-saved-btn").addEventListener("click", () => {
                removeSavedProduct(product.id);
            });

            savedGrid.appendChild(card);
        });
    } catch (err) {
        console.error("Failed to load saved products:", err);
    }
}

async function removeSavedProduct(id) {
    try {
        await fetch("toggle-saved.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ product_id: id })
        });
        renderSavedProducts();
    } catch (err) {
        alert("Could not remove saved product.");
    }
}

renderSavedProducts();

// 8. Load Order History from MySQL
async function loadOrderHistory() {
    const tbody = document.getElementById("order-history-body");
    if (!tbody) return;

    try {
        const res = await fetch("get-orders.php");
        const data = await res.json();

        if (!data.success || data.orders.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 2rem; color: #6b7280;">
                        You haven't placed any orders yet.
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = "";

        data.orders.forEach(order => {
            const dateStr = new Date(order.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric"
            });
            const statusClass = order.status.toLowerCase() === "delivered" ? "delivered" : "processing";

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>#ST-${order.id}</strong></td>
                <td>${order.items_summary || "Tech Gear"}</td>
                <td>${dateStr}</td>
                <td>$${parseFloat(order.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                <td><span class="status-badge ${statusClass}">${order.status}</span></td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        console.error("Failed to load order history:", err);
    }
}

loadOrderHistory();
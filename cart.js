let cart = JSON.parse(localStorage.getItem("socoCart")) || [];
let discountPercent = 0;
let appliedCoupon = "";

const emptyCartEl = document.getElementById("empty-cart");
const cartContentEl = document.getElementById("cart-content");
const cartBodyEl = document.getElementById("cart-items-body");
const subtotalEl = document.getElementById("cart-subtotal");
const discountRowEl = document.getElementById("discount-row");
const discountEl = document.getElementById("cart-discount");
const couponLabelEl = document.getElementById("coupon-code-label");
const totalEl = document.getElementById("cart-total");
const couponInput = document.getElementById("coupon-input");
const couponMsg = document.getElementById("coupon-msg");

function saveCart() {
    localStorage.setItem("socoCart", JSON.stringify(cart));
}

function renderCart() {
    updateCartBadge();
    if (cart.length === 0) {
        emptyCartEl.style.display = "block";
        cartContentEl.style.display = "none";
        return;
    }

    emptyCartEl.style.display = "none";
    cartContentEl.style.display = "grid";
    cartBodyEl.innerHTML = "";

    let subtotal = 0;

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.qty;
        subtotal += itemTotal;

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>
                <div class="cart-product-cell">
                    <div class="cart-thumb">
                        ${item.image ? `<img src="${item.image}" alt="${item.name}">` : "Img"}
                    </div>
                    <div>
                        <span class="cart-product-name">${item.name}</span>
                        <span class="cart-product-cat">${item.category || "Tech"}</span>
                    </div>
                </div>
            </td>
            <td>$${item.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
            <td>
                <div class="qty-controls">
                    <button class="qty-btn" onclick="updateQty(${index}, -1)">&minus;</button>
                    <span class="qty-value">${item.qty}</span>
                    <button class="qty-btn" onclick="updateQty(${index}, 1)">&plus;</button>
                </div>
            </td>
            <td><strong>$${itemTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong></td>
            <td>
                <button class="remove-btn" onclick="removeItem(${index})" title="Remove item">&times;</button>
            </td>
        `;
        cartBodyEl.appendChild(tr);
    });

    // Calculate totals
    const discountAmount = subtotal * (discountPercent / 100);
    const finalTotal = subtotal - discountAmount;

    subtotalEl.textContent = `$${subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;

    if (discountPercent > 0) {
        discountRowEl.style.display = "flex";
        couponLabelEl.textContent = appliedCoupon;
        discountEl.textContent = `-$${discountAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
    } else {
        discountRowEl.style.display = "none";
    }

    totalEl.textContent = `$${finalTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;

    // Save final total so payment.html can display it
    localStorage.setItem("socoCheckoutTotal", finalTotal.toFixed(2));
}

function updateQty(index, change) {
    cart[index].qty += change;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }
    saveCart();
    renderCart();
}

function removeItem(index) {
    cart.splice(index, 1);
    saveCart();
    renderCart();
}

// Coupon Code Handler
document.getElementById("apply-coupon-btn").addEventListener("click", () => {
    const code = couponInput.value.trim().toUpperCase();
    if (code === "SOCO10") {
        discountPercent = 10;
        appliedCoupon = "SOCO10";
        couponMsg.textContent = "10% discount applied!";
        couponMsg.style.color = "#10b981";
    } else if (code === "SOCO20") {
        discountPercent = 20;
        appliedCoupon = "SOCO20";
        couponMsg.textContent = "20% discount applied!";
        couponMsg.style.color = "#10b981";
    } else {
        discountPercent = 0;
        appliedCoupon = "";
        couponMsg.textContent = "Invalid promo code. Try SOCO10.";
        couponMsg.style.color = "#ef4444";
    }
    renderCart();
});

// Proceed to Payment (Requires Login)
document.getElementById("checkout-btn").addEventListener("click", async () => {
    try {
        const res = await fetch("account.php");
        const data = await res.json();

        if (!data.logged_in) {
            alert("Please log in or create an account to place an order.");
            window.location.href = "login.html";
            return;
        }

        window.location.href = "payment.html";
    } catch (err) {
        alert("Could not verify login status. Please try again.");
    }
});

// Initial render
renderCart();

function updateCartBadge() {
    const badge = document.getElementById("cart-badge");
    if (!badge) return;

    const currentCart = JSON.parse(localStorage.getItem("socoCart")) || [];
    const totalItems = currentCart.reduce((sum, item) => sum + item.qty, 0);

    if (totalItems > 0) {
        badge.textContent = totalItems;
        badge.style.display = "flex";
    } else {
        badge.style.display = "none";
    }
}
// Load total from cart
const savedTotal = parseFloat(localStorage.getItem("socoCheckoutTotal")) || 0;
const formattedTotal = `$${savedTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;

document.getElementById("payment-total").textContent = formattedTotal;
const payBtn = document.getElementById("pay-submit-btn");
payBtn.textContent = savedTotal > 0 ? `Pay ${formattedTotal}` : "Pay Now";

// Payment method switching
const methodRadios = document.querySelectorAll('input[name="payment-method"]');
const methodCards = document.querySelectorAll(".method-option");
const cardFields = document.getElementById("card-fields");
const applePayBox = document.getElementById("apple-pay-box");
const codBox = document.getElementById("cod-box");
const cardInputs = cardFields.querySelectorAll("input");


// Require login to access payment page
async function checkPaymentAuth() {
    try {
        const res = await fetch("account.php");
        const data = await res.json();

        if (!data.logged_in) {
            alert("Please log in or sign up to complete your order.");
            window.location.href = "login.html";
            return;
        }

        // Auto-fill billing email with the logged-in user's email
        const emailInput = document.getElementById("billing-email");
        if (emailInput && !emailInput.value) {
            emailInput.value = data.user.email;
        }
    } catch (err) {
        window.location.href = "login.html";
    }
}
checkPaymentAuth();

methodRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
        // Highlight selected card
        methodCards.forEach(c => c.classList.remove("active"));
        radio.closest(".method-option").classList.add("active");

        if (radio.value === "card") {
            cardFields.style.display = "block";
            applePayBox.style.display = "none";
            codBox.style.display = "none";
            cardInputs.forEach(input => input.required = true);
            payBtn.textContent = savedTotal > 0 ? `Pay ${formattedTotal}` : "Pay Now";
        } else if (radio.value === "apple-pay") {
            cardFields.style.display = "none";
            applePayBox.style.display = "block";
            codBox.style.display = "none";
            cardInputs.forEach(input => input.required = false);
            payBtn.textContent = savedTotal > 0 ? `Pay with Apple Pay (${formattedTotal})` : "Pay with Apple Pay";
        } else {
            cardFields.style.display = "none";
            applePayBox.style.display = "none";
            codBox.style.display = "block";
            cardInputs.forEach(input => input.required = false);
            payBtn.textContent = "Confirm Order";
        }
    });
});

// Handle Form Submission & Save Order to MySQL
document.getElementById("payment-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const cart = JSON.parse(localStorage.getItem("socoCart")) || [];
    if (cart.length === 0) {
        alert("Your cart is empty.");
        return;
    }

    const selectedMethod = document.querySelector('input[name="payment-method"]:checked').value;
    const methodNames = {
        "card": "Credit / Debit Card",
        "apple-pay": "Apple Pay",
        "cod": "Cash on Delivery"
    };

    const email = document.getElementById("billing-email").value.trim();
    const address = [
        document.getElementById("billing-address").value.trim(),
        document.getElementById("billing-city").value.trim(),
        document.getElementById("billing-state").value.trim(),
        document.getElementById("billing-country").value
    ].filter(Boolean).join(", ");

    payBtn.disabled = true;
    payBtn.textContent = "Processing...";

    try {
        const res = await fetch("create-order.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: email,
                payment_method: methodNames[selectedMethod],
                shipping_address: address,
                total: savedTotal,
                items: cart
            })
        });
        const result = await res.json();

        if (!result.success) {
            alert(result.message || "Could not complete order.");
            payBtn.disabled = false;
            payBtn.textContent = `Pay ${formattedTotal}`;
            return;
        }

        // Populate confirmation screen
        document.getElementById("confirm-email").textContent = email;
        document.getElementById("confirm-method").textContent = `${methodNames[selectedMethod]} (Order #ST-${result.order_id})`;
        document.getElementById("confirm-total").textContent = formattedTotal;

        // Clear cart after checkout
        localStorage.removeItem("socoCart");
        localStorage.removeItem("socoCheckoutTotal");

        // Show confirmation state
        document.getElementById("payment-card").style.display = "none";
        document.getElementById("order-success").style.display = "block";
    } catch (err) {
        alert("Server error. Make sure PHP/MySQL is running.");
        payBtn.disabled = false;
        payBtn.textContent = `Pay ${formattedTotal}`;
    }
});
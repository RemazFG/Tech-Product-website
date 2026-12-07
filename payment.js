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

// Handle Form Submission
document.getElementById("payment-form").addEventListener("submit", (e) => {
    e.preventDefault();

    const selectedMethod = document.querySelector('input[name="payment-method"]:checked').value;
    const methodNames = {
        "card": "Credit / Debit Card",
        "apple-pay": "Apple Pay",
        "cod": "Cash on Delivery"
    };

    const email = document.getElementById("billing-email").value;

    // Populate confirmation screen
    document.getElementById("confirm-email").textContent = email;
    document.getElementById("confirm-method").textContent = methodNames[selectedMethod];
    document.getElementById("confirm-total").textContent = formattedTotal;

    // Clear cart after checkout
    localStorage.removeItem("socoCart");
    localStorage.removeItem("socoCheckoutTotal");

    // Show confirmation state
    document.getElementById("payment-card").style.display = "none";
    document.getElementById("order-success").style.display = "block";
});
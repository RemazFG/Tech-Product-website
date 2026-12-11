let products = [];
let savedProductIds = [];

// ==========================================
// SHARED CART & WISHLIST HELPERS
// ==========================================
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

function addToCart(product) {
    let cart = JSON.parse(localStorage.getItem("socoCart")) || [];
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    localStorage.setItem("socoCart", JSON.stringify(cart));
    updateCartBadge();
    alert(`${product.name} added to your cart!`);
}

function isProductSaved(id) {
    return savedProductIds.includes(id);
}

async function toggleSaveProduct(product, btn) {
    try {
        const res = await fetch("toggle-saved.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ product_id: product.id })
        });
        const result = await res.json();

        if (result.require_login) {
            alert("Please log in to save products to your account.");
            window.location.href = "login.html";
            return false;
        }

        if (result.success) {
            if (result.saved) {
                if (!savedProductIds.includes(product.id)) savedProductIds.push(product.id);
                btn.classList.add("saved");
            } else {
                savedProductIds = savedProductIds.filter(id => id !== product.id);
                btn.classList.remove("saved");
            }
            return result.saved;
        }
    } catch (err) {
        alert("Could not update saved products. Please try again.");
    }
    return isProductSaved(product.id);
}

const heartSVG = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
    </svg>
`;

function scrollRow(rowId, amount) {
    const row = document.getElementById(rowId);
    if (row) row.scrollBy({ left: amount, behavior: "smooth" });
}

// ==========================================
// 1. HOME PAGE LOGIC (index.html)
// ==========================================
function initHomePage() {
    const container = document.getElementById("categories-container");
    if (!container) return;

    const categories = ["Laptops", "Phones", "Headphones", "Accessories"];
    const searchInput = document.getElementById("search");
    const sortSelector = document.getElementById("sort-selector");

    function renderCategories() {
        const query = searchInput.value.toLowerCase();
        const sortType = sortSelector.value;
        container.innerHTML = "";

        categories.forEach(category => {
            let items = products.filter(p =>
                p.category === category &&
                p.name.toLowerCase().includes(query)
            );

            if (sortType === "low-high") items.sort((a, b) => a.price - b.price);
            if (sortType === "high-low") items.sort((a, b) => b.price - a.price);

            if (items.length === 0) return;

            const section = document.createElement("div");
            section.className = "category-block";
            const rowId = `row-${category.toLowerCase()}`;

            section.innerHTML = `
                <div class="category-header">
                    <h2 class="category-title">${category}</h2>
                    <div class="scroll-buttons">
                        <button class="scroll-btn" onclick="scrollRow('${rowId}', -320)">&#8592;</button>
                        <button class="scroll-btn" onclick="scrollRow('${rowId}', 320)">&#8594;</button>
                    </div>
                </div>
                <div class="product-row" id="${rowId}"></div>
            `;

            const row = section.querySelector(`#${rowId}`);

            items.forEach(product => {
                const savedClass = isProductSaved(product.id) ? "saved" : "";
                const card = document.createElement("div");
                card.className = "product-card";
                card.innerHTML = `
                    <div>
                        <div class="img-placeholder">
                            <button class="save-btn ${savedClass}" aria-label="Save product" title="Save product">
                                ${heartSVG}
                            </button>
                            ${product.image ? `<img src="${product.image}" alt="${product.name}">` : "Image"}
                        </div>
                        <div class="product-card-info">
                            <strong>${product.name}</strong>
                            <strong>$${product.price.toLocaleString()}</strong>
                        </div>
                    </div>
                    <button class="btn-primary add-cart-btn" style="width: 100%;">Add to cart</button>
                `;

                card.addEventListener("click", () => {
                    window.location.href = `product-detail.html?id=${product.id}`;
                });

                const saveBtn = card.querySelector(".save-btn");
                saveBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    toggleSaveProduct(product, saveBtn);
                });

                card.querySelector(".add-cart-btn").addEventListener("click", (e) => {
                    e.stopPropagation();
                    addToCart(product);
                });

                row.appendChild(card);
            });

            container.appendChild(section);
        });
    }

    searchInput.addEventListener("input", renderCategories);
    sortSelector.addEventListener("change", renderCategories);
    renderCategories();
}

// ==========================================
// 2. PRODUCT DETAIL PAGE LOGIC (product-detail.html)
// ==========================================
function initDetailPage() {
    const detailContainer = document.getElementById("product-detail-content");
    if (!detailContainer) return;

    const params = new URLSearchParams(window.location.search);
    const productId = parseInt(params.get("id"));
    const product = products.find(p => p.id === productId);

    if (product) {
        const detailSavedClass = isProductSaved(product.id) ? "saved" : "";
        document.title = `${product.name} | Soco.Tech`;

        detailContainer.innerHTML = `
            <div class="detail-img-box">
                ${product.image ? `<img src="${product.image}" alt="${product.name}">` : "Image"}
            </div>
            <div class="detail-info">
                <span class="detail-badge">${product.category}</span>
                <h1 class="detail-title">${product.name}</h1>
                <p class="detail-price">$${product.price.toLocaleString()}</p>
                <p class="detail-desc">${product.desc}</p>
                
                <h3 class="detail-specs-heading">Key Specifications</h3>
                <ul class="detail-specs">
                    ${product.specs.map(spec => `<li>${spec}</li>`).join("")}
                </ul>

                <div class="detail-actions">
                    <button id="detail-add-cart" class="btn-primary">Add to Cart</button>
                    <button id="detail-save-btn" class="save-btn-detail ${detailSavedClass}" aria-label="Save product">
                        ${heartSVG}
                        <span>${detailSavedClass ? "Saved" : "Save"}</span>
                    </button>
                    <a href="cart.html" class="btn-outline-dark">View Cart</a>
                </div>
            </div>
        `;

        document.getElementById("detail-add-cart").addEventListener("click", () => {
            addToCart(product);
        });

        const detailSaveBtn = document.getElementById("detail-save-btn");
        detailSaveBtn.addEventListener("click", async () => {
            const isNowSaved = await toggleSaveProduct(product, detailSaveBtn);
            detailSaveBtn.querySelector("span").textContent = isNowSaved ? "Saved" : "Save";
        });
    } else {
        detailContainer.innerHTML = `
            <div style="text-align: center; width: 100%; padding: 4rem 0;">
                <h2 style="color: #3B2E5A;">Product not found</h2>
                <p style="color: #6b7280; margin-bottom: 1.5rem;">The product you are looking for does not exist.</p>
                <a href="index.html#products" class="btn-primary">Browse All Products</a>
            </div>
        `;
    }
}

// ==========================================
// 3. FETCH PRODUCTS FROM DATABASE ON LOAD
// ==========================================
async function loadProducts() {
    try {
        const res = await fetch("get-products.php");
        const data = await res.json();

        if (data.success) {
            products = data.products;
            initHomePage();
            initDetailPage();
        } else {
            console.error(data.message);
        }
    } catch (err) {
        console.error("Could not load products from server:", err);
    }
}

updateCartBadge();
loadProducts();

async function loadProducts() {
    try {
        const [prodRes, savedRes] = await Promise.all([
            fetch("get-products.php"),
            fetch("get-saved.php")
        ]);

        const prodData = await prodRes.json();
        const savedData = await savedRes.json();

        if (savedData.logged_in) {
            savedProductIds = savedData.saved_ids || [];
        }

        if (prodData.success) {
            products = prodData.products;
            initHomePage();
            initDetailPage();
        }
    } catch (err) {
        console.error("Could not load products from server:", err);
    }
}
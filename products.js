// Shared Product Catalog
const products = [
    // Laptops
    { id: 1, name: "Zenbook OLED", category: "Laptops", price: 1299, image: "", desc: "Ultra-slim OLED laptop built for creators and developers.", specs: ["14-inch 2.8K OLED", "16GB RAM / 1TB SSD", "All-day battery"] },
    { id: 2, name: "MacBook Pro", category: "Laptops", price: 1599, image: "", desc: "Pro-level performance with a Liquid Retina XDR display.", specs: ["M-Series Pro Chip", "18GB Unified Memory", "Up to 18h battery"] },
    { id: 3, name: "ThinkPad X1", category: "Laptops", price: 1449, image: "", desc: "Lightweight carbon-fiber business powerhouse.", specs: ["Intel Core Ultra 7", "16GB RAM / 512GB SSD", "Military-grade durability"] },
    { id: 4, name: "XPS 15 Studio", category: "Laptops", price: 1699, image: "", desc: "Edge-to-edge display with dedicated graphics for heavy workloads.", specs: ["15.6-inch 4K Display", "32GB RAM / 1TB SSD", "CNC Aluminum chassis"] },

    // Phones
    { id: 5, name: "iPhone 16 Pro", category: "Phones", price: 999, image: "", desc: "Titanium design with a pro-grade camera system.", specs: ["6.3-inch 120Hz OLED", "256GB Storage", "48MP Fusion Camera"] },
    { id: 6, name: "Galaxy S25 Ultra", category: "Phones", price: 1199, image: "", desc: "Built-in S Pen and flagship zoom photography.", specs: ["6.8-inch AMOLED", "12GB RAM / 512GB", "200MP Main Sensor"] },
    { id: 7, name: "Pixel 9 Pro", category: "Phones", price: 899, image: "", desc: "Clean Android experience with smart AI photography.", specs: ["6.3-inch Super Actua", "16GB RAM", "7 years of OS updates"] },
    { id: 8, name: "OnePlus 13", category: "Phones", price: 799, image: "", desc: "Fast-charging flagship built for smooth multitasking.", specs: ["100W Fast Charging", "16GB RAM / 512GB", "120Hz ProXDR Display"] },

    // Headphones
    { id: 9, name: "Sony WH-1000XM5", category: "Headphones", price: 349, image: "", desc: "Industry-leading noise cancellation with studio sound.", specs: ["30-hour battery", "Multipoint Bluetooth", "Ultra-lightweight fit"] },
    { id: 10, name: "AirPods Max", category: "Headphones", price: 549, image: "", desc: "High-fidelity audio with spatial sound and aluminum ear cups.", specs: ["Active Noise Cancellation", "Spatial Audio", "USB-C Charging"] },
    { id: 11, name: "Bose QuietComfort", category: "Headphones", price: 299, image: "", desc: "Plush all-day comfort with deep, balanced bass.", specs: ["24-hour battery", "Aware Mode", "Foldable design"] },
    { id: 12, name: "Sennheiser Momentum 4", category: "Headphones", price: 329, image: "", desc: "Audiophile-grade wireless headphones with massive battery life.", specs: ["60-hour battery", "Adaptive ANC", "Custom EQ app"] },

    // Accessories
    { id: 13, name: "MX Master 3S Mouse", category: "Accessories", price: 99, image: "", desc: "Ergonomic wireless mouse with ultra-fast MagSpeed scrolling.", specs: ["8000 DPI sensor", "Quiet clicks", "Connects to 3 devices"] },
    { id: 14, name: "Keychron K2 Pro", category: "Accessories", price: 119, image: "", desc: "Compact wireless mechanical keyboard for Mac and Windows.", specs: ["Hot-swappable switches", "RGB Backlight", "Aluminum frame"] },
    { id: 15, name: "Anker 100W GaN Charger", category: "Accessories", price: 59, image: "", desc: "Pocket-sized fast charger for laptops, tablets, and phones.", specs: ["3 Ports (2 USB-C, 1 USB-A)", "100W Max Output", "ActiveShield safety"] },
    { id: 16, name: "Samsung T9 2TB SSD", category: "Accessories", price: 189, image: "", desc: "Rugged portable SSD for ultra-fast file transfers.", specs: ["Up to 2,000 MB/s", "USB 3.2 Gen 2x2", "Drop resistant"] }
];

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

function getSavedProducts() {
    return JSON.parse(localStorage.getItem("socoSaved")) || [];
}

function isProductSaved(id) {
    return getSavedProducts().some(item => item.id === id);
}

function toggleSaveProduct(product, btn) {
    let saved = getSavedProducts();
    const exists = saved.some(item => item.id === product.id);

    if (exists) {
        saved = saved.filter(item => item.id !== product.id);
        btn.classList.remove("saved");
    } else {
        saved.push(product);
        btn.classList.add("saved");
    }

    localStorage.setItem("socoSaved", JSON.stringify(saved));
}

const heartSVG = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
    </svg>
`;

// ==========================================
// 1. HOME PAGE LOGIC (index.html)
// ==========================================
const container = document.getElementById("categories-container");

if (container) {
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

                // Navigate to product-detail.html when card is clicked
                card.addEventListener("click", () => {
                    window.location.href = `product-detail.html?id=${product.id}`;
                });

                // Save button click (prevents opening product-detail.html)
                const saveBtn = card.querySelector(".save-btn");
                saveBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    toggleSaveProduct(product, saveBtn);
                });

                // Add to cart without navigating away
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

function scrollRow(rowId, amount) {
    const row = document.getElementById(rowId);
    if (row) row.scrollBy({ left: amount, behavior: "smooth" });
}

// ==========================================
// 2. PRODUCT DETAIL PAGE LOGIC (product-detail.html)
// ==========================================
const detailContainer = document.getElementById("product-detail-content");

if (detailContainer) {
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
        detailSaveBtn.addEventListener("click", () => {
            toggleSaveProduct(product, detailSaveBtn);
            detailSaveBtn.querySelector("span").textContent =
                detailSaveBtn.classList.contains("saved") ? "Saved" : "Save";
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

// Initialize Navbar Cart Badge on page load
updateCartBadge();
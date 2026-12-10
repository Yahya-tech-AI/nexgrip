"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector) => document.querySelector(selector);

  // ========================================
  // STORAGE
  // ========================================

  const PRODUCTS_KEY = "nexgrip_products_v1";
  const CART_KEY = "nexgrip_cart_v1";

  function readStorage(key, fallback) {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn("NEXGRIP: Could not save browser data.", error);
    }
  }

  const starterProducts = [
    {
      id: "cool-001",
      name: "COOL STATION X",
      category: "COOL",
      icon: "❄",
      price: null,
      description: "An all-in-one gaming station concept for cooling support, controller charging and accessory organization."
    },
    {
      id: "armor-001",
      name: "ARMOR FLEX",
      category: "ARMOR",
      icon: "◈",
      price: null,
      description: "A flexible protective controller cover concept designed for comfort and everyday protection."
    },
    {
      id: "precision-001",
      name: "PRECISION DOT",
      category: "PRECISION",
      icon: "◎",
      price: null,
      description: "A thumbstick grip cap concept designed to add grip and control to your controller."
    },
    {
      id: "display-001",
      name: "DISPLAY DUO",
      category: "DISPLAY",
      icon: "▥",
      price: null,
      description: "A dual controller display stand concept for a cleaner gaming setup."
    },
    {
      id: "style-001",
      name: "STYLE CARBON",
      category: "STYLE",
      icon: "✳",
      price: null,
      description: "A carbon-inspired console skin concept for a customized gaming setup."
    },
    {
      id: "storage-001",
      name: "STORAGE CASE",
      category: "STORAGE",
      icon: "▣",
      price: null,
      description: "A compact controller and accessory storage case concept."
    }
  ];

  let products = readStorage(PRODUCTS_KEY, starterProducts);
  let cart = readStorage(CART_KEY, []);

  if (!Array.isArray(products)) products = starterProducts;
  if (!Array.isArray(cart)) cart = [];

  // ========================================
  // SPLASH SCREEN
  // ========================================

  const splash = $("#splash");

  function hideSplash() {
    if (splash) splash.classList.add("hide");
  }

  if (document.readyState === "complete") {
    setTimeout(hideSplash, 900);
  } else {
    window.addEventListener("load", () => {
      setTimeout(hideSplash, 900);
    }, { once: true });

    // Fallback in case loading takes too long.
    setTimeout(hideSplash, 4000);
  }

  // ========================================
  // NAVBAR
  // ========================================

  const navbar = $("#navbar");

  function updateNavbar() {
    if (navbar) {
      navbar.classList.toggle("scrolled", window.scrollY > 40);
    }
  }

  window.addEventListener("scroll", updateNavbar, { passive: true });
  updateNavbar();

  const menuToggle = $("#menuToggle");
  const navLinks = $("#navLinks");

  if (menuToggle && navLinks) {
    menuToggle.setAttribute("aria-expanded", "false");

    menuToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });

    navLinks.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // ========================================
  // SCROLL REVEAL
  // ========================================

  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -35px 0px"
    });

    revealElements.forEach(element => observer.observe(element));
  } else {
    revealElements.forEach(element => element.classList.add("visible"));
  }

  // ========================================
  // PRODUCT HELPERS
  // ========================================

  function formatPrice(price) {
    if (price === null || price === undefined) {
      return "COMING SOON";
    }

    return `EGP ${Number(price).toLocaleString("en-EG")}`;
  }

  function getProduct(id) {
    return products.find(product => product.id === id);
  }

  function saveProducts() {
    saveStorage(PRODUCTS_KEY, products);
  }

  function saveCart() {
    saveStorage(CART_KEY, cart);
  }

  // ========================================
  // PRODUCT CATALOGUE
  // ========================================

  const productGrid = $("#productGrid");
  const productSearch = $("#productSearch");
  const categoryFilter = $("#categoryFilter");
  const productCount = $("#productCount");
  const emptyState = $("#emptyState");

  function renderProducts() {
    if (!productGrid) return;

    const search = (productSearch?.value || "").trim().toLowerCase();
    const category = categoryFilter?.value || "all";

    const filtered = products.filter(product => {
      const matchesSearch =
        product.name.toLowerCase().includes(search) ||
        product.description.toLowerCase().includes(search) ||
        product.category.toLowerCase().includes(search);

      const matchesCategory =
        category === "all" || product.category === category;

      return matchesSearch && matchesCategory;
    });

    productGrid.innerHTML = filtered.map(product => `
      <article class="store-product">
        <div class="store-art">${escapeHTML(product.icon || "🎮")}</div>

        <div class="store-details">
          <span class="store-category">${escapeHTML(product.category)}</span>
          <h3>${escapeHTML(product.name)}</h3>
          <p>${escapeHTML(product.description)}</p>

          <div class="store-product-bottom">
            <span class="store-price">${formatPrice(product.price)}</span>

            <div class="store-actions">
<a class="product-page-link"
   href="product.html?id=${encodeURIComponent(product.id)}">
  DETAILS ↗
</a>
              <button type="button" data-add="${escapeHTML(product.id)}">
                + CART
              </button>
            </div>
          </div>
        </div>
      </article>
    `).join("");

    if (productCount) {
      productCount.textContent =
        `${filtered.length.toString().padStart(2, "0")} PRODUCTS`;
    }

    if (emptyState) {
      emptyState.hidden = filtered.length !== 0;
    }
  }

  // Escape text before inserting it into HTML.
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  productSearch?.addEventListener("input", renderProducts);
  categoryFilter?.addEventListener("change", renderProducts);

  // ========================================
  // PRODUCT DETAILS
  // ========================================

  const productModal = $("#productModal");
  let selectedProductId = null;

  function openProduct(id) {
    const product = getProduct(id);
    if (!product || !productModal) return;

    selectedProductId = id;

    $("#modalArt").textContent = product.icon || "🎮";
    $("#modalCategory").textContent = product.category;
    $("#modalName").textContent = product.name;
    $("#modalDescription").textContent = product.description;
    $("#modalPrice").textContent = formatPrice(product.price);

    productModal.classList.add("active");
    productModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    $("#closeProduct")?.focus();
  }

  function closeProduct() {
    productModal?.classList.remove("active");
    productModal?.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  $("#closeProduct")?.addEventListener("click", closeProduct);

  productModal?.addEventListener("click", event => {
    if (event.target === productModal) closeProduct();
  });

  $("#modalAdd")?.addEventListener("click", () => {
    if (selectedProductId) addToCart(selectedProductId);
    closeProduct();
  });

  // ========================================
  // SHOPPING CART
  // ========================================

  const cartDrawer = $("#cartDrawer");
  const cartBackdrop = $("#cartBackdrop");

  function openCart() {
    cartDrawer?.classList.add("active");
    cartBackdrop?.classList.add("active");
    document.body.classList.add("modal-open");
    $("#closeCart")?.focus();
  }

  function closeCart() {
    cartDrawer?.classList.remove("active");
    cartBackdrop?.classList.remove("active");
    document.body.classList.remove("modal-open");
  }

  $("#openCart")?.addEventListener("click", openCart);
  $("#closeCart")?.addEventListener("click", closeCart);
  cartBackdrop?.addEventListener("click", closeCart);

  function addToCart(id) {
    const product = getProduct(id);
    if (!product) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {
      existing.quantity = Math.min(99, existing.quantity + 1);
    } else {
      cart.push({ id, quantity: 1 });
    }

    saveCart();
    renderCart();
    openCart();
  }

  function updateQuantity(id, amount) {
    const item = cart.find(item => item.id === id);
    if (!item) return;

    item.quantity = Math.max(0, Math.min(99, item.quantity + amount));
    cart = cart.filter(item => item.quantity > 0);

    saveCart();
    renderCart();
  }

  function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    renderCart();
  }

  function renderCart() {
    const cartItems = $("#cartItems");
    if (!cartItems) return;

    // Remove cart entries for products that no longer exist.
    cart = cart.filter(item => getProduct(item.id));

    const totalQuantity = cart.reduce(
      (sum, item) => sum + item.quantity, 0
    );

    const total = cart.reduce((sum, item) => {
      const product = getProduct(item.id);
      return sum + (Number(product?.price) || 0) * item.quantity;
    }, 0);

    if ($("#cartCount")) $("#cartCount").textContent = totalQuantity;
    if ($("#cartTotal")) $("#cartTotal").textContent = formatPrice(total);

    if (cart.length === 0) {
      cartItems.innerHTML = `
        <p class="empty-state">Your cart is empty. Time to upgrade your setup.</p>
      `;
      return;
    }

    cartItems.innerHTML = cart.map(item => {
      const product = getProduct(item.id);

      return `
        <div class="cart-item">
          <div class="cart-item-art">${escapeHTML(product.icon || "🎮")}</div>

          <div>
            <h4>${escapeHTML(product.name)}</h4>
            <small>${formatPrice(product.price)}</small>

            <div class="quantity-controls">
              <button type="button" data-minus="${escapeHTML(item.id)}">−</button>
              <span>${item.quantity}</span>
              <button type="button" data-plus="${escapeHTML(item.id)}">+</button>
            </div>
          </div>

          <button class="remove-item" type="button"
            data-remove="${escapeHTML(item.id)}"
            aria-label="Remove ${escapeHTML(product.name)}">×</button>
        </div>
      `;
    }).join("");

    saveCart();
  }

  // ========================================
  // CATALOGUE EVENT DELEGATION
  // ========================================

  productGrid?.addEventListener("click", event => {
    const viewButton = event.target.closest("[data-view]");
    const addButton = event.target.closest("[data-add]");

    if (viewButton) openProduct(viewButton.dataset.view);
    if (addButton) addToCart(addButton.dataset.add);
  });

  $("#cartItems")?.addEventListener("click", event => {
    const plus = event.target.closest("[data-plus]");
    const minus = event.target.closest("[data-minus]");
    const remove = event.target.closest("[data-remove]");

    if (plus) updateQuantity(plus.dataset.plus, 1);
    if (minus) updateQuantity(minus.dataset.minus, -1);
    if (remove) removeFromCart(remove.dataset.remove);
  });

  // ========================================
  // DEMO ADMIN PANEL
  // ========================================

  const adminModal = $("#adminModal");

  function openAdmin() {
    adminModal?.classList.add("active");
    adminModal?.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    renderAdminList();
    $("#adminName")?.focus();
  }

  function closeAdmin() {
    adminModal?.classList.remove("active");
    adminModal?.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  $("#openAdmin")?.addEventListener("click", openAdmin);
  $("#closeAdmin")?.addEventListener("click", closeAdmin);

  adminModal?.addEventListener("click", event => {
    if (event.target === adminModal) closeAdmin();
  });

  const adminForm = $("#adminForm");

  adminForm?.addEventListener("submit", event => {
    event.preventDefault();

    const name = $("#adminName").value.trim();
    const category = $("#adminCategory").value;
    const price = Number($("#adminPrice").value);
    const description = $("#adminDescription").value.trim();

    if (
      !name ||
      !description ||
      !Number.isFinite(price) ||
      price < 0 ||
      price > 1000000
    ) {
      alert("Please enter valid product information.");
      return;
    }

    const newProduct = {
      id: `custom-${Date.now()}`,
      name,
      category,
      price,
      description,
      icon: "🎮"
    };

    products.push(newProduct);
    saveProducts();

    adminForm.reset();
    renderProducts();
    renderAdminList();
  });

  function renderAdminList() {
    const adminList = $("#adminList");
    if (!adminList) return;

    adminList.innerHTML = `
      <h3 style="font-size:13px;margin:20px 0;">CATALOGUE PRODUCTS (${products.length})</h3>
      ${products.map(product => `
        <div class="admin-row">
          <span>${escapeHTML(product.name)} — ${escapeHTML(product.category)}</span>
          <button type="button" data-delete="${escapeHTML(product.id)}">
            DELETE
          </button>
        </div>
      `).join("")}
    `;
  }

  $("#adminList")?.addEventListener("click", event => {
    const button = event.target.closest("[data-delete]");
    if (!button) return;

    const id = button.dataset.delete;

    if (!confirm("Remove this product from the local demo catalogue?")) {
      return;
    }

    products = products.filter(product => product.id !== id);
    cart = cart.filter(item => item.id !== id);

    saveProducts();
    saveCart();
    renderProducts();
    renderCart();
    renderAdminList();
  });

  // ========================================
  // KEYBOARD ACCESSIBILITY
  // ========================================

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeProduct();
      closeCart();
      closeAdmin();
      navLinks?.classList.remove("open");
      menuToggle?.setAttribute("aria-expanded", "false");
    }
  });

  // ========================================
  // INITIAL RENDER
  // ========================================

  renderProducts();
  renderCart();

});

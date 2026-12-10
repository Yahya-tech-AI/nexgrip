"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const PRODUCTS_KEY = "nexgrip_products_v1";
  const CART_KEY = "nexgrip_cart_v1";

  const starterProducts = [
    { id: "cool-001", name: "COOL STATION X", category: "COOL", icon: "❄", price: null, description: "An all-in-one gaming station concept for cooling support, controller charging and accessory organization." },
    { id: "armor-001", name: "ARMOR FLEX", category: "ARMOR", icon: "◈", price: null, description: "A flexible protective controller cover concept designed for comfort and everyday protection." },
    { id: "precision-001", name: "PRECISION DOT", category: "PRECISION", icon: "◎", price: null, description: "A thumbstick grip cap concept designed to add grip and control to your controller." },
    { id: "display-001", name: "DISPLAY DUO", category: "DISPLAY", icon: "▥", price: null, description: "A dual controller display stand concept for a cleaner gaming setup." },
    { id: "style-001", name: "STYLE CARBON", category: "STYLE", icon: "✳", price: null, description: "A carbon-inspired console skin concept for a customized gaming setup." },
    { id: "storage-001", name: "STORAGE CASE", category: "STORAGE", icon: "▣", price: null, description: "A compact controller and accessory storage case concept." }
  ];

  function readStorage(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  }

  const products = readStorage(PRODUCTS_KEY, starterProducts);
  const cart = readStorage(CART_KEY, []);

  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");
  const product = products.find(item => item.id === productId);

  const $ = id => document.getElementById(id);

  function formatPrice(price) {
    return price === null || price === undefined
      ? "COMING SOON"
      : `EGP ${Number(price).toLocaleString("en-EG")}`;
  }

  function updateCartCount() {
    $("productCartCount").textContent = cart.reduce(
      (sum, item) => sum + (Number(item.quantity) || 0), 0
    );
  }

  if (!product) {
    $("productName").textContent = "PRODUCT NOT FOUND";
    $("productDescription").textContent =
      "This product may have been removed from the catalogue.";
    $("productIcon").textContent = "N.";
    $("productCategory").textContent = "NEXGRIP STORE";
    $("productPrice").textContent = "UNAVAILABLE";
    $("addProduct").disabled = true;
    $("addProduct").textContent = "PRODUCT UNAVAILABLE";
    document.title = "Product Not Found | NEXGRIP";
    updateCartCount();
    return;
  }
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

    setTimeout(hideSplash, 4000);
  }

  $("productName").textContent = product.name;
  $("productDescription").textContent = product.description;
  $("productCategory").textContent = product.category + " COLLECTION";
  $("productIcon").textContent = product.icon || "🎮";
  $("productPrice").textContent = formatPrice(product.price);
  $("breadcrumbName").textContent = product.name;
  $("visualCaption").textContent = product.category + " / CONCEPT";
  document.title = `${product.name} | NEXGRIP`;

  $("addProduct").addEventListener("click", () => {
    const existing = cart.find(item => item.id === product.id);

    if (existing) {
      existing.quantity = Math.min(99, (Number(existing.quantity) || 0) + 1);
    } else {
      cart.push({ id: product.id, quantity: 1 });
    }

    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();

    $("addProduct").textContent = "ADDED TO CART ✓";
    setTimeout(() => {
      $("addProduct").textContent = "ADD TO CART +";
    }, 1600);
  });

  updateCartCount();
});

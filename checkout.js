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

    let products = readStorage(PRODUCTS_KEY, starterProducts);
    let cart = readStorage(CART_KEY, []);

    if (!Array.isArray(products)) products = starterProducts;
    if (!Array.isArray(cart)) cart = [];

    const $ = id => document.getElementById(id);
    const itemsElement = $("checkoutItems");
    const totalElement = $("checkoutTotal");
    const form = $("checkoutForm");
    const message = $("checkoutMessage");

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

    function getProduct(id) {
        return products.find(product => product.id === id);
    }

    function formatPrice(price) {
        return price === null || price === undefined
            ? "COMING SOON"
            : `EGP ${Number(price).toLocaleString("en-EG")}`;
    }

    function getTotal() {
        return cart.reduce((sum, item) => {
            const product = getProduct(item.id);
            return sum + (Number(product?.price) || 0) * item.quantity;
        }, 0);
    }

    function saveCart() {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    }

    function renderCheckout() {
        cart = cart.filter(item =>
            getProduct(item.id) &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0
        );

        saveCart();

        if (!cart.length) {
            itemsElement.innerHTML = `
        <div class="checkout-empty">
          YOUR CART IS EMPTY.
          <a href="index.html#shop">EXPLORE THE STORE ↗</a>
        </div>
      `;
            totalElement.textContent = "EGP 0";
            return;
        }

        itemsElement.innerHTML = cart.map(item => {
            const product = getProduct(item.id);
            const price = formatPrice(product.price);

            return `
        <article class="checkout-item">
          <div class="checkout-item-art">${escapeHTML(product.icon || "🎮")}</div>
          <div>
            <h3>${escapeHTML(product.name)}</h3>
            <p>${escapeHTML(product.category)} / ${price}</p>
            <div class="checkout-quantity">
              <button type="button" data-minus="${escapeHTML(item.id)}">−</button>
              <span>${item.quantity}</span>
              <button type="button" data-plus="${escapeHTML(item.id)}">+</button>
            </div>
            <button class="checkout-remove" type="button"
              data-remove="${escapeHTML(item.id)}">REMOVE</button>
          </div>
          <div class="checkout-item-price">
            ${product.price == null ? "TBD" : formatPrice(product.price * item.quantity)}
          </div>
        </article>
      `;
        }).join("");

        totalElement.textContent = formatPrice(getTotal());
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }

    itemsElement.addEventListener("click", event => {
        const plus = event.target.closest("[data-plus]");
        const minus = event.target.closest("[data-minus]");
        const remove = event.target.closest("[data-remove]");

        if (plus || minus) {
            const id = (plus || minus).dataset[plus ? "plus" : "minus"];
            const item = cart.find(entry => entry.id === id);

            if (item) {
                item.quantity = Math.min(99, Math.max(1,
                    item.quantity + (plus ? 1 : -1)
                ));
            }

            message.hidden = true;
            renderCheckout();
        }

        if (remove) {
            cart = cart.filter(item => item.id !== remove.dataset.remove);
            message.hidden = true;
            renderCheckout();
        }
    });

    form.addEventListener("submit", event => {
        event.preventDefault();

        if (!cart.length) {
            message.hidden = false;
            message.textContent = "Your cart is empty. Add a product first.";
            return;
        }

        const unavailable = cart.some(item => {
            const product = getProduct(item.id);
            return !product || product.price == null;
        });

        if (unavailable) {
            message.hidden = false;
            message.textContent =
                "Some products are still marked COMING SOON. This demo cannot create a real order.";
            return;
        }

        const formData = new FormData(form);
        const customerName = formData.get("name");

        message.hidden = false;
        message.textContent =
            `DEMO REVIEW READY. Thank you, ${customerName}. ` +
            `Your displayed demo total is ${formatPrice(getTotal())}. ` +
            "Nothing has been submitted, paid for, or ordered.";

        // Customer details are deliberately not stored or transmitted.
    });

    renderCheckout();
});

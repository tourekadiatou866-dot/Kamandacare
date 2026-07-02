const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-nav");
const revealElements = document.querySelectorAll(".reveal");
const contactForm = document.querySelector(".contact-form");
const cartToggle = document.querySelector(".cart-toggle");
const cartClose = document.querySelector(".cart-close");
const cartPanel = document.querySelector(".cart-panel");
const cartOverlay = document.querySelector(".cart-overlay");
const cartItemsContainer = document.querySelector(".cart-items");
const cartCount = document.querySelector(".cart-count");
const cartTotal = document.querySelector(".cart-total");
const checkoutButton = document.querySelector(".checkout-button");
const clearCartButton = document.querySelector(".clear-cart");
const paymentButtons = document.querySelectorAll(".payment-card");
const heroSlides = document.querySelectorAll(".hero-slide");
const heroDots = document.querySelectorAll(".hero-slider-dots button");
const heroSliderButtons = document.querySelectorAll(".hero-slider-button");
const heroSlider = document.querySelector(".hero-slider");
const selectedPaymentLabel = document.querySelector(".selected-payment");
const whatsappNumber = "22383837000";
const cartStorageKey = "kamanda-care-cart";
const paymentStorageKey = "kamanda-care-payment";

let cart = loadCart();
let selectedPayment = localStorage.getItem(paymentStorageKey) || "Orange Money";

let currentHeroSlide = 0;
let heroSlideTimer;

function showHeroSlide(index) {
  if (heroSlides.length === 0) {
    return;
  }

  currentHeroSlide = (index + heroSlides.length) % heroSlides.length;

  heroSlides.forEach((slide, slideIndex) => {
    slide.classList.toggle("is-active", slideIndex === currentHeroSlide);
  });

  heroDots.forEach((dot, dotIndex) => {
    dot.classList.toggle("is-active", dotIndex === currentHeroSlide);
    dot.setAttribute("aria-pressed", String(dotIndex === currentHeroSlide));
  });
}

function startHeroSlider() {
  if (heroSlides.length <= 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  stopHeroSlider();
  heroSlideTimer = window.setInterval(() => showHeroSlide(currentHeroSlide + 1), 4500);
}

function stopHeroSlider() {
  if (heroSlideTimer) {
    window.clearInterval(heroSlideTimer);
  }
}
function formatPrice(price) {
  return `${price.toLocaleString("fr-FR")} FCFA`;
}

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(cartStorageKey)) || [];
  } catch (error) {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(cartStorageKey, JSON.stringify(cart));
}

function updatePaymentDisplay() {
  selectedPaymentLabel.textContent = selectedPayment;


paymentButtons.forEach((button) => {
    const isSelected = button.dataset.payment === selectedPayment;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
    button.querySelector("span").textContent = isSelected ? "Sélectionné" : "Choisir";
  });
}

function selectPayment(payment) {
  selectedPayment = payment;
  localStorage.setItem(paymentStorageKey, selectedPayment);
  updatePaymentDisplay();
}

function updateHeader() {
  header.classList.toggle("scrolled", window.scrollY > 20);
}

function closeMenu() {
  document.body.classList.remove("menu-open");
  nav.classList.remove("is-open");
  menuButton.classList.remove("is-open");
  menuButton.setAttribute("aria-expanded", "false");
}

function openCart() {
  closeMenu();
  document.body.classList.add("cart-open");
  cartPanel.classList.add("is-open");
  cartPanel.setAttribute("aria-hidden", "false");
  cartToggle.setAttribute("aria-expanded", "true");
  cartOverlay.hidden = false;
}

function closeCart() {
  document.body.classList.remove("cart-open");
  cartPanel.classList.remove("is-open");
  cartPanel.setAttribute("aria-hidden", "true");
  cartToggle.setAttribute("aria-expanded", "false");
  cartOverlay.hidden = true;
}

function renderCart() {
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const totalPrice = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  cartCount.textContent = itemCount;
  cartTotal.textContent = formatPrice(totalPrice);
  checkoutButton.disabled = cart.length === 0;
  clearCartButton.disabled = cart.length === 0;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p class="cart-empty">Votre panier est vide.</p>';
    return;
  }

  cartItemsContainer.innerHTML = cart.map((item) => `
    <article class="cart-item" data-id="${item.id}">
      <div>
        <h3>${item.name}</h3>
        <p>${formatPrice(item.price)} l'unité</p>
        <div class="quantity-controls" aria-label="Quantité pour ${item.name}">
          <button type="button" data-action="decrease" aria-label="Retirer un ${item.name}">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-action="increase" aria-label="Ajouter un ${item.name}">+</button>
        </div>
      </div>
      <div>
        <p class="cart-item-price">${formatPrice(item.price * item.quantity)}</p>
        <button class="remove-item" type="button" data-action="remove" aria-label="Supprimer ${item.name}">Supprimer</button>
      </div>
    </article>
  `).join("");
}

function addToCart(productCard) {
  const product = {
    id: productCard.dataset.id,
    name: productCard.dataset.name,
    price: Number(productCard.dataset.price),
  };
  const existingItem = cart.find((item) => item.id === product.id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart();
  renderCart();
  updatePaymentDisplay();
  openCart();
}

function updateQuantity(productId, direction) {
  const item = cart.find((cartItem) => cartItem.id === productId);

  if (!item) {
    return;
  }

  item.quantity += direction;

  if (item.quantity <= 0) {
    cart = cart.filter((cartItem) => cartItem.id !== productId);
  }

  saveCart();
  renderCart();
  updatePaymentDisplay();
}

function removeItem(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
  renderCart();
  updatePaymentDisplay();
}

function buildOrderMessage() {
  const lines = cart.map((item) => {
    const itemTotal = item.price * item.quantity;
    return `- ${item.name} x${item.quantity}: ${formatPrice(itemTotal)}`;
  });
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return `Bonjour Kamanda Care, je souhaite commander:\n${lines.join("\n")}\nTotal: ${formatPrice(total)}\nMode de paiement: ${selectedPayment}`;
}

menuButton.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("is-open");
  document.body.classList.toggle("menu-open", isOpen);
  menuButton.classList.toggle("is-open", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

nav.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    closeMenu();
  }
});

document.querySelectorAll(".add-to-cart").forEach((button) => {
  button.addEventListener("click", () => {
    addToCart(button.closest(".product-card"));
  });
});

heroSliderButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const direction = button.dataset.sliderAction === "next" ? 1 : -1;
    showHeroSlide(currentHeroSlide + direction);
    startHeroSlider();
  });
});

heroDots.forEach((dot) => {
  dot.addEventListener("click", () => {
    showHeroSlide(Number(dot.dataset.slideIndex));
    startHeroSlider();
  });
});

if (heroSlider) {
  heroSlider.addEventListener("mouseenter", stopHeroSlider);
  heroSlider.addEventListener("mouseleave", startHeroSlider);
  heroSlider.addEventListener("focusin", stopHeroSlider);
  heroSlider.addEventListener("focusout", startHeroSlider);
}

showHeroSlide(0);
startHeroSlider();
paymentButtons.forEach((button) => {
  button.addEventListener("click", () => selectPayment(button.dataset.payment));
});

cartToggle.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

cartItemsContainer.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  const cartItem = event.target.closest(".cart-item");

  if (!button || !cartItem) {
    return;
  }

  const productId = cartItem.dataset.id;
  const action = button.dataset.action;

  if (action === "increase") {
    updateQuantity(productId, 1);
  }

  if (action === "decrease") {
    updateQuantity(productId, -1);
  }

  if (action === "remove") {
    removeItem(productId);
  }
});

checkoutButton.addEventListener("click", () => {
  if (cart.length === 0) {
    return;
  }

  const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(buildOrderMessage())}`;
  window.open(url, "_blank", "noopener");
});

clearCartButton.addEventListener("click", () => {
  cart = [];
  saveCart();
  renderCart();
  updatePaymentDisplay();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
    closeMenu();
  }
});

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealElements.forEach((element) => observer.observe(element));
renderCart();
  updatePaymentDisplay();

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(contactForm);
  const name = formData.get("name").trim();
  const email = formData.get("email").trim();
  const message = formData.get("message").trim();
  const text = `Bonjour Kamanda Care, je suis ${name}. Mon email est ${email}. ${message}`;
  const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;

  window.open(url, "_blank", "noopener");
  contactForm.reset();
});





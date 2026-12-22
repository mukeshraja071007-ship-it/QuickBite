import { requireAuth, supabase } from "./supabaseClient.js";
import { fetchMenu } from "./api.js";
import { getTheme, saveTheme, debounce } from "./utils.js";
import {
  showMenu,
  showOrders,
  setLoading,
  showError,
  applyTheme,
  openModal,
  closeModal,
  showToast,
} from "./ui.js";

let menuItems = [];
let cart = [];
let currentCategory = "All";
let searchText = "";
let sortMode = "none";
let pendingOrder = null;

async function initializeApp() {
  const authenticated = await requireAuth();

  if (!authenticated) return;

  startApp();
}

function startApp() {
  const menuSection = document.getElementById("menu");
  const searchInput = document.getElementById("searchInput");
  const sortSelect = document.getElementById("sortSelect");
  const orderForm = document.getElementById("orderForm");
  const nameInput = document.getElementById("custName");
  const cartItems = document.getElementById("cartItems");
  const billTotal = document.getElementById("billTotal");
  const clearOrders = document.getElementById("clearOrders");
  const themeToggle = document.getElementById("themeToggle");
  const logoutBtn = document.getElementById("logoutBtn");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalClose = document.getElementById("modalClose");
  const confirmBtn = document.getElementById("confirmBtn");
  const placeOrderBtn = document.getElementById("placeOrderBtn");

  logoutBtn.addEventListener("click", async function () {
    logoutBtn.disabled = true;

    const { error } = await supabase.auth.signOut();

    if (error) {
      showToast("Logout failed. Please try again.");
      logoutBtn.disabled = false;
      return;
    }

    window.location.replace("login.html");
  });

  async function loadMenu() {
    setLoading(true);

    try {
      menuItems = await fetchMenu();
      applyFilters();
    } catch (error) {
      showError("Sorry, the menu could not be loaded. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  function applyFilters() {
    const filtered = menuItems.filter(function (item) {
      const matchCategory =
        currentCategory === "All" || item.category === currentCategory;

      const matchSearch = item.name.toLowerCase().includes(searchText);

      return matchCategory && matchSearch;
    });

    let result = filtered;

    if (sortMode === "low") {
      result = [...filtered].sort((a, b) => a.price - b.price);
    } else if (sortMode === "high") {
      result = [...filtered].sort((a, b) => b.price - a.price);
    }

    showMenu(result);
  }

  function calculateCartTotal() {
    return cart.reduce(function (total, item) {
      return total + item.price * item.quantity;
    }, 0);
  }

  function renderCart() {
    cartItems.replaceChildren();

    if (cart.length === 0) {
      const emptyMessage = document.createElement("p");
      emptyMessage.textContent = "Your cart is empty.";
      cartItems.appendChild(emptyMessage);
    }

    cart.forEach(function (item) {
      const row = document.createElement("div");
      const name = document.createElement("span");
      const quantity = document.createElement("span");
      const subtotal = document.createElement("span");
      const decrease = document.createElement("button");
      const increase = document.createElement("button");
      const remove = document.createElement("button");

      name.textContent = item.name;
      quantity.textContent = ` Quantity: ${item.quantity} `;
      subtotal.textContent = ` Subtotal: ₹${item.price * item.quantity} `;

      decrease.type = "button";
      decrease.textContent = "-";
      decrease.dataset.action = "decrease";
      decrease.dataset.id = item.id;

      increase.type = "button";
      increase.textContent = "+";
      increase.dataset.action = "increase";
      increase.dataset.id = item.id;

      remove.type = "button";
      remove.textContent = "Remove";
      remove.dataset.action = "remove";
      remove.dataset.id = item.id;

      row.append(name, decrease, quantity, increase, subtotal, remove);
      cartItems.appendChild(row);
    });

    billTotal.textContent = calculateCartTotal().toFixed(2);
  }

  function addToCart(id) {
    const item = menuItems.find(function (product) {
      return product.id === id;
    });

    if (!item || !item.available) {
      showToast("This item is currently unavailable.");
      return;
    }

    const existing = cart.find(function (product) {
      return product.id === id;
    });

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: 1,
      });
    }

    renderCart();
    showToast("Added to cart!");
  }

  cartItems.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    const item = cart.find(function (product) {
      return product.id === id;
    });

    if (!item) return;

    if (action === "increase") {
      item.quantity += 1;
    } else if (action === "decrease") {
      item.quantity -= 1;

      if (item.quantity <= 0) {
        cart = cart.filter(function (product) {
          return product.id !== id;
        });
      }
    } else if (action === "remove") {
      cart = cart.filter(function (product) {
        return product.id !== id;
      });
    }

    renderCart();
  });

  menuSection.addEventListener("click", function (event) {
    const filterBtn = event.target.closest(".filter-btn");

    if (filterBtn) {
      currentCategory = filterBtn.dataset.category;
      applyFilters();
      return;
    }

    const addBtn = event.target.closest(".add-btn");

    if (addBtn) {
      addToCart(Number(addBtn.dataset.id));
      document.getElementById("order").scrollIntoView();
    }
  });

  searchInput.addEventListener(
    "input",
    debounce(function () {
      searchText = searchInput.value.trim().toLowerCase();
      applyFilters();
    }, 300),
  );

  sortSelect.addEventListener("change", function () {
    sortMode = sortSelect.value;
    applyFilters();
  });

  orderForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const nameError = document.getElementById("nameError");

    nameError.textContent = "";

    if (name.length < 3) {
      nameError.textContent = "Name must be at least 3 characters.";
      return;
    }

    if (cart.length === 0) {
      showToast("Please add items to your cart.");
      return;
    }

    pendingOrder = {
      name: name,
      items: cart.map(function (item) {
        return { ...item };
      }),
      total: calculateCartTotal(),
    };

    const summary = pendingOrder.items
      .map(function (item) {
        return `${item.quantity} x ${item.name}`;
      })
      .join(", ");

    openModal(
      `${name}, confirm ${summary} for ₹${pendingOrder.total.toFixed(2)}?`,
    );
  });

  async function saveOrder() {
    if (pendingOrder === null || placeOrderBtn.disabled) return;

    placeOrderBtn.disabled = true;
    confirmBtn.disabled = true;

    try {
      if (!navigator.onLine) {
        throw new Error("You are offline. Please check your connection.");
      }

      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        throw new Error("Please log in again.");
      }

      const { data: orderId, error: orderError } = await supabase.rpc(
        "place_order",
        {
          p_customer_name: pendingOrder.name,
          p_items: pendingOrder.items.map(function (item) {
            return {
              id: item.id,
              quantity: item.quantity,
            };
          }),
        },
      );

      if (orderError) throw orderError;

      if (!orderId) {
        throw new Error(
          "Order was placed, but its receipt ID was not returned.",
        );
      }

      cart = [];
      pendingOrder = null;
      renderCart();
      orderForm.reset();
      closeModal();

      window.location.href = `receipt.html?orderId=${encodeURIComponent(orderId)}`;
    } catch (error) {
      showToast(error.message || "Could not place your order.");
    } finally {
      placeOrderBtn.disabled = false;
      confirmBtn.disabled = false;
    }
  }

  async function loadRecentOrders() {
    const { data, error } = await supabase
      .from("orders")
      .select("id, customer_name, total, status, created_at")
      .order("created_at", { ascending: false })
      .limit(10);

    if (error) {
      showToast("Could not load recent orders.");
      return;
    }

    showOrders(
      data.map(function (order) {
        return {
          name: order.customer_name,
          item: `Order #${order.id}`,
          qty: 1,
          total: Number(order.total),
          time: new Date(order.created_at).toLocaleString(),
        };
      }),
    );
  }

  confirmBtn.addEventListener("click", saveOrder);

  modalClose.addEventListener("click", function () {
    pendingOrder = null;
    closeModal();
  });

  modalBackdrop.addEventListener("click", function (event) {
    if (event.target === modalBackdrop) {
      pendingOrder = null;
      closeModal();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      pendingOrder = null;
      closeModal();
    }
  });

  clearOrders.addEventListener("click", function () {
    showToast("Order history cannot be deleted from this page.");
  });

  themeToggle.addEventListener("click", function () {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";

    applyTheme(next);
    saveTheme(next);
  });

  applyTheme(getTheme());
  renderCart();
  loadMenu();
  loadRecentOrders();
}

initializeApp();

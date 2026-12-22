import { requireAuth, supabase } from "./supabaseClient.js";
import { fetchMenu } from "./api.js";

import {
  calcTotal,
  getOrders,
  saveOrders,
  clearSavedOrders,
  getTheme,
  saveTheme,
  debounce,
} from "./utils.js";

import {
  showMenu,
  fillSelect,
  showOrders,
  setLoading,
  showError,
  setBill,
  showFormErrors,
  applyTheme,
  openModal,
  closeModal,
  showToast,
} from "./ui.js";

let menuItems = [];
let currentCategory = "All";
let searchText = "";
let sortMode = "none";
let pendingOrder = null;

async function initializeApp() {
  const authenticated = await requireAuth();

  if (!authenticated) {
    return;
  }

  startApp();
}

function startApp() {
  const menuSection = document.getElementById("menu");
  const searchInput = document.getElementById("searchInput");
  const sortSelect = document.getElementById("sortSelect");
  const itemSelect = document.getElementById("itemSelect");
  const qtyInput = document.getElementById("qty");
  const orderForm = document.getElementById("orderForm");
  const nameInput = document.getElementById("custName");
  const clearOrders = document.getElementById("clearOrders");
  const themeToggle = document.getElementById("themeToggle");
  const logoutBtn = document.getElementById("logoutBtn");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalClose = document.getElementById("modalClose");
  const confirmBtn = document.getElementById("confirmBtn");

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
      fillSelect(menuItems);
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
      result = [...filtered].sort(function (a, b) {
        return a.price - b.price;
      });
    } else if (sortMode === "high") {
      result = [...filtered].sort(function (a, b) {
        return b.price - a.price;
      });
    }

    showMenu(result);
  }

  function updateBill() {
    const selectedId = Number(itemSelect.value);
    const qty = Number(qtyInput.value);

    const found = menuItems.find(function (item) {
      return item.id === selectedId;
    });

    if (found === undefined || qty < 1) {
      setBill(0);
    } else {
      setBill(calcTotal(found.price, qty));
    }
  }

  function selectItem(id) {
    itemSelect.value = id;
    updateBill();
    showToast("Added to cart!");
    document.getElementById("order").scrollIntoView();
  }

  menuSection.addEventListener("click", function (event) {
    const filterBtn = event.target.closest(".filter-btn");

    if (filterBtn !== null) {
      currentCategory = filterBtn.dataset.category;
      applyFilters();
      return;
    }

    const addBtn = event.target.closest(".add-btn");

    if (addBtn !== null) {
      selectItem(Number(addBtn.dataset.id));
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

  itemSelect.addEventListener("change", updateBill);
  qtyInput.addEventListener("input", updateBill);

  orderForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const qty = Number(qtyInput.value.trim());
    const selectedId = Number(itemSelect.value);

    const errors = { name: "", item: "", qty: "" };

    if (name.length < 3) {
      errors.name = "Name must be at least 3 characters";
    }

    if (itemSelect.value === "") {
      errors.item = "Please select an item";
    }

    if (qty < 1) {
      errors.qty = "Quantity must be at least 1";
    }

    showFormErrors(errors);

    if (errors.name === "" && errors.item === "" && errors.qty === "") {
      const found = menuItems.find(function (item) {
        return item.id === selectedId;
      });

      if (!found) {
        showToast("Please select a valid item.");
        return;
      }

      pendingOrder = {
        name: name,
        item: found.name,
        qty: qty,
        total: calcTotal(found.price, qty),
        time: new Date().toLocaleString(),
      };

      openModal(
        `${name}, confirm ${qty} x ${found.name} for ₹${pendingOrder.total}?`,
      );
    }
  });

  confirmBtn.addEventListener("click", function () {
    if (pendingOrder === null) {
      return;
    }

    const orders = getOrders();

    orders.push(pendingOrder);
    saveOrders(orders);

    showOrders(getOrders());

    pendingOrder = null;
    orderForm.reset();

    setBill(0);
    closeModal();
    showToast("Order placed!");
  });

  modalClose.addEventListener("click", closeModal);

  modalBackdrop.addEventListener("click", function (event) {
    if (event.target === modalBackdrop) {
      closeModal();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeModal();
    }
  });

  clearOrders.addEventListener("click", function () {
    clearSavedOrders();
    showOrders(getOrders());
  });

  themeToggle.addEventListener("click", function () {
    let next = "dark";

    if (document.documentElement.getAttribute("data-theme") === "dark") {
      next = "light";
    }

    applyTheme(next);
    saveTheme(next);
  });

  applyTheme(getTheme());
  showOrders(getOrders());
  loadMenu();
}

initializeApp();

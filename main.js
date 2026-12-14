import { fetchMenu } from "./api.js";
import {
  calcTotal,
  getOrders,
  saveOrders,
  clearSavedOrders,
  getTheme,
  saveTheme,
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
} from "./ui.js";

let menuItems = [];

const filterButtons = document.querySelectorAll(".filter-btn");
const itemSelect = document.getElementById("itemSelect");
const qtyInput = document.getElementById("qty");
const orderForm = document.getElementById("orderForm");
const nameInput = document.getElementById("custName");
const clearOrders = document.getElementById("clearOrders");
const themeToggle = document.getElementById("themeToggle");

async function loadMenu() {
  setLoading(true);
  try {
    menuItems = await fetchMenu();
    showMenu(menuItems);
    fillSelect(menuItems);
  } catch (error) {
    showError("Sorry, the menu could not be loaded. Please try again later.");
  } finally {
    setLoading(false);
  }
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

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const category = button.dataset.category;
    if (category === "All") {
      showMenu(menuItems);
    } else {
      showMenu(
        menuItems.filter(function (item) {
          return item.category === category;
        }),
      );
    }
  });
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
    const orders = getOrders();
    orders.push({
      name: name,
      item: found.name,
      qty: qty,
      total: calcTotal(found.price, qty),
      time: new Date().toLocaleString(),
    });
    saveOrders(orders);
    showOrders(getOrders());
    orderForm.reset();
    setBill(0);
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

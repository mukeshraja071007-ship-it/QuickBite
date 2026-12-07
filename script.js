let menuItems = [];
const storageKey = "quickbiteOrders";

const menuGrid = document.getElementById("menuGrid");
const filterButtons = document.querySelectorAll(".filter-btn");
const itemSelect = document.getElementById("itemSelect");
const qtyInput = document.getElementById("qty");
const billTotal = document.getElementById("billTotal");
const loadingMsg = document.getElementById("loadingMsg");
const errorMsg = document.getElementById("errorMsg");
const orderForm = document.getElementById("orderForm");
const nameInput = document.getElementById("custName");
const nameError = document.getElementById("nameError");
const itemError = document.getElementById("itemError");
const qtyError = document.getElementById("qtyError");
const orderList = document.getElementById("orderList");
const clearOrders = document.getElementById("clearOrders");

async function loadMenu() {
  loadingMsg.hidden = false;
  try {
    const res = await fetch("./menu.json");
    if (res.ok === false) {
      throw new Error("Menu file could not be loaded");
    }
    menuItems = await res.json();
    showMenu(menuItems);
    fillSelect(menuItems);
  } catch (error) {
    errorMsg.textContent =
      "Sorry, the menu could not be loaded. Please try again later.";
  } finally {
    loadingMsg.hidden = true;
  }
}

function showMenu(list) {
  menuGrid.innerHTML = "";
  list.forEach(function (item) {
    const card = document.createElement("article");
    card.className = "menu-card";
    card.innerHTML =
      "<h3>" +
      item.name +
      "</h3><p>" +
      item.category +
      "</p><p>₹" +
      item.price +
      "</p>";
    menuGrid.appendChild(card);
  });
}

function fillSelect(list) {
  list.forEach(function (item) {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.name + " - ₹" + item.price;
    itemSelect.appendChild(option);
  });
}

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const category = button.dataset.category;
    if (category === "All") {
      showMenu(menuItems);
    } else {
      const filtered = menuItems.filter(function (item) {
        return item.category === category;
      });
      showMenu(filtered);
    }
  });
});

function calcTotal(price, qty) {
  return price * qty;
}

function updateBill() {
  const selectedId = Number(itemSelect.value);
  const qty = Number(qtyInput.value);
  const found = menuItems.find(function (item) {
    return item.id === selectedId;
  });
  if (found === undefined || qty < 1) {
    billTotal.textContent = 0;
  } else {
    billTotal.textContent = calcTotal(found.price, qty);
  }
}

itemSelect.addEventListener("change", updateBill);
qtyInput.addEventListener("input", updateBill);

function getOrders() {
  const saved = localStorage.getItem(storageKey);
  if (saved === null) {
    return [];
  } else {
    return JSON.parse(saved);
  }
}

function showOrders() {
  const orders = getOrders();
  orderList.innerHTML = "";
  orders.forEach(function (order) {
    const li = document.createElement("li");
    li.textContent =
      order.name +
      " ordered " +
      order.qty +
      " x " +
      order.item +
      " = ₹" +
      order.total +
      " (" +
      order.time +
      ")";
    orderList.appendChild(li);
  });
}

orderForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = nameInput.value.trim();
  const qty = Number(qtyInput.value.trim());
  const selectedId = Number(itemSelect.value);
  let isValid = true;

  nameError.textContent = "";
  itemError.textContent = "";
  qtyError.textContent = "";

  if (name.length < 3) {
    nameError.textContent = "Name must be at least 3 characters";
    isValid = false;
  }

  if (itemSelect.value === "") {
    itemError.textContent = "Please select an item";
    isValid = false;
  }

  if (qty < 1) {
    qtyError.textContent = "Quantity must be at least 1";
    isValid = false;
  }

  if (isValid === true) {
    const found = menuItems.find(function (item) {
      return item.id === selectedId;
    });
    const order = {
      name: name,
      item: found.name,
      qty: qty,
      total: calcTotal(found.price, qty),
      time: new Date().toLocaleString(),
    };
    const orders = getOrders();
    orders.push(order);
    localStorage.setItem(storageKey, JSON.stringify(orders));
    showOrders();
    orderForm.reset();
    billTotal.textContent = 0;
  }
});

clearOrders.addEventListener("click", function () {
  localStorage.removeItem(storageKey);
  showOrders();
});

showOrders();
loadMenu();

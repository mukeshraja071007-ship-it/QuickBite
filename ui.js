const menuGrid = document.getElementById("menuGrid");
const itemSelect = document.getElementById("itemSelect");
const billTotal = document.getElementById("billTotal");
const loadingMsg = document.getElementById("loadingMsg");
const errorMsg = document.getElementById("errorMsg");
const orderList = document.getElementById("orderList");
const nameError = document.getElementById("nameError");
const itemError = document.getElementById("itemError");
const qtyError = document.getElementById("qtyError");
const themeToggle = document.getElementById("themeToggle");

export function showMenu(list) {
  if (list.length === 0) {
    menuGrid.innerHTML = "<p>No items found</p>";
    return;
  }
  menuGrid.innerHTML = list
    .map(function ({ id, name, category, price }) {
      return `
            <article class="menu-card">
                <h3>${name}</h3>
                <p>${category}</p>
                <p>₹${price}</p>
                <button type="button" class="add-btn" data-id="${id}">Add to Order</button>
                                <a class="details-link" href="details.html?id=${id}">View Details</a>
            </article>
        `;
    })
    .join("");
}

export function fillSelect(list) {
  list.forEach(function (item) {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.name + " - ₹" + item.price;
    itemSelect.appendChild(option);
  });
}

export function showOrders(orders) {
  orderList.innerHTML = orders
    .map(function (order) {
      return `<li>${order.name} ordered ${order.qty} x ${order.item} = ₹${order.total} (${order.time})</li>`;
    })
    .join("");
}

export function setLoading(isLoading) {
  loadingMsg.hidden = isLoading === false;
}

export function showError(message) {
  errorMsg.textContent = message;
}

export function setBill(amount) {
  billTotal.textContent = amount;
}

export function showFormErrors(errors) {
  nameError.textContent = errors.name;
  itemError.textContent = errors.item;
  qtyError.textContent = errors.qty;
}

export function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  if (theme === "dark") {
    themeToggle.textContent = "Light Mode";
  } else {
    themeToggle.textContent = "Dark Mode";
  }
}

const modalBackdrop = document.getElementById("modalBackdrop");
const modalText = document.getElementById("modalText");
const toast = document.getElementById("toast");
let toastTimer;

export function openModal(message) {
  modalText.textContent = message;
  modalBackdrop.hidden = false;
}

export function closeModal() {
  modalBackdrop.hidden = true;
}

export function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.hidden = true;
  }, 3000);
}

const menuItems = [
  {
    id: 1,
    name: "Cold Brew Espresso",
    category: "Coffee",
    price: 140,
    available: true,
  },
  {
    id: 2,
    name: "Caramel Cappuccino",
    category: "Coffee",
    price: 180,
    available: true,
  },
  {
    id: 3,
    name: "Crispy Cheese Nachos",
    category: "Snacks",
    price: 160,
    available: true,
  },
  {
    id: 4,
    name: "Peri-Peri Fries",
    category: "Snacks",
    price: 120,
    available: true,
  },
  {
    id: 5,
    name: "Grilled Paneer Wrap",
    category: "Meals",
    price: 220,
    available: true,
  },
  {
    id: 6,
    name: "Smoky Chicken Bowl",
    category: "Meals",
    price: 260,
    available: true,
  },
];

const menuGrid = document.getElementById("menuGrid");
const filterButtons = document.querySelectorAll(".filter-btn");
const itemSelect = document.getElementById("itemSelect");
const qtyInput = document.getElementById("qty");
const billTotal = document.getElementById("billTotal");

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

showMenu(menuItems);
fillSelect(menuItems);

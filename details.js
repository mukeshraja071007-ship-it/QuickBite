import { fetchMenu } from "./api.js";
import { getTheme } from "./utils.js";

const detailBox = document.getElementById("detailBox");
document.documentElement.setAttribute("data-theme", getTheme());

async function showDetails() {
  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id"));
  try {
    const items = await fetchMenu();
    const item = items.find(function (entry) {
      return entry.id === id;
    });
    if (item === undefined) {
      detailBox.innerHTML = `<p class="not-found">Item not found</p>`;
      return;
    }
    const { name, category, price, available } = item;
    let status = "Currently unavailable";
    if (available === true) {
      status = "Available now";
    }
    document.title = `${name} - QuickBite`;
    detailBox.innerHTML = `
            <h2>${name}</h2>
            <p>Category: ${category}</p>
            <p>Price: ₹${price}</p>
            <p>${status}</p>
        `;
  } catch (error) {
    detailBox.innerHTML = `<p class="not-found">Could not load item details</p>`;
  }
}

showDetails();

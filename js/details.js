import { requireAuth } from "./supabaseClient.js";
import { fetchMenu } from "./api.js";
import { getTheme } from "./utils.js";

const detailBox = document.getElementById("detailBox");

document.documentElement.setAttribute("data-theme", getTheme());

async function showDetails() {
  const authenticated = await requireAuth();

  if (!authenticated) {
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id"));

  try {
    const items = await fetchMenu();

    const item = items.find(function (entry) {
      return entry.id === id;
    });

    if (item === undefined) {
      const message = document.createElement("p");
      message.className = "not-found";
      message.textContent = "Item not found";
      detailBox.replaceChildren(message);
      return;
    }

    const { name, category, price, available } = item;

    const status =
      available === true ? "Available now" : "Currently unavailable";

    document.title = `${name} - QuickBite`;

    const heading = document.createElement("h2");
    heading.textContent = name;

    const categoryText = document.createElement("p");
    categoryText.textContent = `Category: ${category}`;

    const priceText = document.createElement("p");
    priceText.textContent = `Price: ₹${price}`;

    const statusText = document.createElement("p");
    statusText.textContent = status;

    detailBox.replaceChildren(heading, categoryText, priceText, statusText);
  } catch (error) {
    const message = document.createElement("p");
    message.className = "not-found";
    message.textContent = "Could not load item details";

    detailBox.replaceChildren(message);
  }
}

showDetails();

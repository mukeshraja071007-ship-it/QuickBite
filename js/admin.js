import { supabase, requireAdmin } from "./supabaseClient.js";
const logoutButton = document.getElementById("adminLogout");

logoutButton.addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    alert(error.message);
    return;
  }

  window.location.replace("index.html");
});

const PAGE_SIZE = 10;

let currentPage = 1;
let totalPages = 1;
let searchText = "";
let selectedStatus = "";

const ordersContainer = document.getElementById("ordersContainer");
const catalogContainer = document.getElementById("catalogContainer");

const searchInput = document.getElementById("orderSearch");
const statusFilter = document.getElementById("statusFilter");
const pageInfo = document.getElementById("pageInfo");

const prevPage = document.getElementById("prevPage");
const nextPage = document.getElementById("nextPage");
const exportButton = document.getElementById("exportOrders");

// Check admin access before loading data
const isAdmin = await requireAdmin();

if (isAdmin) {
  loadOrders();
  loadCatalog();
}

// Fetch orders with database filtering and pagination
async function loadOrders() {
  ordersContainer.textContent = "Loading orders...";

  const from = (currentPage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase.from("orders").select("*", { count: "exact" });

  if (selectedStatus) {
    query = query.eq("status", selectedStatus);
  }

  if (searchText) {
    query = query.ilike("customer_name", `%${searchText}%`);
  }

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    ordersContainer.textContent = error.message;
    return;
  }

  totalPages = Math.max(1, Math.ceil((count || 0) / PAGE_SIZE));

  if (currentPage > totalPages) {
    currentPage = totalPages;
    return loadOrders();
  }

  pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;

  prevPage.disabled = currentPage === 1;
  nextPage.disabled = currentPage >= totalPages;

  ordersContainer.replaceChildren();

  if (!data || data.length === 0) {
    ordersContainer.textContent = "No orders found.";
    return;
  }

  data.forEach((order) => {
    const card = document.createElement("div");
    const heading = document.createElement("h3");
    const details = document.createElement("p");
    const status = document.createElement("select");

    heading.textContent = `Order #${order.id} - ${order.customer_name}`;
    details.textContent = `Total: ₹${order.total} | Date: ${new Date(order.created_at).toLocaleString()}`;

    ["Pending", "Preparing", "Completed", "Cancelled"].forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      status.appendChild(option);
    });

    status.value = order.status || "Pending";

    status.addEventListener("change", async () => {
      const { error } = await supabase
        .from("orders")
        .update({ status: status.value })
        .eq("id", order.id);

      if (error) {
        alert(error.message);
        status.value = order.status || "Pending";
        return;
      }

      order.status = status.value;
    });

    card.append(heading, details, status);
    ordersContainer.appendChild(card);
  });
}

// Search with a 300ms debounce
let searchTimer;

searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);

  searchTimer = setTimeout(() => {
    searchText = searchInput.value.trim();
    currentPage = 1;
    loadOrders();
  }, 300);
});

// Filter by order status
statusFilter.addEventListener("change", () => {
  selectedStatus = statusFilter.value;
  currentPage = 1;
  loadOrders();
});

// Pagination
prevPage.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    loadOrders();
  }
});

nextPage.addEventListener("click", () => {
  if (currentPage < totalPages) {
    currentPage++;
    loadOrders();
  }
});

// Load catalog items
async function loadCatalog() {
  catalogContainer.textContent = "Loading catalog...";

  const { data, error } = await supabase
    .from("items")
    .select("id, name, price, category, is_available, is_archived")
    .eq("is_archived", false)
    .order("id");

  if (error) {
    catalogContainer.textContent = error.message;
    return;
  }

  catalogContainer.replaceChildren();

  data.forEach((item) => {
    const card = document.createElement("div");
    const heading = document.createElement("h3");
    const details = document.createElement("p");
    const availabilityButton = document.createElement("button");
    const archiveButton = document.createElement("button");

    heading.textContent = item.name;
    details.textContent = `₹${item.price} | ${item.category}`;

    availabilityButton.textContent = item.is_available
      ? "In Stock"
      : "Out of Stock";

    availabilityButton.addEventListener("click", async () => {
      const newValue = !item.is_available;

      const { error } = await supabase
        .from("items")
        .update({ is_available: newValue })
        .eq("id", item.id);

      if (error) {
        alert(error.message);
        return;
      }

      item.is_available = newValue;
      availabilityButton.textContent = newValue ? "In Stock" : "Out of Stock";
    });

    archiveButton.textContent = "Archive Item";

    archiveButton.addEventListener("click", async () => {
      if (!confirm(`Archive ${item.name}?`)) return;

      const { error } = await supabase
        .from("items")
        .update({ is_archived: true })
        .eq("id", item.id);

      if (error) {
        alert(error.message);
        return;
      }

      card.remove();
    });

    card.append(heading, details, availabilityButton, archiveButton);

    catalogContainer.appendChild(card);
  });
}

// Export currently filtered orders to CSV
exportButton.addEventListener("click", exportOrders);

async function exportOrders() {
  let query = supabase.from("orders").select("*");

  if (selectedStatus) {
    query = query.eq("status", selectedStatus);
  }

  if (searchText) {
    query = query.ilike("customer_name", `%${searchText}%`);
  }

  const { data, error } = await query.order("created_at", {
    ascending: false,
  });

  if (error) {
    alert(error.message);
    return;
  }

  const columns = ["id", "customer_name", "total", "status", "created_at"];

  const escapeCSV = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;

  const csv = [
    columns.map(escapeCSV).join(","),
    ...data.map((order) =>
      columns.map((column) => escapeCSV(order[column])).join(","),
    ),
  ].join("\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "orders-report.csv";
  link.click();

  URL.revokeObjectURL(url);
}

import { requireAuth, supabase } from "./supabaseClient.js";

const receiptContent = document.getElementById("receiptContent");
const printButton = document.getElementById("printReceipt");

async function loadReceipt() {
  try {
    await requireAuth();

    const orderId = new URLSearchParams(window.location.search).get("orderId");

    if (!orderId || !/^[1-9]\d*$/.test(orderId)) {
      throw new Error("Invalid order ID.");
    }

    const { data: order, error } = await supabase
      .from("orders")
      .select("id, customer_name, total, status, created_at")
      .eq("id", orderId)
      .maybeSingle();

    if (error) throw error;
    if (!order) throw new Error("Order not found or access denied.");

    const { data: items, error: itemsError } = await supabase
      .from("order_items")
      .select("item_name, quantity, unit_price")
      .eq("order_id", orderId)
      .order("id");

    if (itemsError) throw itemsError;

    const date = new Date(order.created_at).toLocaleString("en-IN");

    receiptContent.innerHTML = `
      <div class="receipt-details">
        <p><strong>Order ID:</strong> #${order.id}</p>
        <p><strong>Customer:</strong> ${escapeHTML(order.customer_name)}</p>
        <p><strong>Date:</strong> ${date}</p>
        <p><strong>Status:</strong> ${escapeHTML(order.status)}</p>
      </div>

      <h2>Order Items</h2>

      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Price</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${items
            .map(
              (item) => `
            <tr>
              <td>${escapeHTML(item.item_name)}</td>
              <td>${item.quantity}</td>
              <td>₹${Number(item.unit_price).toFixed(2)}</td>
              <td>₹${(Number(item.unit_price) * item.quantity).toFixed(2)}</td>
            </tr>
          `,
            )
            .join("")}
        </tbody>
      </table>

      <h2 class="grand-total">
        Grand Total: ₹${Number(order.total).toFixed(2)}
      </h2>

      <p class="thank-you">Thank you for ordering with QuickBite!</p>
    `;

    printButton.disabled = false;
  } catch (error) {
    receiptContent.innerHTML = `
      <p class="receipt-error">${escapeHTML(error.message || "Unable to load receipt.")}</p>
    `;
  }
}

function escapeHTML(value) {
  return String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
}

printButton.addEventListener("click", () => window.print());

loadReceipt();

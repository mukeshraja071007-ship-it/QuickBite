const ordersKey = "quickbiteOrders";
const themeKey = "quickbiteTheme";

export function calcTotal(price, qty) {
  return price * qty;
}

export function getOrders() {
  const saved = localStorage.getItem(ordersKey);
  if (saved === null) {
    return [];
  }
  return JSON.parse(saved);
}

export function saveOrders(orders) {
  localStorage.setItem(ordersKey, JSON.stringify(orders));
}

export function clearSavedOrders() {
  localStorage.removeItem(ordersKey);
}

export function getTheme() {
  const saved = localStorage.getItem(themeKey);
  if (saved === null) {
    return "light";
  }
  return saved;
}

export function saveTheme(theme) {
  localStorage.setItem(themeKey, theme);
}
export function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(function () {
      fn(...args);
    }, delay);
  };
}

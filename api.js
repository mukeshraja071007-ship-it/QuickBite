export async function fetchMenu() {
  const res = await fetch("./menu.json");
  if (res.ok === false) {
    throw new Error("Menu file could not be loaded");
  }
  const data = await res.json();
  return data;
}

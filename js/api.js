import { supabase } from "./supabaseClient.js";

export async function fetchMenu() {
  const { data, error } = await supabase
    .from("items")
    .select("id, name, price, category, is_available")
    .eq("is_archived", false)
    .order("id", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data.map(function (item) {
    return {
      id: item.id,
      name: item.name,
      price: Number(item.price),
      category: item.category,
      available: item.is_available,
    };
  });
}

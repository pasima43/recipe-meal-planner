// spoonacularAPI.js
// Gets recipe data from the Spoonacular API.

import { SPOONACULAR_API_KEY } from "./config.js";

// Every Spoonacular address starts with this text
const BASE_URL = "https://api.spoonacular.com";

// Send a request to Spoonacular and return the answer.
// "path" is the part of the address that says what we want.
// "params" are extra options, like the search words.
async function request(path, params = {}) {
  // Join the options and the API key into the text after the "?" in the address
  const query = new URLSearchParams({ ...params, apiKey: SPOONACULAR_API_KEY });
  const response = await fetch(`${BASE_URL}${path}?${query}`);

  // If the request failed, stop with a clear message
  if (!response.ok) {
    // Status 402 means the free daily limit is used up
    if (response.status === 402) {
      throw new Error("Daily Spoonacular limit reached. Try again tomorrow.");
    }
    throw new Error(`Spoonacular request failed (status ${response.status}).`);
  }

  // Turn the answer into a JavaScript object
  return response.json();
}

// Search recipes by name or ingredient.
// We return a list of up to 12 recipes.
export async function searchRecipes(query, number = 12) {
  const data = await request("/recipes/complexSearch", { query, number });
  return data.results;
}

// Get one recipe with its ingredients, instructions and nutrition.
// One request gives us all three, which saves daily points.
export async function getRecipeDetails(id) {
  return request(`/recipes/${id}/information`, { includeNutrition: true });
}
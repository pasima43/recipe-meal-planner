// favorites.js
// Saves favorite recipes and shows them on favorites.html.

import { getData, saveData } from "./storage.js";
import { showMessage } from "./utils.js";

// The name we save the favorites under in local storage
const FAVORITES_KEY = "favorites";

// Get the list of favorites. If nothing is saved yet, we get an empty list.
export function getFavorites() {
  return getData(FAVORITES_KEY, []);
}

// Add one recipe to the favorites list.
// We return true if it was added, or false if it was already there.
export function addToFavorites(recipe) {
  const favorites = getFavorites();

  // Look for this recipe in the list, so we do not save it twice
  const alreadySaved = favorites.some((item) => item.id === recipe.id);

  if (alreadySaved) {
    return false;
  }

  // Keep only what we need to show later
  favorites.push({
    id: recipe.id,
    title: recipe.title,
    source: recipe.source,
  });

  saveData(FAVORITES_KEY, favorites);
  return true;
}

// Remove one recipe from the favorites list, then save the list.
function removeFromFavorites(id) {
  const favorites = getFavorites();

  // Keep every recipe except the one we are removing
  const newList = favorites.filter((item) => item.id !== id);

  saveData(FAVORITES_KEY, newList);
}

// Build the list on favorites.html.
function showFavorites() {
  const list = document.querySelector("#favorites-list");
  const message = document.querySelector("#status-message");
  const favorites = getFavorites();

  // Clear the old list first
  list.replaceChildren();

  // If there are no favorites, tell the user
  if (favorites.length === 0) {
    showMessage(message, "You have no favorite recipes yet.");
    return;
  }

  showMessage(message, "");

  // Make one list item for each favorite
  favorites.forEach((recipe) => {
    const item = document.createElement("li");

    // A link to the recipe page
    const link = document.createElement("a");
    // Old saved favorites have no source, so we use "spoonacular" for them
    const source = recipe.source || "spoonacular";
    link.href = `recipe.html?id=${recipe.id}&source=${source}`;
    link.textContent = recipe.title;

    // A button to remove this favorite
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "btn favorite-remove";
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", () => {
      removeFromFavorites(recipe.id);
      showFavorites();
    });

    item.append(link, removeButton);
    list.append(item);
  });
}

// This part only runs on favorites.html, because only that page has the list.
const favoritesList = document.querySelector("#favorites-list");

if (favoritesList) {
  // Put the current year in the footer
  document.querySelector("#year").textContent = new Date().getFullYear();

  // Show the saved favorites
  showFavorites();
}
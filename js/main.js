// main.js
// Connects the pages to the data. It runs on the search page and on the recipe page.

import { searchRecipes, getRecipeDetails } from "./spoonacularAPI.js";
import {
  getMealDetails,
  getCategories,
  filterByCategory,
  getRandomMeal,
} from "./mealDbAPI.js";
import { showRecipeCards, createRecipeDetails } from "./recipeCard.js";
import { addToPlan, loadDaysAndMeals } from "./mealPlan.js";
import { showMessage } from "./utils.js";
import { addToFavorites } from "./favorites.js";

// The message area where we show "Searching...", errors and results
const statusMessage = document.querySelector("#status-message");

// Put the current year in the footer
document.querySelector("#year").textContent = new Date().getFullYear();

// Set up the search page. "form" is the search form.
function initSearchPage(form) {
  const input = document.querySelector("#search-input");
  const results = document.querySelector("#results");

  // Fill the category list and connect it
  setupCategoryFilter(results);
  setupSurpriseButton();

  // When the user sends the form, search for the recipes
  form.addEventListener("submit", async (event) => {
    // Stop the page from reloading
    event.preventDefault();

    // Read the search words and remove extra spaces
    const query = input.value.trim();

    // Do nothing if the box is empty
    if (!query) return;

    statusMessage.textContent = "Searching...";
    results.replaceChildren();

    try {
      const recipes = await searchRecipes(query);

      // Tell the user when nothing was found
      if (recipes.length === 0) {
        statusMessage.textContent = `No recipes found for "${query}".`;
        return;
      }

      // Show how many recipes were found, then show the cards
      statusMessage.textContent = `Showing ${recipes.length} recipes for "${query}".`;
      showRecipeCards(recipes, results);
    } catch (error) {
      // If something went wrong, show the error message
      statusMessage.textContent = error.message;
    }
  });
}

// Connect the "Surprise Me" button.
// When it is clicked, we get a random meal and open its recipe page.
function setupSurpriseButton() {
  const button = document.querySelector("#surprise-button");

  button.addEventListener("click", async () => {
    // Tell the user we are working on it
    statusMessage.textContent = "Finding a surprise...";

    try {
      const meal = await getRandomMeal();

      // Go to the recipe page of the random meal
      window.location.href = `recipe.html?id=${meal.idMeal}&source=mealdb`;
    } catch (error) {
      statusMessage.textContent = error.message;
    }
  });
}

// Fill the category list and show the meals when a category is picked.
// "results" is the area where the recipe cards appear.
async function setupCategoryFilter(results) {
  const select = document.querySelector("#category-select");

  try {
    // Get the category names from TheMealDB and add each one to the list
    const categories = await getCategories();
    categories.forEach((name) => {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      select.append(option);
    });
  } catch (error) {
    statusMessage.textContent = error.message;
    return;
  }

  // When the user picks a category, show its meals
  select.addEventListener("change", async () => {
    const category = select.value;

    // Do nothing if the user picked "Choose a category"
    if (!category) return;

    // Tell the user we are working on it, and clear the old cards
    statusMessage.textContent = "Loading meals...";
    results.replaceChildren();

    try {
      const meals = await filterByCategory(category);

      // Change each meal to the shape our recipe cards use
      const recipes = meals.map((meal) => ({
        id: meal.idMeal,
        title: meal.strMeal,
        image: meal.strMealThumb,
        source: "mealdb",
      }));

      statusMessage.textContent = `Showing ${recipes.length} ${category} meals.`;
      showRecipeCards(recipes, results);
    } catch (error) {
      statusMessage.textContent = error.message;
    }
  });
}

// Fill the Day and Meal lists with the options from the JSON file.
async function fillPlanLists() {
  const daySelect = document.querySelector("#plan-day");
  const mealSelect = document.querySelector("#plan-meal");

  try {
    const data = await loadDaysAndMeals();

    // Add one option for each day
    data.days.forEach((day) => {
      const option = document.createElement("option");
      option.value = day;
      option.textContent = day;
      daySelect.append(option);
    });

    // Add one option for each meal
    data.meals.forEach((meal) => {
      const option = document.createElement("option");
      option.value = meal;
      option.textContent = meal;
      mealSelect.append(option);
    });
  } catch (error) {
    statusMessage.textContent = error.message;
  }
}

// Connect the "Add to plan" form on the recipe page.
// "recipe" is the recipe that is being shown.
function setupPlanForm(recipe) {
  const form = document.querySelector("#plan-form");
  const message = document.querySelector("#plan-message");

  // Fill the Day and Meal lists from data/categories.json
  fillPlanLists();

  // Show the form (it is hidden until the recipe has loaded)
  form.hidden = false;

  // When the form is sent, save the recipe in the plan
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    // Read the day and the meal the user picked
    const day = document.querySelector("#plan-day").value;
    const meal = document.querySelector("#plan-meal").value;

    // Save it and tell the user
    addToPlan(day, meal, recipe);
    showMessage(message, `Added to ${day} ${meal}.`);
  });
}

// Connect the "Save to favorites" button on the recipe page.
// "recipe" is the recipe that is being shown.
function setupFavoriteButton(recipe) {
  const button = document.querySelector("#favorite-button");
  const message = document.querySelector("#favorite-message");

  // Show the button (it is hidden until the recipe has loaded)
  button.hidden = false;

  // When the button is clicked, save the recipe as a favorite
  button.addEventListener("click", () => {
    const wasAdded = addToFavorites(recipe);

    if (wasAdded) {
      showMessage(message, "Saved to your favorites.");
    } else {
      showMessage(message, "This recipe is already in your favorites.");
    }
  });
}

// Set up the recipe page. "container" is the area where the recipe is shown.
async function initRecipePage(container) {
  // Read the recipe id from the page address (recipe.html?id=123)
  const id = new URLSearchParams(window.location.search).get("id");

  // If there is no id, there is no recipe to show
  if (!id) {
    statusMessage.textContent = "No recipe selected. Go back and pick one.";
    return;
  }

  statusMessage.textContent = "Loading recipe...";

  try {
    // The link says source=mealdb when the recipe comes from TheMealDB
    const source = new URLSearchParams(window.location.search).get("source");

    // Get the recipe from the right API, and remember where it came from
    let recipe;
    if (source === "mealdb") {
      recipe = await getMealDetails(id);
      recipe.source = "mealdb";
    } else {
      recipe = await getRecipeDetails(id);
      recipe.source = "spoonacular";
    }

    // Put the recipe name in the browser tab
    document.title = `${recipe.title} | Recipe and Meal Planner`;

    // Show the recipe, then connect the plan form and the favorites button
    container.replaceChildren(createRecipeDetails(recipe));
    setupPlanForm(recipe);
    setupFavoriteButton(recipe);

    // The recipe is loaded, so clear the "Loading recipe..." message
    statusMessage.textContent = "";
  } catch (error) {
    // If something went wrong, show the error message
    statusMessage.textContent = error.message;
  }
}

// Check which page we are on. Only the search page has the search form,
// and only the recipe page has the recipe area.
const searchForm = document.querySelector("#search-form");
const recipeDetails = document.querySelector("#recipe-details");

if (searchForm) initSearchPage(searchForm);
if (recipeDetails) initRecipePage(recipeDetails);
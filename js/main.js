import { searchRecipes, getRecipeDetails } from "./spoonacularAPI.js";
import {
  getMealDetails,
  getCategories,
  filterByCategory,
  getRandomMeal,
} from "./mealDbAPI.js";
import { showRecipeCards, createRecipeDetails } from "./recipeCard.js";
import { addToPlan } from "./mealPlan.js";
import { showMessage } from "./utils.js";
import { addToFavorites } from "./favorites.js";

const statusMessage = document.querySelector("#status-message");
document.querySelector("#year").textContent = new Date().getFullYear();

function initSearchPage(form) {
  const input = document.querySelector("#search-input");
  const results = document.querySelector("#results");

  // Fill the category list and connect it
  setupCategoryFilter(results);
  setupSurpriseButton();

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const query = input.value.trim();
    if (!query) return;

    statusMessage.textContent = "Searching...";
    results.replaceChildren();

    try {
      const recipes = await searchRecipes(query);

      if (recipes.length === 0) {
        statusMessage.textContent = `No recipes found for "${query}".`;
        return;
      }

      statusMessage.textContent = `Showing ${recipes.length} recipes for "${query}".`;
      showRecipeCards(recipes, results);
    } catch (error) {
      statusMessage.textContent = error.message;
    }
  });
}

// Connect the "Surprise Me" button.
// When it is clicked, we get a random meal and open its recipe page.
function setupSurpriseButton() {
  const button = document.querySelector("#surprise-button");

  button.addEventListener("click", async () => {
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

// Connect the "Add to plan" form on the recipe page.
// "recipe" is the recipe that is being shown.
function setupPlanForm(recipe) {
  const form = document.querySelector("#plan-form");
  const message = document.querySelector("#plan-message");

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

async function initRecipePage(container) {
  const id = new URLSearchParams(window.location.search).get("id");

  if (!id) {
    statusMessage.textContent = "No recipe selected. Go back and pick one.";
    return;
  }

  statusMessage.textContent = "Loading recipe...";

  try {
    // The link says source=mealdb when the recipe comes from TheMealDB
    const source = new URLSearchParams(window.location.search).get("source");

    let recipe;
    if (source === "mealdb") {
      recipe = await getMealDetails(id);
      recipe.source = "mealdb";
    } else {
      recipe = await getRecipeDetails(id);
      recipe.source = "spoonacular";
    }
    document.title = `${recipe.title} | Recipe and Meal Planner`;
    container.replaceChildren(createRecipeDetails(recipe));
    setupPlanForm(recipe);
    setupFavoriteButton(recipe);
    statusMessage.textContent = "";
  } catch (error) {
    statusMessage.textContent = error.message;
  }
}

const searchForm = document.querySelector("#search-form");
const recipeDetails = document.querySelector("#recipe-details");

if (searchForm) initSearchPage(searchForm);
if (recipeDetails) initRecipePage(recipeDetails);
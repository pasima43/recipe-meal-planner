// mealPlan.js
// Saves meals in the weekly plan and shows them on plan.html.

import { getData, saveData } from "./storage.js";
import { showMessage } from "./utils.js";

// The name we save the plan under in local storage
const PLAN_KEY = "mealPlan";

// The days and meals shown in the table.
// They start empty and are filled from data/categories.json.
let DAYS = [];
let MEALS = [];

// Load the days and meals from the JSON file.
// We also return them, so other files can use them too.
export async function loadDaysAndMeals() {
  const response = await fetch("data/categories.json");

  if (!response.ok) {
    throw new Error("Could not load the days and meals.");
  }

  const data = await response.json();
  DAYS = data.days;
  MEALS = data.meals;
  return data;
}

// Get the whole plan. If nothing is saved yet, we get an empty object.
export function getPlan() {
  return getData(PLAN_KEY, {});
}

// Add one recipe to a day and a meal, then save the plan.
export function addToPlan(day, meal, recipe) {
  const plan = getPlan();

  // If this day has no meals yet, make an empty box for it
  if (plan[day] === undefined) {
    plan[day] = {};
  }

  // Keep only what we need to show later
  // Make a simple list of the ingredient texts, for the shopping list
  const ingredientTexts = [];
  recipe.extendedIngredients.forEach((ingredient) => {
    ingredientTexts.push(ingredient.original);
  });

  plan[day][meal] = {
    id: recipe.id,
    title: recipe.title,
    source: recipe.source,
    ingredients: ingredientTexts,
  };

  saveData(PLAN_KEY, plan);
}

// Remove one recipe from a day and a meal, then save the plan.
function removeFromPlan(day, meal) {
  const plan = getPlan();

  if (plan[day] !== undefined) {
    delete plan[day][meal];
  }

  saveData(PLAN_KEY, plan);
}

// Build the table on plan.html.
function showPlan() {
  const tableBody = document.querySelector("#plan-body");
  const plan = getPlan();

  // Clear the old rows first
  tableBody.replaceChildren();

  // Make one row for each day
  DAYS.forEach((day) => {
    const row = document.createElement("tr");

    // First cell: the name of the day
    const dayCell = document.createElement("th");
    dayCell.scope = "row";
    dayCell.textContent = day;
    row.append(dayCell);

    // One cell for each meal of that day
    MEALS.forEach((meal) => {
      const cell = document.createElement("td");

      // Look for a saved recipe for this day and meal
      let saved = null;
      if (plan[day] !== undefined && plan[day][meal] !== undefined) {
        saved = plan[day][meal];
      }

      if (saved === null) {
        // Nothing saved: show the word "Empty"
        cell.textContent = "Empty";
      } else {
        // A link to the recipe page
        const link = document.createElement("a");
        // Old saved meals have no source, so we use "spoonacular" for them
        const source = saved.source || "spoonacular";
        link.href = `recipe.html?id=${saved.id}&source=${source}`;
        link.textContent = saved.title;

        // A button to remove this meal
        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "btn plan-remove";
        removeButton.textContent = "Remove";
        removeButton.addEventListener("click", () => {
          removeFromPlan(day, meal);
          showPlan();
        });

        cell.append(link, removeButton);
      }

      row.append(cell);
    });

    tableBody.append(row);
  });
}

// Build the shopping list from the ingredients of all planned meals.
function showShoppingList() {
  const listElement = document.querySelector("#shopping-list");
  const message = document.querySelector("#list-message");
  const plan = getPlan();

  // This will hold every ingredient, without repeats
  const allIngredients = [];

  // Go through every day, then every meal of that day
  DAYS.forEach((day) => {
    MEALS.forEach((meal) => {
      if (plan[day] !== undefined && plan[day][meal] !== undefined) {
        const saved = plan[day][meal];

        // Old saved meals have no ingredients, so we use an empty list for them
        const ingredients = saved.ingredients || [];

        ingredients.forEach((text) => {
          // Add the ingredient only if it is not in the list yet
          if (!allIngredients.includes(text)) {
            allIngredients.push(text);
          }
        });
      }
    });
  });

  // Clear the old list first
  listElement.replaceChildren();

  // If there is nothing to show, tell the user
  if (allIngredients.length === 0) {
    showMessage(message, "No ingredients yet. Add meals to your plan first.");
    return;
  }

  showMessage(message, `${allIngredients.length} items to buy.`);

  // Make one list item for each ingredient
  allIngredients.forEach((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    listElement.append(item);
  });
}

// This part only runs on plan.html, because only that page has the table.
const planBody = document.querySelector("#plan-body");

if (planBody) {
  // Put the current year in the footer
  document.querySelector("#year").textContent = new Date().getFullYear();

  // Load the days and meals from the JSON file, then show the saved plan
  loadDaysAndMeals().then(showPlan);

  // The "Clear week" button saves an empty plan
  // The "Make shopping list" button builds the list
  const makeListButton = document.querySelector("#make-list");
  makeListButton.addEventListener("click", showShoppingList);

  const clearButton = document.querySelector("#clear-plan");
  clearButton.addEventListener("click", () => {
    saveData(PLAN_KEY, {});
    showPlan();
    showMessage(document.querySelector("#status-message"), "Plan cleared.");
  });
}
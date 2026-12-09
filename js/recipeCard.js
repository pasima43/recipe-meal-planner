// recipeCard.js
// Builds the recipe cards and the recipe details page with DOM methods.

// Build one recipe card from a recipe object.
// The card has a picture, a title and a "View recipe" link.
export function createRecipeCard(recipe) {
  // The card is an article element
  const card = document.createElement("article");
  card.className = "recipe-card";

  // The picture. "lazy" loads it only when it is about to be seen.
  const image = document.createElement("img");
  image.className = "recipe-card__image";
  image.src = recipe.image;
  image.alt = recipe.title;
  image.loading = "lazy";

  // The part under the picture holds the title and the link
  const body = document.createElement("div");
  body.className = "recipe-card__body";

  // The recipe name
  const title = document.createElement("h2");
  title.className = "recipe-card__title";
  title.textContent = recipe.title;

  // The link to the recipe page, styled as a button
  const link = document.createElement("a");
  link.className = "btn btn--primary";
  // Spoonacular results have no source, so we use "spoonacular" for them
  const source = recipe.source || "spoonacular";
  link.href = `recipe.html?id=${recipe.id}&source=${source}`;
  link.textContent = "View recipe";

  // Put the pieces together and give back the finished card
  body.append(title, link);
  card.append(image, body);
  return card;
}

// Show a list of recipes as cards inside the "container" element.
// replaceChildren removes the old cards and adds the new ones.
export function showRecipeCards(recipes, container) {
  container.replaceChildren(...recipes.map(createRecipeCard));
}

// Find one nutrient (for example "Calories") in the recipe's nutrition data.
// We return text like "691 kcal", or "N/A" when the recipe has no nutrition.
function findNutrient(recipe, name) {
  const nutrients = recipe.nutrition?.nutrients ?? [];
  const match = nutrients.find((item) => item.name === name);
  return match ? `${Math.round(match.amount)} ${match.unit}` : "N/A";
}

// Build the whole recipe details page content from a recipe object.
// It works for recipes from both Spoonacular and TheMealDB.
export function createRecipeDetails(recipe) {
  // A fragment holds all the pieces together before they go on the page
  const fragment = document.createDocumentFragment();

  // The recipe name
  const title = document.createElement("h1");
  title.textContent = recipe.title;

  // The big picture
  const image = document.createElement("img");
  image.className = "recipe-details__image";
  image.src = recipe.image;
  image.alt = recipe.title;

  const info = document.createElement("p");
  // TheMealDB has no cooking time, so we only show this line when we have it
  if (recipe.readyInMinutes) {
    info.textContent = `Ready in ${recipe.readyInMinutes} minutes | Serves ${recipe.servings}`;
  }

  // The ingredients list: one list item for each ingredient
  const ingredientsHeading = document.createElement("h2");
  ingredientsHeading.textContent = "Ingredients";
  const ingredientList = document.createElement("ul");
  recipe.extendedIngredients.forEach((ingredient) => {
    const item = document.createElement("li");
    item.textContent = ingredient.original;
    ingredientList.append(item);
  });

  // The instructions: a numbered list, one item for each step
  const instructionsHeading = document.createElement("h2");
  instructionsHeading.textContent = "Instructions";
  const steps = recipe.analyzedInstructions?.[0]?.steps ?? [];
  let instructions;
  if (steps.length === 0) {
    // Some recipes have no steps, so we say so
    instructions = document.createElement("p");
    instructions.textContent = "No instructions available for this recipe.";
  } else {
    instructions = document.createElement("ol");
    steps.forEach((step) => {
      const item = document.createElement("li");
      item.textContent = step.step;
      instructions.append(item);
    });
  }

  // The nutrition list: calories, protein, carbs and fat
  const nutritionHeading = document.createElement("h2");
  nutritionHeading.textContent = "Nutrition (per serving)";
  const nutritionList = document.createElement("ul");
  // Each pair is [name shown on the page, name used by the API]
  [
    ["Calories", "Calories"],
    ["Protein", "Protein"],
    ["Carbs", "Carbohydrates"],
    ["Fat", "Fat"],
  ].forEach(([label, apiName]) => {
    const item = document.createElement("li");
    item.textContent = `${label}: ${findNutrient(recipe, apiName)}`;
    nutritionList.append(item);
  });

  // Put everything on the page in the right order
  fragment.append(
    title,
    image,
    info,
    ingredientsHeading,
    ingredientList,
    instructionsHeading,
    instructions,
    nutritionHeading,
    nutritionList,
  );
  return fragment;
}
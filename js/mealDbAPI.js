// mealDbAPI.js
// Gets meal data from the TheMealDB API (no API key needed).

// Every TheMealDB address starts with this text
const BASE_URL = "https://www.themealdb.com/api/json/v1/1";

// Send a request to TheMealDB and return the answer.
// "path" is the part of the address that says what we want.
async function request(path) {
  const response = await fetch(`${BASE_URL}${path}`);

  // If the request failed, stop with a clear message
  if (!response.ok) {
    throw new Error(`TheMealDB request failed (status ${response.status}).`);
  }

  // Turn the answer into a JavaScript object
  return response.json();
}

// Get the list of meal categories, for example "Beef" and "Seafood".
export async function getCategories() {
  const data = await request("/list.php?c=list");
  // The answer has objects, so we keep only the category names
  return data.meals.map((item) => item.strCategory);
}

// Get the list of cuisines (countries), for example "Italian".
export async function getCuisines() {
  const data = await request("/list.php?a=list");
  return data.meals.map((item) => item.strArea);
}

// Get the meals of one category.
// encodeURIComponent makes names with spaces safe to put in an address.
export async function filterByCategory(category) {
  const data = await request(`/filter.php?c=${encodeURIComponent(category)}`);
  // If nothing is found, the answer is null, so we give back an empty list
  return data.meals || [];
}

// Get the meals of one cuisine.
export async function filterByCuisine(cuisine) {
  const data = await request(`/filter.php?a=${encodeURIComponent(cuisine)}`);
  return data.meals || [];
}

// Get one random meal. This is used by the "Surprise Me" button.
export async function getRandomMeal() {
  const data = await request("/random.php");
  return data.meals[0];
}

// Get the details of one meal.
// We change them to the same shape as the Spoonacular recipes,
// so the recipe page can show recipes from both APIs.
export async function getMealDetails(id) {
  const data = await request(`/lookup.php?i=${id}`);
  const meal = data.meals[0];

  // TheMealDB keeps its ingredients in strIngredient1 to strIngredient20,
  // and the amounts in strMeasure1 to strMeasure20.
  const ingredients = [];
  for (let number = 1; number <= 20; number++) {
    const name = meal[`strIngredient${number}`];
    const amount = meal[`strMeasure${number}`];

    // Skip the empty ones
    if (name && name.trim() !== "") {
      let text = name.trim();

      // Put the amount in front of the name when there is one
      if (amount && amount.trim() !== "") {
        text = `${amount.trim()} ${name.trim()}`;
      }

      ingredients.push({ original: text });
    }
  }

  // The instructions come as one long text. We cut it into steps at each new line.
  const lines = meal.strInstructions.split("\n");
  const steps = [];
  lines.forEach((line) => {
    const text = line.trim();

    // Some meals have lines that only say "step 1", "step 2" and so on.
    // They are short, so we skip any short line that starts with "step".
    // A label is a short line like "step 1" or just "2"
    const isStepLabel =
      (text.toLowerCase().startsWith("step") && text.length < 10) ||
      (text.length < 4 && !isNaN(text));

    // Keep the line only if it has text and is not one of those labels
    if (text !== "" && !isStepLabel) {
      steps.push({ step: text });
    }
  });

  // Return the meal in the same shape as a Spoonacular recipe
  return {
    id: meal.idMeal,
    title: meal.strMeal,
    image: meal.strMealThumb,
    extendedIngredients: ingredients,
    analyzedInstructions: [{ steps: steps }],
  };
}
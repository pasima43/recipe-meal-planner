const BASE_URL = "https://www.themealdb.com/api/json/v1/1";

async function request(path) {
  const response = await fetch(`${BASE_URL}${path}`);

  if (!response.ok) {
    throw new Error(`TheMealDB request failed (status ${response.status}).`);
  }
  return response.json();
}

export async function getCategories() {
  const data = await request("/list.php?c=list");
  return data.meals.map((item) => item.strCategory);
}

export async function getCuisines() {
  const data = await request("/list.php?a=list");
  return data.meals.map((item) => item.strArea);
}

export async function filterByCategory(category) {
  const data = await request(`/filter.php?c=${encodeURIComponent(category)}`);
  return data.meals || [];
}

export async function filterByCuisine(cuisine) {
  const data = await request(`/filter.php?a=${encodeURIComponent(cuisine)}`);
  return data.meals || [];
}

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
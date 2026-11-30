// storage.js
// These two functions save and load data in the browser's local storage.

// Get saved data.
// "key" is the name the data was saved under.
// "emptyValue" is what we return if nothing was saved yet.
export function getData(key, emptyValue) {
  // Ask local storage for the saved text
  const savedText = localStorage.getItem(key);

  // If nothing was saved yet, give back the empty value
  if (savedText === null) {
    return emptyValue;
  }

  // Turn the saved text back into a list or object
  return JSON.parse(savedText);
}

// Save data.
// "value" is the list or object we want to keep.
export function saveData(key, value) {
  // Local storage only keeps text, so turn the value into text first
  const text = JSON.stringify(value);

  // Save the text under the key
  localStorage.setItem(key, text);
}
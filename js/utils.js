// utils.js
// Small helper functions used on more than one page.

// Show a short message on the page.
// "element" is the HTML element where the message appears.
// "text" is the message to show.
export function showMessage(element, text) {
  // Put the message inside the element
  element.textContent = text;
}
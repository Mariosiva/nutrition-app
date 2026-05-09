export function SearchBox(placeholder = "Busca cualquier alimento en USDA"): HTMLInputElement {
  const input = document.createElement("input");
  input.className = "search-box";
  input.type = "search";
  input.placeholder = placeholder;
  return input;
}

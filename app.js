// ============================================================
//  THE ITEM LIST: the only place item types are defined.
//  To add, remove or rename an item, change this list.
//  - id:   a short permanent name (saved data uses this, so don't change it
//          for an existing item)
//  - name: what's shown on screen
//  - icon: an emoji for now; later this could become an SVG or photo
// ============================================================
const ITEMS = [
  { id: "plate",     name: "Plate",         icon: "🍽️" },
  { id: "bowl",      name: "Bowl",          icon: "🥣" },
  { id: "bottle",    name: "Bottle",        icon: "🍼" },
  { id: "cup",       name: "Cup",           icon: "🥤" },
  { id: "lunchbox",  name: "Lunchbox",      icon: "🍱" },
  { id: "spoon",     name: "Spoon",         icon: "🥄" },
  { id: "sunhat",    name: "Sun hat",       icon: "👒" },
  { id: "clothes",   name: "Spare clothes", icon: "👕" },
  { id: "comforter", name: "Comforter",     icon: "🧸" },
];

// Makes the picture for one item.
// This is the ONLY function that knows icons are emoji. To switch to
// SVGs or photos later, give items an `image` field and change just this.
function makeIcon(item) {
  const span = document.createElement("span");
  span.className = "item-icon";
  span.textContent = item.icon;
  return span;
}

// Builds one big button per item and puts them into the grid.
function drawItemGrid() {
  const grid = document.getElementById("item-grid");
  grid.innerHTML = ""; // start empty

  for (const item of ITEMS) {
    const button = document.createElement("button");
    button.className = "item-button";

    const name = document.createElement("span");
    name.className = "item-name";
    name.textContent = item.name;

    button.append(makeIcon(item), name);

    // Tapping does nothing yet; Step 3 will add it to "Today's box".
    button.addEventListener("click", function () {
      console.log("Tapped:", item.name);
    });

    grid.append(button);
  }
}

// Start the app
drawItemGrid();

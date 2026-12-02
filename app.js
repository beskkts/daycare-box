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

// ============================================================
//  THE APP'S MEMORY ("state")
//  box: what's packed today, by item id, e.g.
//       { bottle: { count: 2, back: 0 } }
//       count = how many went, back = how many came home (used in Step 5)
//  stillAtDaycare: missing items carried over from earlier days, e.g.
//       { bottle: 1 }  (used in Step 6)
//  It's saved on the phone (localStorage) after every change.
// ============================================================

// The name of our "page" in the phone's localStorage notebook
const STORAGE_KEY = "daycare-box";

// What a brand-new, empty app looks like
function emptyState() {
  return { box: {}, stillAtDaycare: {} };
}

// Reads the saved state from the phone. If there's nothing saved yet,
// or the saved data is damaged, start with an empty box instead.
function loadState() {
  try {
    const text = localStorage.getItem(STORAGE_KEY);
    if (!text) return emptyState();

    const saved = JSON.parse(text); // turn the saved text back into data
    return {
      box: saved.box || {},
      stillAtDaycare: saved.stillAtDaycare || {},
    };
  } catch (error) {
    console.warn("Couldn't load saved data, starting fresh.", error);
    return emptyState();
  }
}

// Writes the current state to the phone as text
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("Couldn't save data.", error);
  }
}

let state = loadState();

// Finds an item in ITEMS by its id (e.g. "bottle")
function findItem(id) {
  return ITEMS.find(function (item) {
    return item.id === id;
  });
}

// Adds one of an item to today's box
function addToBox(id) {
  if (!state.box[id]) {
    state.box[id] = { count: 0, back: 0 };
  }
  state.box[id].count += 1;
  drawEverything();
}

// Takes one of an item out of today's box (removes the row at zero)
function removeOneFromBox(id) {
  const entry = state.box[id];
  if (!entry) return;

  entry.count -= 1;
  if (entry.back > entry.count) entry.back = entry.count;
  if (entry.count <= 0) {
    delete state.box[id];
  }
  drawEverything();
}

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

    // If this item is already packed, show a "×2" badge and a blue border
    const entry = state.box[item.id];
    if (entry) {
      button.classList.add("packed");
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = "×" + entry.count;
      button.append(badge);
    }

    // Tapping adds one to today's box
    button.addEventListener("click", function () {
      addToBox(item.id);
    });

    grid.append(button);
  }
}

// Builds the "Today's box" list: one row per packed item
function drawBoxList() {
  const list = document.getElementById("box-list");
  list.innerHTML = ""; // start empty

  // Show packed items in the same order as the ITEMS list
  const packedItems = ITEMS.filter(function (item) {
    return state.box[item.id];
  });

  if (packedItems.length === 0) {
    const message = document.createElement("li");
    message.className = "empty-message";
    message.textContent = "Nothing packed yet. Tap an item above.";
    list.append(message);
    return;
  }

  for (const item of packedItems) {
    const entry = state.box[item.id];

    const row = document.createElement("li");
    row.className = "box-row";

    const name = document.createElement("span");
    name.className = "box-row-name";
    name.textContent = item.name + " ";

    // Only show "×2" when there's more than one
    if (entry.count > 1) {
      const count = document.createElement("span");
      count.className = "box-row-count";
      count.textContent = "×" + entry.count;
      name.append(count);
    }

    const removeButton = document.createElement("button");
    removeButton.className = "remove-button";
    removeButton.textContent = "−";
    removeButton.setAttribute("aria-label", "Remove one " + item.name);
    removeButton.addEventListener("click", function () {
      removeOneFromBox(item.id);
    });

    row.append(makeIcon(item), name, removeButton);
    list.append(row);
  }
}

// Saves, then redraws the whole screen from `state`. Call this after any change.
function drawEverything() {
  saveState();
  drawItemGrid();
  drawBoxList();
}

// Start the app
drawEverything();

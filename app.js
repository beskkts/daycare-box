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

// Collect screen: one tap on the tick marks one more as back.
// When all are back, the next tap resets to none back (to undo mistakes).
function tickOne(id) {
  const entry = state.box[id];
  if (!entry) return;

  if (entry.back < entry.count) {
    entry.back += 1;
  } else {
    entry.back = 0;
  }
  drawEverything();
}

// Still at day care: one tap means one came home, so take one off the list.
// Asks first, because there's no undo once it's gone.
function stillCameHome(id) {
  if (!state.stillAtDaycare[id]) return;

  const item = findItem(id);
  if (!confirm("Did the " + item.name + " come home?")) return;

  state.stillAtDaycare[id] -= 1;
  if (state.stillAtDaycare[id] <= 0) {
    delete state.stillAtDaycare[id];
  }
  drawEverything();
}

// How many items in today's box are not back yet
function countMissingToday() {
  let missing = 0;
  for (const id in state.box) {
    missing += state.box[id].count - state.box[id].back;
  }
  return missing;
}

// "New day": ask first, then move anything missing to "Still at day care"
// and empty today's box.
function startNewDay() {
  const missing = countMissingToday();

  let question = "Start a new day?\n\nToday's box will be cleared.";
  if (missing === 1) {
    question += "\n\n1 item is still missing and will move to \"Still at day care\".";
  } else if (missing > 1) {
    question += "\n\n" + missing + " items are still missing and will move to \"Still at day care\".";
  }

  // confirm() shows the phone's "OK / Cancel" pop-up
  if (!confirm(question)) return;

  for (const id in state.box) {
    const entry = state.box[id];
    const notBack = entry.count - entry.back;
    if (notBack > 0) {
      state.stillAtDaycare[id] = (state.stillAtDaycare[id] || 0) + notBack;
    }
  }
  state.box = {};

  drawEverything();
  showScreen("pack"); // ready for the morning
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

// Builds the Collect screen: a summary line plus one tick-off row per item
function drawCollectList() {
  const list = document.getElementById("collect-list");
  const summary = document.getElementById("collect-summary");
  list.innerHTML = ""; // start empty

  const packedItems = ITEMS.filter(function (item) {
    return state.box[item.id];
  });

  // Summary line at the top
  let totalSent = 0;
  let totalBack = 0;
  for (const item of packedItems) {
    totalSent += state.box[item.id].count;
    totalBack += state.box[item.id].back;
  }
  if (totalSent === 0) {
    summary.textContent = "";
  } else if (totalBack === totalSent) {
    summary.textContent = "Everything's home! 🎉";
  } else {
    summary.textContent = totalBack + " of " + totalSent + " back";
  }

  if (packedItems.length === 0) {
    const message = document.createElement("li");
    message.className = "empty-message";
    message.textContent = "Nothing was packed today.";
    list.append(message);
    return;
  }

  for (const item of packedItems) {
    const entry = state.box[item.id];
    const allBack = entry.back >= entry.count;

    const row = document.createElement("li");
    row.className = "box-row " + (allBack ? "home" : "missing");

    // Name (with ×2 if more than one) and a status line underneath
    const text = document.createElement("span");
    text.className = "collect-row-text";

    const name = document.createElement("span");
    name.className = "box-row-name";
    name.textContent = item.name + (entry.count > 1 ? " ×" + entry.count : "");

    const status = document.createElement("span");
    status.className = "collect-status";
    if (allBack) {
      status.textContent = "Back ✓";
    } else if (entry.count > 1) {
      status.textContent = "Missing · " + entry.back + " of " + entry.count + " back";
    } else {
      status.textContent = "Missing";
    }
    text.append(name, status);

    // Big round tick button
    const tick = document.createElement("button");
    tick.className = "tick-button" + (allBack ? " done" : "");
    tick.textContent = allBack ? "✓" : "";
    tick.setAttribute("aria-label", "Mark " + item.name + " as back");
    tick.addEventListener("click", function () {
      tickOne(item.id);
    });

    row.append(makeIcon(item), text, tick);
    list.append(row);
  }
}

// Builds the "Still at day care" list (hidden when it's empty)
function drawStillList() {
  const section = document.getElementById("still-section");
  const list = document.getElementById("still-list");
  list.innerHTML = ""; // start empty

  const stillItems = ITEMS.filter(function (item) {
    return state.stillAtDaycare[item.id];
  });

  section.hidden = stillItems.length === 0;

  for (const item of stillItems) {
    const howMany = state.stillAtDaycare[item.id];

    const row = document.createElement("li");
    row.className = "box-row missing";

    const text = document.createElement("span");
    text.className = "collect-row-text";

    const name = document.createElement("span");
    name.className = "box-row-name";
    name.textContent = item.name + (howMany > 1 ? " ×" + howMany : "");

    const status = document.createElement("span");
    status.className = "collect-status";
    status.textContent = "Still at day care";
    text.append(name, status);

    const tick = document.createElement("button");
    tick.className = "tick-button";
    tick.setAttribute("aria-label", "One " + item.name + " came home");
    tick.addEventListener("click", function () {
      stillCameHome(item.id);
    });

    row.append(makeIcon(item), text, tick);
    list.append(row);
  }
}

// ============================================================
//  TABS: switch between the Pack and Collect screens
// ============================================================
function showScreen(screenName) {
  document.getElementById("pack-screen").hidden = screenName !== "pack";
  document.getElementById("collect-screen").hidden = screenName !== "collect";

  document.getElementById("tab-pack").classList.toggle("active", screenName === "pack");
  document.getElementById("tab-collect").classList.toggle("active", screenName === "collect");

  window.scrollTo(0, 0); // start each screen at the top
}

document.getElementById("tab-pack").addEventListener("click", function () {
  showScreen("pack");
});
document.getElementById("tab-collect").addEventListener("click", function () {
  showScreen("collect");
});

// Saves, then redraws the whole screen from `state`. Call this after any change.
function drawEverything() {
  saveState();
  drawItemGrid();
  drawBoxList();
  drawCollectList();
  drawStillList();

  // Grey out "New day" when today's box is empty (nothing to clear)
  document.getElementById("new-day-button").disabled =
    Object.keys(state.box).length === 0;
}

document.getElementById("new-day-button").addEventListener("click", startNewDay);

// Start the app
drawEverything();

// Turn on offline mode: register the service worker (sw.js).
// Only works on https:// addresses or localhost.
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(function (error) {
    console.warn("Offline mode not available here.", error);
  });
}

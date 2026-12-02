
/* ========================================
   THE BURGER JOSJIS
   MAIN JAVASCRIPT
======================================== */

const STORAGE_KEY = "theBurgerJointData";

/* ========================================
   DEFAULT BURGER MENU
======================================== */


const defaultBurgers = [
  {
    id: 1,
    name: "Big Mac",
    restaurant: "Pretty Bun",
    price: "Rp45.000",
    description: "Two beef patties, fresh lettuce, cheese, pickles, onions, and special sauce.",
    image: "assets/big-mac.jpg",
    favorite: false,
    sample: true
  },
  {
    id: 2,
    name: "Cheeseburger",
    restaurant: "Pretty Bun",
    price: "Rp25.000",
    description: "Beef patty with melted cheese, pickles, onions, and mustard sauce.",
    image: "assets/cheeseburger.jpg",
    favorite: false,
    sample: true
  },
  {
    id: 3,
    name: "Double Cheeseburger",
    restaurant: "Pretty Bun",
    price: "Rp35.000",
    description: "Two beef patties with two slices of cheese and classic burger sauce.",
    image: "assets/double-cheeseburger.jpg",
    favorite: false,
    sample: true
  },
  {
    id: 4,
    name: "McChicken",
    restaurant: "Pretty Bun",
    price: "Rp30.000",
    description: "Crispy chicken patty with fresh lettuce and creamy mayonnaise.",
    image: "assets/mcchicken.jpg",
    favorite: false,
    sample: true
  },
  {
    id: 5,
    name: "Filet-O-Fish",
    restaurant: "Pretty Bun",
    price: "Rp32.000",
    description: "Crispy fish fillet with melted cheese and creamy tartar sauce.",
    image: "assets/filet-o-fish.jpg",
    favorite: false,
    sample: true
  },
  {
    id: 6,
    name: "Double Big Mac",
    restaurant: "Pretty Bun",
    price: "Rp50.000",
    description: "A bigger Big Mac with four juicy beef patties, lettuce, cheese, and special sauce.",
    image: "assets/double-big-mac.jpeg",
    favorite: false,
    sample: true
  }
];

/* ========================================
   GET BURGER DATA
======================================== */

function getBurgers() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(defaultBurgers)
      );

      return [...defaultBurgers];
    }

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return [...defaultBurgers];
    }

    // Update default menus while preserving favorites
    const updatedDefaults = defaultBurgers.map(item => {
      const oldItem = parsed.find(
        burger => burger.id === item.id
      );

      return {
        ...item,
        favorite: oldItem
          ? Boolean(oldItem.favorite)
          : false
      };
    });

    // Keep user-submitted burgers
    const customBurgers = parsed.filter(
      burger => !burger.sample
    );

    const merged = [
      ...updatedDefaults,
      ...customBurgers
    ];

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(merged)
    );

    return merged;

  } catch (error) {
    console.error("Error loading burger data:", error);
    return [...defaultBurgers];
  }
}


/* ========================================
   SAVE BURGER DATA
======================================== */

function saveBurgers(burgers) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(burgers)
    );

    return true;

  } catch (error) {
    alert(
      "Data tidak bisa disimpan. Penyimpanan browser mungkin penuh."
    );

    return false;
  }
}


/* ========================================
   SECURITY / HTML ESCAPE
======================================== */

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}


/* ========================================
   VALIDATE IMAGE URL
======================================== */

function validImageUrl(value) {
  if (!value) {
    return defaultBurgers[0].image;
  }

  const imagePath = value.trim();

  // Allow HTTPS image URLs
  try {
    const url = new URL(imagePath);

    if (url.protocol === "https:") {
      return url.href;
    }
  } catch (error) {
    // Check local image path below
  }

  // Allow local images from assets folder
  if (/^assets\/[a-zA-Z0-9._/-]+\.(jpg|jpeg|png|webp)$/i.test(imagePath)) {
    return imagePath;
  }

  return defaultBurgers[0].image;
}


/* ========================================
   BURGER CARD COMPONENT
======================================== */

function burgerCard(burger) {
  const isFavorite = burger.favorite;

  return `
    <article class="burger-card">

      <img
        src="${escapeHTML(burger.image)}"
        alt="${escapeHTML(burger.name)}"
        loading="lazy"
        onerror="this.onerror=null; this.src='${defaultBurgers[0].image}'"
      >

      <div class="card-content">

        <p class="card-tag">
          PRETTY BUN DIRECTORY
        </p>

        <h3>
          ${escapeHTML(burger.name)}
        </h3>

        <p class="card-place">
          ${escapeHTML(burger.restaurant)}
        </p>

        <p class="card-description">
          ${escapeHTML(burger.description)}
        </p>

        <div class="card-bottom">

          <span class="card-price">
            ${escapeHTML(burger.price || "PRICE NOT LISTED")}
          </span>

          <div class="card-actions">

            <button
              class="small-action ${isFavorite ? "saved" : ""}"
              data-action="favorite"
              data-id="${burger.id}"
              type="button"
            >
              ${isFavorite ? "SAVED" : "SAVE"}
            </button>

            ${burger.sample ? "" : `
              <button
                class="small-action delete-action"
                data-action="delete"
                data-id="${burger.id}"
                type="button"
              >
                DELETE
              </button>
            `}

          </div>
        </div>
      </div>
    </article>
  `;
}


/* ========================================
   EMPTY STATE
======================================== */

function showEmpty(container, title, description) {
  container.innerHTML = `
    <div class="empty-state">

      <h2>${escapeHTML(title)}</h2>

      <p>${escapeHTML(description)}</p>

    </div>
  `;
}


/* ========================================
   HOME PAGE
======================================== */

function renderHome() {
  const container = document.getElementById("home-burgers");

  if (!container) return;

  const burgers = getBurgers().slice(0, 3);

  container.innerHTML = burgers
    .map(burgerCard)
    .join("");
}


/* ========================================
   MENU PAGE
======================================== */

function renderMenu(searchTerm = "") {
  const container = document.getElementById("menu-burgers");

  if (!container) return;

  const burgers = getBurgers();

  const filtered = burgers.filter(burger => {

    const searchText = (
      burger.name + " " +
      burger.restaurant + " " +
      burger.description
    ).toLowerCase();

    return searchText.includes(
      searchTerm.toLowerCase().trim()
    );

  });

  const menuCount = document.getElementById("menu-count");

  if (menuCount) {
    menuCount.textContent =
      `${filtered.length} BURGERS FOUND`;
  }

  if (filtered.length === 0) {

    showEmpty(
      container,
      "NO BURGERS FOUND.",
      "Try another search."
    );

    return;
  }

  container.innerHTML = filtered
    .map(burgerCard)
    .join("");
}


/* ========================================
   FAVORITES PAGE
======================================== */

function renderFavorites() {
  const container = document.getElementById("favorite-burgers");

  if (!container) return;

  const favorites = getBurgers().filter(
    burger => burger.favorite
  );

  if (favorites.length === 0) {

    showEmpty(
      container,
      "NOTHING SAVED YET.",
      "Find a burger you like and press SAVE to keep it here."
    );

    return;
  }

  container.innerHTML = favorites
    .map(burgerCard)
    .join("");
}


/* ========================================
   ADD BURGER FORM
======================================== */

function handleBurgerForm() {
  const form = document.getElementById("burger-form");

  if (!form) return;

  form.addEventListener("submit", event => {

    event.preventDefault();

    const formData = new FormData(form);

    const burgers = getBurgers();

    const newBurger = {

      id: Date.now(),

      name: formData.get("name").trim(),

      restaurant: formData.get("restaurant").trim(),

      price: formData.get("price").trim(),

      description: formData.get("description").trim(),

      image: validImageUrl(
        formData.get("image").trim()
      ),

      favorite: false,

      sample: false
    };

    burgers.unshift(newBurger);

    if (saveBurgers(burgers)) {

      form.reset();

      const message = document.getElementById("form-message");

      if (message) {
        message.textContent =
          "Your burger has been added to the menu.";
      }

    }

  });
}


/* ========================================
   FAVORITE & DELETE ACTIONS
======================================== */

function handleCardActions(event) {

  const button = event.target.closest(
    "button[data-action]"
  );

  if (!button) return;

  const id = Number(button.dataset.id);

  const action = button.dataset.action;

  let burgers = getBurgers();


  // SAVE / UNSAVE FAVORITE
  if (action === "favorite") {

    burgers = burgers.map(burger => {

      if (burger.id === id) {

        return {
          ...burger,
          favorite: !burger.favorite
        };

      }

      return burger;

    });

  }


  // DELETE CUSTOM BURGER
  if (action === "delete") {

    const selected = burgers.find(
      burger => burger.id === id
    );

    if (!selected || selected.sample) return;

    if (!confirm("Delete this burger recommendation?")) {
      return;
    }

    burgers = burgers.filter(
      burger => burger.id !== id
    );

  }


  // SAVE CHANGES
  if (saveBurgers(burgers)) {

    renderHome();

    renderMenu(
      document.getElementById("search-burger")?.value || ""
    );

    renderFavorites();

  }

}


/* ========================================
   SEARCH FUNCTION
======================================== */

function handleSearch() {

  const search = document.getElementById("search-burger");

  if (!search) return;

  search.addEventListener("input", event => {

    renderMenu(event.target.value);

  });

}


/* ========================================
   INITIALIZE WEBSITE
======================================== */

document.addEventListener("DOMContentLoaded", () => {

  renderHome();

  renderMenu();

  renderFavorites();

  handleBurgerForm();

  handleSearch();

  document.addEventListener(
    "click",
    handleCardActions
  );

});
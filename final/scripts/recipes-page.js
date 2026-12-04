import { fetchRecipes } from './recipes-api.js';
import {
  getSavedPlanIds,
  addRecipeToPlan,
  removeRecipeFromPlanByIndex,
  clearDailyPlan,
  saveActiveFilter,
  getActiveFilter
} from './storage.js';

let allRecipes = [];
let activeCategory = getActiveFilter();

const gridEl = document.querySelector('#recipes-grid');
const countEl = document.querySelector('#recipe-count');
const filterButtons = document.querySelectorAll('.filter-btn');
const planListEl = document.querySelector('#plan-list');
const totalCaloriesEl = document.querySelector('#total-calories');
const totalProteinEl = document.querySelector('#total-protein');
const clearPlanBtn = document.querySelector('#clear-plan-btn');
const modalEl = document.querySelector('#recipe-modal');
const modalBodyEl = document.querySelector('#modal-body');

async function initRecipesPage() {
  setupFilterListeners();
  setupBuilderListeners();
  setupModalListeners();

  try {
    allRecipes = await fetchRecipes();
    syncFilterButtonsUI();
    renderFilteredRecipes();
    renderDailyMacroPlan();
  } catch {
    if (gridEl) {
      gridEl.innerHTML = `
        <p class="status-banner error" role="alert">
          Unable to load the recipe catalog right now. Please refresh the page or check your connection.
        </p>
      `;
    }
  }
}

function setupFilterListeners() {
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      activeCategory = button.dataset.category || 'All';
      saveActiveFilter(activeCategory);
      syncFilterButtonsUI();
      renderFilteredRecipes();
    });
  });
}

function syncFilterButtonsUI() {
  filterButtons.forEach((button) => {
    const isSelected = button.dataset.category === activeCategory;
    button.classList.toggle('active', isSelected);
    button.setAttribute('aria-pressed', String(isSelected));
  });
}

function renderFilteredRecipes() {
  if (!gridEl) return;

  const filtered = activeCategory === 'All'
    ? allRecipes
    : allRecipes.filter((recipe) => recipe.category === activeCategory);

  if (countEl) {
    countEl.textContent = `Showing ${filtered.length} of ${allRecipes.length} recipes`;
  }

  gridEl.innerHTML = filtered
    .map(
      (recipe) => `
      <article class="recipe-card">
        <div>
          <div class="card-meta-top">
            <span class="category-badge">${recipe.category}</span>
            <span class="prep-time">${recipe.prepTime}</span>
          </div>
          <h2>${recipe.name}</h2>
          <p class="recipe-summary">${recipe.summary}</p>
          <div class="macro-pills">
            <span class="macro-pill protein">${recipe.protein}g Protein</span>
            <span class="macro-pill calories">${recipe.calories} kcal</span>
          </div>
        </div>
        <div class="card-actions">
          <button type="button" class="action-btn action-outline view-recipe-btn" data-id="${recipe.id}">
            View Recipe
          </button>
          <button type="button" class="action-btn action-primary add-plan-btn" data-id="${recipe.id}">
            + Add to Day
          </button>
        </div>
      </article>
    `
    )
    .join('');

  gridEl.querySelectorAll('.view-recipe-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const recipe = allRecipes.find((item) => item.id === btn.dataset.id);
      if (recipe) openRecipeModal(recipe);
    });
  });

  gridEl.querySelectorAll('.add-plan-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.id) {
        addRecipeToPlan(btn.dataset.id);
        renderDailyMacroPlan();
      }
    });
  });
}

function renderDailyMacroPlan() {
  if (!planListEl || !totalCaloriesEl || !totalProteinEl) return;

  const savedIds = getSavedPlanIds();
  const selectedRecipes = savedIds
    .map((id) => allRecipes.find((recipe) => recipe.id === id))
    .filter(Boolean);

  const totals = selectedRecipes.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: acc.protein + item.protein
    }),
    { calories: 0, protein: 0 }
  );

  totalCaloriesEl.textContent = `${totals.calories} kcal`;
  totalProteinEl.textContent = `${totals.protein}g`;

  if (selectedRecipes.length === 0) {
    planListEl.innerHTML = `
      <li class="plan-empty">
        No meals added yet. Click <strong>+ Add to Day</strong> on any recipe to build your daily macro plan.
      </li>
    `;
    return;
  }

  planListEl.innerHTML = selectedRecipes
    .map(
      (item, index) => `
      <li class="plan-item">
        <div class="plan-item-info">
          <strong>${item.name}</strong>
          <span>${item.protein}g protein &bull; ${item.calories} kcal</span>
        </div>
        <button type="button" class="remove-item-btn" data-index="${index}" aria-label="Remove ${item.name} from daily plan">
          Remove
        </button>
      </li>
    `
    )
    .join('');

  planListEl.querySelectorAll('.remove-item-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const index = Number(btn.dataset.index);
      removeRecipeFromPlanByIndex(index);
      renderDailyMacroPlan();
    });
  });
}

function setupBuilderListeners() {
  if (clearPlanBtn) {
    clearPlanBtn.addEventListener('click', () => {
      clearDailyPlan();
      renderDailyMacroPlan();
    });
  }
}

function openRecipeModal(recipe) {
  if (!modalEl || !modalBodyEl) return;

  const ingredientsMarkup = recipe.ingredients
    .map((ingredient) => `<li>${ingredient}</li>`)
    .join('');

  modalBodyEl.innerHTML = `
    <div class="modal-header">
      <div>
        <span class="category-badge">${recipe.category} &bull; ${recipe.prepTime}</span>
        <h2 id="modal-recipe-title">${recipe.name}</h2>
      </div>
      <button type="button" class="modal-close" id="close-modal-x" aria-label="Close recipe details">&times;</button>
    </div>

    <div class="macro-pills">
      <span class="macro-pill protein">${recipe.protein}g Protein</span>
      <span class="macro-pill calories">${recipe.calories} kcal</span>
    </div>

    <div class="modal-section">
      <h3>Ingredients</h3>
      <ul class="modal-ingredients">${ingredientsMarkup}</ul>
    </div>

    <div class="modal-section">
      <h3>Preparation Method</h3>
      <p class="modal-instructions">${recipe.instructions}</p>
    </div>

    <div class="modal-footer">
      <button type="button"class="action-btn action-outline" id="close-modal-btn">Close</button>
      <button type="button" class="action-btn action-accent" id="modal-add-plan-btn"+ Add to Daily Plan</button>
    </div>
  `;

  modalBodyEl.querySelector('#close-modal-x')?.addEventListener('click', () => modalEl.close());
  modalBodyEl.querySelector('#close-modal-btn')?.addEventListener('click', () => modalEl.close());
  modalBodyEl.querySelector('#modal-add-plan-btn')?.addEventListener('click', () => {
    addRecipeToPlan(recipe.id);
    renderDailyMacroPlan();
    modalEl.close();
  });

  modalEl.showModal();
}

function setupModalListeners() {
  if (!modalEl) return;

  modalEl.addEventListener('click', (event) => {
    if (event.target === modalEl) {
      modalEl.close();
    }
  });
}

document.addEventListener('DOMContentLoaded', initRecipesPage);
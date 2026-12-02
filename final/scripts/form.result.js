/**
 * Reads URLSearchParams submitted by custom-plan.html
 * and displays the formatted user request summary on thank-you.html.
 */
function renderFormSummary() {
  const container = document.querySelector('#submission-details');
  if (!container) return;

  const params = new URLSearchParams(window.location.search);

  if ([...params.keys()].length === 0) {
    container.innerHTML = `
      <p>No form data was detected in the URL. Please complete the custom meal guide request form first.</p>
    `;
    return;
  }

  const fullName = params.get('fullName')?.trim() || 'Not provided';
  const email = params.get('email')?.trim() || 'Not provided';
  const primaryGoal = params.get('primaryGoal') || 'Not specified';
  const dailyProtein = params.get('dailyProtein') ? `${params.get('dailyProtein')} g / day` : 'Not specified';
  const prepWindow = params.get('prepWindow') || 'Not specified';
  const dietaryStyle = params.get('dietaryStyle') || 'Standard Whole Food';
  const focusAreas = params.getAll('focusAreas');
  const notes = params.get('notes')?.trim() || 'None provided';

  const focusText = focusAreas.length > 0 ? focusAreas.join(', ') : 'General Satiety & Balance';

  container.innerHTML = `
    <dl class="summary-grid">
      <div class="summary-row">
        <dt>Full Name</dt>
        <dd>${escapeHTML(fullName)}</dd>
      </div>
      <div class="summary-row">
        <dt>Email Address</dt>
        <dd>${escapeHTML(email)}</dd>
      </div>
      <div class="summary-row">
        <dt>Primary Nutrition Goal</dt>
        <dd>${escapeHTML(primaryGoal)}</dd>
      </div>
      <div class="summary-row">
        <dt>Target Daily Protein</dt>
        <dd>${escapeHTML(dailyProtein)}</dd>
      </div>
      <div class="summary-row">
        <dt>Preferred Cooking Method</dt>
        <dd>${escapeHTML(prepWindow)}</dd>
      </div>
      <div class="summary-row">
        <dt>Dietary Preference</dt>
        <dd>${escapeHTML(dietaryStyle)}</dd>
      </div>
      <div class="summary-row full-width">
        <dt>Selected Priority Areas</dt>
        <dd>${escapeHTML(focusText)}</dd>
      </div>
      <div class="summary-row full-width">
        <dt>Additional Kitchen Notes</dt>
        <dd>${escapeHTML(notes)}</dd>
      </div>
    </dl>
  `;
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', renderFormSummary);
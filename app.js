// ---- Config ----
const MINUTES_PER_CUSTOMER = 2;

// ---- State ----
// Each customer: { id, name }
let queue = [];

// ---- DOM references ----
const joinForm = document.getElementById('join-form');
const nameInput = document.getElementById('customer-name');
const queueListEl = document.getElementById('queue-list');
const emptyMessageEl = document.getElementById('empty-message');
const serveNextBtn = document.getElementById('serve-next-btn');

// ---- Functions ----

/**
 * Adds a new customer to the end of the queue.
 * @param {string} name
 */
function addCustomer(name) {
  const trimmedName = name.trim();
  if (!trimmedName) return;

  queue.push({
    id: Date.now() + Math.random(), // simple unique id
    name: trimmedName,
  });

  renderQueue();
}

/**
 * Calculates estimated wait time (in minutes) for a given queue position.
 * Position is 1-based (1 = first in line / currently being served).
 * @param {number} position
 * @returns {number}
 */
function getEstimatedWaitTime(position) {
  // The person being served (position 1) waits 0 minutes.
  // Everyone else waits based on how many people are ahead of them.
  return (position - 1) * MINUTES_PER_CUSTOMER;
}

/**
 * Removes the customer currently being served (front of the queue).
 * Everyone else shifts up one position automatically since positions
 * are derived from array order, not stored.
 */
function serveNext() {
  if (queue.length === 0) return;
  queue.shift();
  renderQueue();
}

/**
 * Renders the full queue to the page.
 */
function renderQueue() {
  queueListEl.innerHTML = '';

  if (queue.length === 0) {
    emptyMessageEl.style.display = 'block';
    serveNextBtn.style.display = 'none';
    return;
  }
  emptyMessageEl.style.display = 'none';
  serveNextBtn.style.display = 'block';

  queue.forEach((customer, index) => {
    const position = index + 1;
    const waitTime = getEstimatedWaitTime(position);
    const isBeingServed = position === 1;

    const li = document.createElement('li');
    li.className = 'queue-item';

    li.innerHTML = `
      <div class="queue-position">${position}</div>
      <div class="queue-info">
        <p class="queue-name">${escapeHtml(customer.name)}</p>
        <p class="queue-wait">${
          isBeingServed ? 'Being served now' : `Est. wait: ${waitTime} min`
        }</p>
      </div>
      <span class="queue-status ${isBeingServed ? 'serving' : 'on-hold'}">
        ${isBeingServed ? 'Serving' : 'On hold'}
      </span>
    `;

    queueListEl.appendChild(li);
  });
}

/**
 * Escapes HTML special characters to prevent injection when rendering names.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ---- Event listeners ----
joinForm.addEventListener('submit', (e) => {
  e.preventDefault();
  addCustomer(nameInput.value);
  nameInput.value = '';
  nameInput.focus();
});

serveNextBtn.addEventListener('click', () => {
  serveNext();
});

// ---- Initial render ----
renderQueue();

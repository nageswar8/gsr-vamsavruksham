const STORAGE_KEY = "vamsavruksham-members";
const APP_KEY = "vamsavruksham-application";
const PAYMENT_KEY = "vamsavruksham-payment";
const ARCHIVE_KEY = "vamsavruksham-print-archive";

const oldApplicationForm = document.querySelector("#oldApplicationForm");
const lookupValue = document.querySelector("#lookupValue");
const lookupResults = document.querySelector("#lookupResults");

oldApplicationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = normalize(lookupValue.value);
  const matches = loadArchive().filter((record) => {
    return normalize(record.applicationNo).includes(query) || normalize(record.mobile).includes(query);
  });
  renderResults(matches);
});

lookupResults.addEventListener("click", (event) => {
  const button = event.target.closest("[data-edit]");
  if (!button) {
    return;
  }

  const record = loadArchive().find((item) => item.applicationNo === button.dataset.edit);
  if (record) {
    restoreApplication(record);
  }
});

function renderResults(records) {
  if (!records.length) {
    lookupResults.innerHTML = `<div class="empty-state">No application found. Application no/mobile correct ga enter cheyyandi.</div>`;
    return;
  }

  lookupResults.innerHTML = records.map((record) => `
    <article class="old-print-card">
      <div>
        <strong>${escapeHtml(record.applicationNo || "-")}</strong>
        <span>${escapeHtml(record.mobile || "-")}</span>
      </div>
      <p>${record.members?.length || 0} members | ${formatDate(record.printedAt)}</p>
      <button type="button" data-edit="${escapeHtml(record.applicationNo)}">EDIT THIS APPLICATION</button>
    </article>
  `).join("");
}

function restoreApplication(record) {
  localStorage.setItem(APP_KEY, JSON.stringify({
    applicationNo: record.applicationNo,
    mobile: record.mobile || "",
  }));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(record.members || []));
  localStorage.removeItem(PAYMENT_KEY);
  window.location.href = "index.html";
}

function loadArchive() {
  try {
    return JSON.parse(localStorage.getItem(ARCHIVE_KEY)) || [];
  } catch {
    return [];
  }
}

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function formatDate(value) {
  if (!value) {
    return "-";
  }
  return new Date(value).toLocaleString();
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[char]);
}

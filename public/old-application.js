const oldApplicationForm = document.querySelector("#oldApplicationForm");
const lookupValue = document.querySelector("#lookupValue");
const lookupResults = document.querySelector("#lookupResults");

oldApplicationForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = lookupValue.value.trim();
  if (!query) {
    return;
  }

  lookupResults.innerHTML = `<div class="empty-state">Searching...</div>`;

  try {
    const applications = await searchApplications(query);
    renderResults(applications);
  } catch (error) {
    lookupResults.innerHTML = `<div class="empty-state">${escapeHtml(error.message || "Search failed.")}</div>`;
  }
});

async function searchApplications(query) {
  if (/^\d{10}$/.test(query)) {
    const response = await fetch(`/api/applications/mobile/${encodeURIComponent(query)}`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Search failed");
    }
    return data.applications || [];
  }

  const response = await fetch(`/api/applications/${encodeURIComponent(query)}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Application not found");
  }
  return [data];
}

function renderResults(records) {
  if (!records.length) {
    lookupResults.innerHTML = `<div class="empty-state">No application found. Application no/mobile correct ga enter cheyyandi.</div>`;
    return;
  }

  lookupResults.innerHTML = records.map((record) => `
    <article class="lookup-result-card">
      <div>
        <strong>${escapeHtml(record.applicationNo)}</strong>
        <span>${escapeHtml(record.mobileNo || "-")}</span>
      </div>
      <p>${record.members?.length || 0} members | ${escapeHtml(record.status || "-")}</p>
      <button type="button" data-application-no="${escapeHtml(record.applicationNo)}">EDIT</button>
    </article>
  `).join("");

  lookupResults.querySelectorAll("[data-application-no]").forEach((button) => {
    button.addEventListener("click", () => {
      window.location.href = `index.html?applicationNo=${encodeURIComponent(button.dataset.applicationNo)}`;
    });
  });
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

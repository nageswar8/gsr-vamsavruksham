const searchForm = document.querySelector("#searchForm");
const mobileSearch = document.querySelector("#mobileSearch");
const searchResults = document.querySelector("#searchResults");

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const mobileNo = mobileSearch.value.trim();
  if (!/^\d{10}$/.test(mobileNo)) {
    searchResults.innerHTML = `<div class="empty-state">Please enter valid 10 digit mobile number.</div>`;
    return;
  }

  searchResults.innerHTML = `<div class="empty-state">Searching...</div>`;
  try {
    const response = await fetch(`/api/applications/mobile/${encodeURIComponent(mobileNo)}`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Search failed");
    }
    renderResults(data.applications || []);
  } catch (error) {
    searchResults.innerHTML = `<div class="empty-state">${escapeHtml(error.message || "Search failed.")}</div>`;
  }
});

function renderResults(records) {
  if (!records.length) {
    searchResults.innerHTML = `<div class="empty-state">No application found.</div>`;
    return;
  }

  searchResults.innerHTML = records.map((record) => {
    const payment = record.payment;
    const members = record.members || [];
    return `
      <article class="lookup-result-card">
        <div>
          <strong>${escapeHtml(record.applicationNo)}</strong>
          <span>${escapeHtml(record.mobileNo || "-")}</span>
        </div>
        <p>Application Status: ${escapeHtml(record.status || "-")}</p>
        <p>Payment Status: ${escapeHtml(payment?.payment_status || "NOT_CREATED")}</p>
        <p>${members.length} members</p>
        <div class="member-list">
          ${members.map((member) => `<div class="link-line">${escapeHtml(member.name)} - ${escapeHtml(member.relation)} - Gen ${escapeHtml(member.generation)}</div>`).join("")}
        </div>
        <div class="card-actions">
          <a class="old-print-link" href="index.html?applicationNo=${encodeURIComponent(record.applicationNo)}">EDIT</a>
          <a class="old-print-link" href="/view/${encodeURIComponent(record.applicationNo)}">VIEW TREE</a>
        </div>
      </article>
    `;
  }).join("");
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

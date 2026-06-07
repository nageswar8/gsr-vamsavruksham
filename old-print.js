const ARCHIVE_KEY = "vamsavruksham-print-archive";

const oldPrintForm = document.querySelector("#oldPrintForm");
const lookupValue = document.querySelector("#lookupValue");
const lookupResults = document.querySelector("#lookupResults");

oldPrintForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = normalize(lookupValue.value);
  const matches = loadArchive().filter((record) => {
    return normalize(record.applicationNo).includes(query) || normalize(record.mobile).includes(query);
  });
  renderResults(matches);
});

lookupResults.addEventListener("click", (event) => {
  const button = event.target.closest("[data-download]");
  if (!button) {
    return;
  }

  const record = loadArchive().find((item) => item.applicationNo === button.dataset.download);
  if (record) {
    downloadPrintFile(record);
  }
});

function renderResults(records) {
  if (!records.length) {
    lookupResults.innerHTML = `<div class="empty-state">No old print found. Application no/mobile correct ga enter cheyyandi.</div>`;
    return;
  }

  lookupResults.innerHTML = records.map((record) => `
    <article class="old-print-card">
      <div>
        <strong>${escapeHtml(record.applicationNo || "-")}</strong>
        <span>${escapeHtml(record.mobile || "-")}</span>
      </div>
      <p>${record.members?.length || 0} members | ${formatDate(record.printedAt)}</p>
      <button type="button" data-download="${escapeHtml(record.applicationNo)}">DOWNLOAD PRINT FILE</button>
    </article>
  `).join("");
}

function downloadPrintFile(record) {
  const html = buildPrintHtml(record);
  const blob = new Blob([html], { type: "text/html" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${record.applicationNo || "vamsavruksham"}-print.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}

function buildPrintHtml(record) {
  const members = record.members || [];
  const rows = members.map((member, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${escapeHtml(member.name)}</td>
      <td>${escapeHtml(member.age)}</td>
      <td>${escapeHtml(member.gender)}</td>
      <td>${escapeHtml(member.relation)}</td>
      <td>${escapeHtml(member.generation)}</td>
      <td>${escapeHtml(member.status)}</td>
    </tr>
  `).join("");

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(record.applicationNo || "Vamsavruksham Print")}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 24px; color: #111; }
    h1 { text-align: center; margin: 0 0 16px; }
    .meta { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-bottom: 18px; }
    .meta div { border: 1px solid #999; padding: 8px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #333; padding: 7px; text-align: left; }
    th { background: #f0f0f0; }
    .declaration { margin-top: 24px; line-height: 1.6; }
    @media print { button { display: none; } }
  </style>
</head>
<body>
  <button onclick="window.print()">Print</button>
  <h1>VAMSAVRUKSHAM RESULT</h1>
  <section class="meta">
    <div><strong>Application No:</strong> ${escapeHtml(record.applicationNo || "-")}</div>
    <div><strong>Printed At:</strong> ${formatDate(record.printedAt)}</div>
  </section>
  <table>
    <thead>
      <tr>
        <th>S.No</th><th>Name</th><th>Age</th><th>Gender</th><th>Relation</th><th>Generation</th><th>Status</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <p class="declaration">The above family tree details are submitted for this application record.</p>
</body>
</html>`;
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

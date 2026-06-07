const params = new URLSearchParams(window.location.search);
const applicationNo = params.get("applicationNo");

if (applicationNo) {
  window.location.replace(`/view/${encodeURIComponent(applicationNo)}${params.get("print") === "1" ? "?print=1" : ""}`);
} else {
  document.querySelector("#modelTree").innerHTML = `<div class="empty-state">Please open the result from search or payment page.</div>`;
  document.querySelector("#printResult").disabled = true;
}

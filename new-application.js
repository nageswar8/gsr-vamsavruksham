const STORAGE_KEY = "vamsavruksham-members";
const APP_KEY = "vamsavruksham-application";
const PAYMENT_KEY = "vamsavruksham-payment";

document.querySelector("#startNewApplication").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(APP_KEY);
  localStorage.removeItem(PAYMENT_KEY);
  window.location.href = "index.html";
});

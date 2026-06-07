const STORAGE_KEY = "vamsavruksham-members";
const APP_KEY = "vamsavruksham-application";
const PAYMENT_KEY = "vamsavruksham-payment";
const ARCHIVE_KEY = "vamsavruksham-print-archive";

const PAYMENT_CONFIG = {
  amount: 2500,
  currency: "INR",
  name: "Vamsavruksham",
  description: "Family tree result print fee",
};

const members = loadMembers();
const application = loadApplication();
const payNow = document.querySelector("#payNow");
const demoPay = document.querySelector("#demoPay");
const paymentStatus = document.querySelector("#paymentStatus");
const paymentApplicationNo = document.querySelector("#paymentApplicationNo");
const paymentMobile = document.querySelector("#paymentMobile");
const paymentMemberCount = document.querySelector("#paymentMemberCount");
const paymentAmount = document.querySelector("#paymentAmount");

paymentApplicationNo.textContent = application.applicationNo || "-";
paymentMobile.textContent = application.mobile || "-";
paymentMemberCount.textContent = String(members.length);
paymentAmount.textContent = formatAmount(PAYMENT_CONFIG.amount, PAYMENT_CONFIG.currency);

if (!members.length) {
  setStatus("Family details levu. Back Edit lo members add cheyyandi.", true);
  payNow.disabled = true;
  demoPay.disabled = true;
}

payNow.addEventListener("click", async () => {
  if (!members.length) {
    return;
  }

  if (!window.Razorpay) {
    setStatus("Razorpay checkout load avvaledu. Internet/server check cheyyandi.", true);
    return;
  }

  payNow.disabled = true;
  setStatus("Order creating...", false);

  let order;
  try {
    order = await createOrder();
  } catch (error) {
    payNow.disabled = false;
    setStatus(error.message || "Order create failed. Server/key check cheyyandi.", true);
    return;
  }

  const options = {
    key: order.key,
    amount: order.amount,
    currency: order.currency,
    name: PAYMENT_CONFIG.name,
    description: PAYMENT_CONFIG.description,
    order_id: order.orderId,
    prefill: {
      name: members[0]?.name || "",
      contact: application.mobile || "",
    },
    theme: {
      color: "#0f766e",
    },
    async handler(response) {
      setStatus("Payment verifying...", false);
      try {
        await verifyPayment(response);
        completePayment({
          mode: "razorpay",
          paymentId: response.razorpay_payment_id,
          orderId: response.razorpay_order_id,
          paidAt: new Date().toISOString(),
        });
      } catch (error) {
        payNow.disabled = false;
        setStatus(error.message || "Payment verification failed.", true);
      }
    },
  };

  const checkout = new Razorpay(options);
  checkout.on("payment.failed", () => {
    payNow.disabled = false;
    setStatus("Payment failed. Please try again.", true);
  });
  checkout.open();
});

demoPay.addEventListener("click", () => {
  if (!members.length) {
    return;
  }

  completePayment({
    mode: "demo",
    paymentId: `demo_${Date.now()}`,
    paidAt: new Date().toISOString(),
  });
});

function completePayment(details) {
  const payment = {
    status: "paid",
    ...details,
  };
  localStorage.setItem(PAYMENT_KEY, JSON.stringify(payment));
  saveArchive(payment);
  setStatus("Payment complete. Result print page opening...", false);
  window.location.href = "result.html?print=1";
}

function loadMembers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function loadApplication() {
  try {
    return JSON.parse(localStorage.getItem(APP_KEY)) || {};
  } catch {
    return {};
  }
}

function saveArchive(payment) {
  const archive = loadArchive();
  const record = {
    applicationNo: application.applicationNo,
    mobile: application.mobile,
    members,
    payment,
    printedAt: new Date().toISOString(),
  };
  const nextArchive = archive.filter((item) => item.applicationNo !== record.applicationNo);
  nextArchive.unshift(record);
  localStorage.setItem(ARCHIVE_KEY, JSON.stringify(nextArchive.slice(0, 50)));
}

function loadArchive() {
  try {
    return JSON.parse(localStorage.getItem(ARCHIVE_KEY)) || [];
  } catch {
    return [];
  }
}

function formatAmount(amount, currency) {
  return `${currency === "INR" ? "Rs." : currency} ${(amount / 100).toFixed(0)}`;
}

async function createOrder() {
  const response = await fetch("/api/create-order", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: PAYMENT_CONFIG.amount,
      applicationNo: application.applicationNo,
      mobile: application.mobile,
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Order create failed");
  }
  return data;
}

async function verifyPayment(response) {
  const verifyResponse = await fetch("/api/verify-payment", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      orderId: response.razorpay_order_id,
      paymentId: response.razorpay_payment_id,
      signature: response.razorpay_signature,
    }),
  });
  const data = await verifyResponse.json();
  if (!verifyResponse.ok || !data.verified) {
    throw new Error(data.error || "Payment verification failed");
  }
}

function setStatus(message, isError) {
  paymentStatus.textContent = message;
  paymentStatus.classList.toggle("payment-error", isError);
}

const PAYMENT_CONFIG = {
  name: "Vamsavruksham",
  description: "Family tree result print fee",
};

const payNow = document.querySelector("#payNow");
const demoPay = document.querySelector("#demoPay");
const paymentStatus = document.querySelector("#paymentStatus");
const paymentApplicationNo = document.querySelector("#paymentApplicationNo");
const paymentMobile = document.querySelector("#paymentMobile");
const paymentMemberCount = document.querySelector("#paymentMemberCount");
const paymentAmount = document.querySelector("#paymentAmount");

let application = null;

init();

payNow.addEventListener("click", async () => {
  if (!application?.members?.length) {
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

  paymentAmount.textContent = formatAmount(order.amount, order.currency);

  const options = {
    key: order.key,
    amount: order.amount,
    currency: order.currency,
    name: PAYMENT_CONFIG.name,
    description: PAYMENT_CONFIG.description,
    order_id: order.orderId,
    callback_url: `${window.location.origin}/api/payments/callback`,
    redirect: true,
    prefill: {
      name: application.members[0]?.name || "",
      contact: application.mobileNo || "",
    },
    notes: {
      applicationNo: application.applicationNo,
    },
    config: {
      display: {
        blocks: {
          upi_only: {
            name: "Pay via UPI",
            instruments: [
              {
                method: "upi",
              },
            ],
          },
        },
        sequence: ["block.upi_only"],
        preferences: {
          show_default_blocks: false,
        },
      },
    },
    retry: {
      enabled: true,
      max_count: 2,
    },
    modal: {
      ondismiss() {
        payNow.disabled = false;
        setStatus("Payment window closed. You can try again.", true);
      },
    },
    theme: {
      color: "#0f766e",
    },
    async handler(response) {
      setStatus("Payment verifying...", false);
      try {
        await verifyPayment(response);
        setStatus("Payment complete. Result print page opening...", false);
        window.location.href = `/view/${encodeURIComponent(application.applicationNo)}?print=1`;
      } catch (error) {
        payNow.disabled = false;
        setStatus(error.message || "Payment verification failed.", true);
      }
    },
  };

  const checkout = new Razorpay(options);
  checkout.on("payment.failed", (response) => {
    payNow.disabled = false;
    const reason = response?.error?.description || "Payment failed. Please try again.";
    setStatus(reason, true);
  });
  checkout.open();
});

demoPay.addEventListener("click", () => {
  setStatus("Demo payment is disabled. Use Razorpay checkout.", true);
});

async function init() {
  demoPay.disabled = true;
  const params = new URLSearchParams(window.location.search);
  const applicationNo = params.get("applicationNo");
  if (!applicationNo) {
    setStatus("Application number missing. Please save application again.", true);
    payNow.disabled = true;
    return;
  }

  const error = params.get("error");
  if (error) {
    setStatus(error, true);
  }

  try {
    const response = await fetch(`/api/applications/${encodeURIComponent(applicationNo)}`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Application not found");
    }
    application = data;
    renderSummary();
  } catch (error) {
    setStatus(error.message || "Application load failed.", true);
    payNow.disabled = true;
  }
}

function renderSummary() {
  paymentApplicationNo.textContent = application.applicationNo || "-";
  paymentMobile.textContent = application.mobileNo || "-";
  paymentMemberCount.textContent = String(application.members?.length || 0);
  paymentAmount.textContent = "Rs. 99";

  if (!application.members?.length) {
    setStatus("Family details levu. Back Edit lo members add cheyyandi.", true);
    payNow.disabled = true;
    return;
  }

  if (application.status === "PAID") {
    setStatus("Payment already completed. Opening result...", false);
    payNow.disabled = true;
    window.location.href = `/view/${encodeURIComponent(application.applicationNo)}`;
  }
}

function formatAmount(amount, currency) {
  return `${currency === "INR" ? "Rs." : currency} ${(amount / 100).toFixed(0)}`;
}

async function createOrder() {
  const response = await fetch("/api/payments/create-order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ applicationId: application.applicationId }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Order create failed");
  }
  return data;
}

async function verifyPayment(response) {
  const verifyResponse = await fetch("/api/payments/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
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

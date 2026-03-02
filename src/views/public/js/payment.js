/* ============================================================
   PAYMENT.JS - Kobciye Foundation
============================================================ */

/* ============================================================
   1. AMOUNT BUTTONS
============================================================ */
const amountButtons = document.querySelectorAll(".amount-btn");
const amountInput = document.getElementById("amount");

amountButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    amountButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    amountInput.value = btn.dataset.amount;
  });
});

/* ============================================================
   2. PAY BUTTON
============================================================ */
document.getElementById("payBtn").addEventListener("click", async () => {
  const project = document.getElementById("project-category").value;
  const amount = document.getElementById("amount").value;
  const paymentMethod = document.querySelector(
    'input[name="paymentMethod"]:checked'
  ).value;

  const payBtn = document.getElementById("payBtn");

  // Validation
  if (!project || !amount) {
    alert("Please fill all required fields");
    return;
  }

  if (amount < 10) {
    alert("Minimum amount is KES 10");
    return;
  }

  // Check token
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Please login first");
    window.location.href = "/login";
    return;
  }

  // Show loading state
  payBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>  Processing...';
  payBtn.disabled = true;

  try {
    const response = await fetch("/api/donations/initialize-payment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        project,
        amount,
        paymentMethod,
      }),
    });

    const data = await response.json();

    if (response.ok && data.status === "success") {
      // Redirect to Paystack payment page
      window.location.href = data.data.authorizationUrl;
    } else {
      alert(data.message || "Payment initialization failed");
      payBtn.innerHTML = '<i class="fa-solid fa-lock"></i>  Pay Securely';
      payBtn.disabled = false;
    }
  } catch (error) {
    console.error("Payment error:", error);
    alert("An error occurred. Please try again.");
    payBtn.innerHTML = '<i class="fa-solid fa-lock"></i>  Pay Securely';
    payBtn.disabled = false;
  }
});
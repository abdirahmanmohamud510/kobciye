const form = document.getElementById("paymentForm");
const amountButtons = document.querySelectorAll(".amount-btn");
const amountInput = document.getElementById("amount");
const mpesaSection = document.querySelector(".mpesa-payment");
const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');

/* Amount buttons */
amountButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        amountInput.value = btn.textContent;

        amountButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
    });
});

/* Toggle Mpesa input */
paymentRadios.forEach(radio => {
    radio.addEventListener("change", () => {
        mpesaSection.style.display =
            radio.value === "mpesa" && radio.checked ? "block" : "none";
    });
});

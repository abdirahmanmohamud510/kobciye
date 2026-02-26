// Contact Form Submission
const contactForm = document.getElementById("contactForm");
const messageModal = document.getElementById("messageModal");
const successMessage = document.getElementById("successMessage");
const errorMessage = document.getElementById("errorMessage");

contactForm?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    subject: document.getElementById("subject").value,
    message: document.getElementById("message").value,
  };

  const submitBtn = contactForm.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.textContent = "Sending...";
  submitBtn.disabled = true;

  try {
    const response = await fetch("/api/contact/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    const data = await response.json();

    if (response.ok) {
      messageModal.style.display = "flex";
      errorMessage.style.display = "none";
      successMessage.style.display = "flex";
      contactForm.reset();
    } else {
      messageModal.style.display = "flex";
      successMessage.style.display = "none";
      errorMessage.style.display = "flex";
    }
  } catch (error) {
    console.error("Contact form error:", error);
    messageModal.style.display = "flex";
    errorMessage.style.display = "flex";
  } finally {
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
});

// Newsletter Subscription
const newsletterForm = document.getElementById("newsletterForm");
const newsletterModal = document.getElementById("newsletterModal");
const newsletterSuccess = document.getElementById("newsletterSuccess");
const newsletterError = document.getElementById("newsletterError");

newsletterForm?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("newsletter-email").value;

  const submitBtn = newsletterForm.querySelector('button[type="submit"]');
  const originalHTML = submitBtn.innerHTML;
  submitBtn.innerHTML =
    '<i class="fa-solid fa-spinner fa-spin"></i> <span>Subscribing...</span>';
  submitBtn.disabled = true;

  try {
    const response = await fetch("/api/contact/newsletter/subscribe", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (response.ok) {
      newsletterModal.style.display = "flex";
      newsletterSuccess.style.display = "flex";
      newsletterForm.reset();
    } else {
      alert(data.message || "Subscription failed");
    }
  } catch (error) {
    console.error("Newsletter subscription error:", error);
    newsletterModal.style.display = "flex";
    newsletterError.style.display = "flex";
  } finally {
    submitBtn.innerHTML = originalHTML;
    submitBtn.disabled = false;
  }
});

// Close modals
document.querySelectorAll(".ok-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    messageModal.style.display = "none";
    newsletterModal.style.display = "none";
    successMessage.style.display = "none";
    errorMessage.style.display = "none";
    newsletterSuccess.style.display = "none";
    newsletterError.style.display = "none";
  });
});

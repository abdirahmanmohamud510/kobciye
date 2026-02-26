// Footer Newsletter Subscription
const footerNewsletterForm = document.getElementById('footerNewsletterForm');
const footerNewsletterModal = document.getElementById('footerNewsletterModal');
const footerNewsletterSuccess = document.getElementById('footerNewsletterSuccess');
const footerNewsletterError = document.getElementById('footerNewsletterError');

footerNewsletterForm?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('footer-newsletter-email').value;

  const submitBtn = footerNewsletterForm.querySelector('button[type="submit"]');
  const originalHTML = submitBtn.innerHTML;
  submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
  submitBtn.disabled = true;

  try {
    const response = await fetch('/api/contact/newsletter/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (response.ok) {
      footerNewsletterModal.style.display = 'flex';
      footerNewsletterError.style.display = 'none'
      footerNewsletterSuccess.style.display = 'flex';
      footerNewsletterForm.reset();
    } else {
      // Show specific error message
      if (data.message && data.message.includes('already subscribed')) {
        alert('This email is already subscribed to our newsletter!');
      } else {
        footerNewsletterModal.style.display = 'flex';
      footerNewsletterSuccess.style.display = 'none';
        footerNewsletterError.style.display = 'flex';
      }
    }
  } catch (error) {
    console.error('Newsletter subscription error:', error);
    footerNewsletterModal.style.display = 'flex';
    footerNewsletterError.style.display = 'flex';
  } finally {
    submitBtn.innerHTML = originalHTML;
    submitBtn.disabled = false;
  }
});

// Close footer newsletter modal
footerNewsletterModal?.addEventListener('click', (e) => {
  if (e.target === footerNewsletterModal) {
    footerNewsletterModal.style.display = 'none';
    footerNewsletterSuccess.style.display = 'none';
    footerNewsletterError.style.display = 'none';
  }
});

document.querySelectorAll('#footerNewsletterModal .ok-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    footerNewsletterModal.style.display = 'none';
    footerNewsletterSuccess.style.display = 'none';
    footerNewsletterError.style.display = 'none';
  });
});
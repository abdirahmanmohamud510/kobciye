  const amountButtons = document.querySelectorAll(".amount-btn");
  const amountInput = document.getElementById("amount");

  amountButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      // Remove active from all buttons
     amountButtons.forEach(b => b.classList.remove("active"))

      // Activate clicked button
      btn.classList.add("active");

      // Set amount input value
      amountInput.value = btn.textContent;
    });
  });


  document.getElementById('payBtn').addEventListener('click', async () => {
    const project = document.getElementById('project-category').value;
    const amount = document.getElementById('amount').value;
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
  
    // Validation
    if (!project || !amount) {
      alert('Please fill all required fields');
      return;
    }
  
    if (amount < 100) {
      alert('Minimum amount is KES 100');
      return;
    }
  
    try {
      // Get token from localStorage
      const token = localStorage.getItem('token');
      
      if (!token) {
        alert('Please login first');
        window.location.href = '/login';
        return;
      }
  
      // Show loading state
      const payBtn = document.getElementById('payBtn');
      payBtn.textContent = 'Processing...';
      payBtn.disabled = true;
  
      // Send request to backend
      const response = await fetch('/api/donations/initialize-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          project: project,
          amount: amount,
          paymentMethod: paymentMethod,
        }),
      });
  
      const data = await response.json();
  
      if (response.ok && data.status === 'success') {
        // Redirect to Paystack payment page
        window.location.href = data.authorizationUrl;
      } else {
        alert(data.message || 'Payment initialization failed');
        payBtn.textContent = 'Pay Now';
        payBtn.disabled = false;
      }
    } catch (error) {
      console.error('Payment error:', error);
      alert('An error occurred. Please try again.');
      payBtn.textContent = 'Pay Now';
      payBtn.disabled = false;
    }
  });
const header = document.querySelector("header");
const scrollY = 80;
window.addEventListener("scroll", () => {
  if (window.scrollY > scrollY) {
    header.classList.add("active");
  } else {
    header.classList.remove("active");
  }
});

// ================
// NAVIGATION BUTTON
// ==============//

const nav = document.querySelector("nav");
const navigationBtn = document
  .querySelector(".navigation-btn")
  .addEventListener("click", (e) => {
    e.stopPropagation();
    nav.classList.toggle("active");
  });

const profileModal = document.querySelector(".profile-modal");
const profileBtn = document.getElementById("profileBtn");

profileBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  profileModal.classList.add("active");
  profileBtn.classList.toggle("active");
});

document.querySelector(".close-modal")?.addEventListener("click", () => {
  profileModal.classList.remove("active");
});

// profile tabs
const tabBtns = document.querySelectorAll(".tab-btn");
const modalSections = document.querySelectorAll(".modal-section");

tabBtns.forEach((btn) => {
  btn.addEventListener("click", function () {
    const tabName = btn.getAttribute("data-tab");
    switchTab(tabName);
  });
});

function switchTab(tabName) {
  tabBtns.forEach((btn) => btn.classList.remove("active"));
  modalSections.forEach((section) => section.classList.remove("active"));
  const selectedBtn = document.querySelector(`[data-tab="${tabName}"]`);
  const selectedModal = document.getElementById(tabName);

  selectedBtn?.classList.add("active");
  selectedModal?.classList.add("active");

  // Load donations when donations tab is opened
  if (tabName === "donations") {
    loadUserDonations();
  }
}
switchTab("overview");

// Load user profile
async function loadUserProfile() {
  try {
    const token = localStorage.getItem("token");

    // Check if token exists
    if (!token) {
      window.location.href = "/login";
      return;
    }

    // Fetch user data
    const res = await fetch("/api/users/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (res.ok) {
      // Success - update UI
      const user = data.data;

      console.log("User loaded:", user);

      // Update UI elements
      const userNameElements = document.querySelectorAll("#userName");
      userNameElements.forEach((element) => {
        element.textContent = user.name;
      });

      const userEmailEl = document.getElementById("userEmail");
      if (userEmailEl) {
        userEmailEl.textContent = user.email;
      }

      const roleEl = document.getElementById("role");
      if (roleEl) {
        roleEl.textContent = user.role || "User";
      }

      const memberShip = document.getElementById("memberSince");
      if (memberShip) {
        const memberSince = new Date(user.createdAt).toLocaleDateString(
          "en-US",
          {
            month: "short",
            year: "numeric",
          }
        );
        memberShip.textContent = memberSince;
      }

      const editName = document.getElementById("editName");
      if (editName) {
        editName.value = user.name;
      }

      const editEmail = document.getElementById("editEmail");
      if (editEmail) {
        editEmail.value = user.email;
      }

      // Load donation stats
      loadDonationStats();
    } else {
      // Error response from server
      console.error("Failed to load user:", data.message);

      // If unauthorized, redirect to login
      if (res.status === 401) {
        localStorage.removeItem("token");
        window.location.href = "/login";
      }
    }
  } catch (error) {
    console.error("Error loading profile:", error);

    // If network error or invalid token, redirect to login
    localStorage.removeItem("token");
    window.location.href = "/login";
  }
}

// Load donation statistics
async function loadDonationStats() {
  try {
    const token = localStorage.getItem("token");

    const response = await fetch("/api/donations/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      const donations = data.data;

      // Calculate stats
      const totalDonations = donations.length;
      const totalAmount = donations
        .filter((d) => d.status === "success")
        .reduce((sum, d) => sum + d.amount, 0);

      // Update stats in UI
      const totalDonationsEl = document.querySelector("#overview #totalDonations");
      const totalAmountEl = document.querySelector("#overview .stat-info h4:nth-child(1)");
      
      if (totalDonationsEl) {
        totalDonationsEl.textContent = totalDonations;
      }
      
      // Find the second stat card for total amount
      const statCards = document.querySelectorAll("#overview .stat-card");
      if (statCards[1]) {
        const amountH4 = statCards[1].querySelector("h4");
        if (amountH4) {
          amountH4.textContent = `KES ${totalAmount.toLocaleString()}`;
        }
      }
    }
  } catch (error) {
    console.error("Error loading donation stats:", error);
  }
}

// ✅ NEW: Load user donations
async function loadUserDonations(filter = "all") {
  try {
    const token = localStorage.getItem("token");
    const donationsList = document.querySelector(".donations-list");

    if (!donationsList) return;

    // Show loading
    donationsList.innerHTML = `
      <div class="loading-state">
        <i class="fa-solid fa-spinner fa-spin"></i>
        <p>Loading donations...</p>
      </div>
    `;

    const response = await fetch("/api/donations/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      let donations = data.data;

      // Filter donations
      if (filter !== "all") {
        donations = donations.filter((d) => d.status === filter);
      }

      // Sort by date (newest first)
      donations.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      if (donations.length === 0) {
        donationsList.innerHTML = `
          <div class="empty-state">
            <i class="fa-solid fa-inbox"></i>
            <p>No donations found</p>
          </div>
        `;
        return;
      }

      // Display donations dynamically
      donationsList.innerHTML = donations
        .map(
          (donation) => `
        <div class="donation-card">
          <div class="donation-card-header">
            <div>
              <h4>${donation.project?.title || "Unknown Project"}</h4>
              <span class="status-badge ${donation.status}">${donation.status}</span>
            </div>
            <h3 class="donation-amount">KES ${donation.amount.toLocaleString()}</h3>
          </div>
          <div class="donation-details">
            <span>
              <i class="fa-solid fa-calendar"></i>
              ${new Date(donation.createdAt).toLocaleDateString()}
            </span>
            <span>
              <i class="fa-solid fa-credit-card"></i>
              ${donation.paymentMethod}
            </span>
            ${
              donation.reference
                ? `
              <span>
                <i class="fa-solid fa-hashtag"></i>
                ${donation.reference}
              </span>
            `
                : ""
            }
          </div>
        </div>
      `
        )
        .join("");
    } else {
      donationsList.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-exclamation-circle"></i>
          <p>Failed to load donations</p>
        </div>
      `;
    }
  } catch (error) {
    console.error("Error loading donations:", error);
    const donationsList = document.querySelector(".donations-list");
    if (donationsList) {
      donationsList.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-exclamation-circle"></i>
          <p>Error loading donations</p>
        </div>
      `;
    }
  }
}

// ✅ NEW: Filter donations
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    // Remove active from all
    document
      .querySelectorAll(".filter-btn")
      .forEach((b) => b.classList.remove("active"));

    // Add active to clicked
    btn.classList.add("active");

    // Load filtered donations
    const filter = btn.getAttribute("data-filter");
    loadUserDonations(filter);
  });
});

// Check if user is logged in
const token = localStorage.getItem("token");
const loginBtn = document.getElementById("loginBtn");
const userProfile = document.querySelector(".user-profile");
const logoutBtn = document.getElementById("logoutBtn");

if (token) {
  // User is logged in
  if (loginBtn) loginBtn.style.display = "none";
  if (userProfile) userProfile.style.display = "block";

  // Load user profile
  loadUserProfile();
} else {
  // User is not logged in
  if (loginBtn) loginBtn.style.display = "block";
  if (userProfile) userProfile.style.display = "none";
}

logoutBtn?.addEventListener("click", (e) => {
  e.preventDefault();
  localStorage.removeItem("token");
  window.location.href = "/login";
});
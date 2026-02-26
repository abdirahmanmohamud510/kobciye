// checkup the login status
const token = localStorage.getItem("token");

if (!token) {
  window.location.href = "/login";
  throw new Error("Unauthorized - redirecting to login");
}

const navLinks = document.querySelectorAll(".nav-links a");
const sections = document.querySelectorAll(".content-section");

navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    navLinks.forEach((l) => l.classList.remove("active"));
    sections.forEach((section) => section.classList.remove("active"));
    link.classList.add("active");

    const targetId = link.getAttribute("href").substring(1);
    const targetSection = document.getElementById(targetId);

    if (targetSection) {
      targetSection.classList.add("active");
    }
  });
});

document.getElementById("dashboard").classList.add("active");

// ================
// NAVIGATION BUTTON
// ==============//
const nav = document.querySelector("nav");
document.querySelector(".navigation-btn").addEventListener("click", (e) => {
  e.stopPropagation();
  nav.classList.toggle("active");
});

// ================
// PROJECTS
// ==============//
const addProjectBtn = document.getElementById("addProject");
const createProjectSection = document.querySelector(".create-project");

addProjectBtn.addEventListener("click", (e) => {
  e.preventDefault();
  createProjectSection.classList.add("active");
});

createProjectSection.addEventListener("click", (e) => {
  if (e.target === createProjectSection) {
    createProjectSection.classList.remove("active");
  }
});

// ================
// NEWS
// ==============//
const addNewsBtn = document.getElementById("addNews");
const createNewsSection = document.querySelector(".create-news");

addNewsBtn.addEventListener("click", (e) => {
  e.preventDefault();
  createNewsSection.classList.add("active");
});

createNewsSection.addEventListener("click", (e) => {
  if (e.target === createNewsSection) {
    createNewsSection.classList.remove("active");
  }
});

// ================
// NEWS FORM SUBMISSION
// ==============//
const createNewsForm = document.getElementById("createNewsForm");
const createForm = document.querySelectorAll(".form");
const newsSuccessMessage = document.getElementById("newsSuccessMessage");
const newsErrorMessage = document.getElementById("newsErrorMessage");

createNewsForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  createForm.forEach((form) => {
    form.style.display = "none";
  });

  const formData = new FormData(createNewsForm);

  try {
    const res = await fetch("/api/news", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    if (res.ok) {
      newsSuccessMessage.style.display = "flex";
      createNewsForm.reset();
    } else {
      newsErrorMessage.style.display = "flex";
    }
  } catch (err) {
    console.error("ERROR:", err);
    newsErrorMessage.style.display = "flex";
  }
});

// ================
// PROJECTS FORM
// ==============//
const createProjectsForm = document.getElementById("createProjectForm");
const projectSuccessMessage = document.getElementById("projectSuccessMessage");
const projectsErrorMessage = document.getElementById("projectErrorMessage");

createProjectsForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  createForm.forEach((form) => {
    form.style.display = "none";
  });

  const formData = new FormData(createProjectsForm);

  try {
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (res.ok) {
      projectSuccessMessage.style.display = "flex";
      createProjectsForm.reset();
    } else {
      projectsErrorMessage.style.display = "flex";
    }
  } catch (err) {
    console.error(err);
    projectsErrorMessage.style.display = "flex";
  }
});

// ================
// DELETE NEWS
// ==============//
//  Removed forEach from addEventListener result
document.querySelectorAll(".delete-btn").forEach((btn) => {
  btn.addEventListener("click", async (e) => {
    e.preventDefault();
    const newsId = btn.getAttribute("data-id");

    if (!confirm("Are you sure you want to delete this news card?")) {
      return;
    }

    try {
      const response = await fetch(`/api/news/${newsId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok || response.status === 204) {
        const row = btn.closest("tr");
        row.remove();
        alert("News card deleted successfully");
      } else {
        const data = await response.json();
        alert(data.message || "Failed to delete news");
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("An error occurred while deleting news");
    }
  });
});

// ================
// OK BUTTONS
// ==============//
document.querySelectorAll(".ok-btn, .ok-error-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    newsSuccessMessage.style.display = "none";
    projectSuccessMessage.style.display = "none";
    newsErrorMessage.style.display = "none";
    projectsErrorMessage.style.display = "none";
    createNewsSection.style.display = "none";
    createProjectSection.style.display = "none";
    memberSuccessMessage.style.display = "none";
    memberErrorMessage.style.display = "none";
    addMemberSection.style.display = "none";

    // Reload page to show new data
    window.location.reload();
  });
});

// ================
// ADD MEMBER
// ==============//
const addMemberBtn = document.getElementById("addMember");
const addMemberSection = document.querySelector(".add-member");
const memberSuccessMessage = document.getElementById("memberSuccessMessage");
const memberErrorMessage = document.getElementById("memberErrorMessage");

addMemberBtn?.addEventListener("click", (e) => {
  e.preventDefault();
  addMemberSection.classList.add("active");
});

addMemberSection?.addEventListener("click", (e) => {
  if (e.target === addMemberSection) {
    addMemberSection.classList.remove("active");
  }
});

// ================
// ADD MEMBER FORM
// ==============//
const addMemberForm = document.getElementById("addMemberForm");

addMemberForm?.addEventListener("submit", async (e) => {
  e.preventDefault();

  console.log("📝 Member form submitted");

  // Hide form
  const form = addMemberSection.querySelector(".form");
  if (form) form.style.display = "none";

  const formData = new FormData(addMemberForm);

  // Debug: Check form data
  console.log("Form data:");
  for (let [key, value] of formData.entries()) {
    console.log(key, value);
  }

  try {
    const res = await fetch("/api/members/add", {
      method: "POST",
      body: formData,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    console.log("Response:", data);

    if (res.ok) {
      memberErrorMessage.style.display = "none";
      memberSuccessMessage.style.display = "flex";
      addMemberForm.reset();
    } else {
      memberSuccessMessage.style.display = "none";
      memberErrorMessage.style.display = "flex";
      console.error("Error:", data.message);
    }
  } catch (error) {
    console.error("Member add error:", error);
    memberSuccessMessage.style.display = "none";
    memberErrorMessage.style.display = "flex";
  }
});

// ================
// DELET MEMBER
// ==============//
document.querySelectorAll(".delete-member-btn").forEach((btn) => {
  btn.addEventListener("click", async (e) => {
    e.preventDefault();

    const memberId = btn.getAttribute("data-id");
    if (!confirm("Are you sure you want to delete this member")) {
      return;
    }

    try {
      const response = await fetch(`/api/members/${memberId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok || response.status === 204) {
        // Success - remove row from table
        const row = btn.closest("tr");
        row.remove();
        alert("Member deleted successfully!");
      } else {
        // Error - show error message
        const data = await response.json();
        alert(data.message || "Failed to delete member");
      }
    } catch (error) {
      console.error("Delete member error:", error);
      alert("An error occurred while deleting member");
    }
  });
});

// Display total donated amount
async function getTotalAmount() {
  try {
    const totalDonations = document.getElementById("totalDonatedAmount");
    const token = localStorage.getItem("token");

    const response = await fetch("/api/donations/totalAmount", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      const totalAmount = data.data.totalAmount || 0;
      totalDonations.textContent = `KES ${totalAmount.toLocaleString()}`;
    } else {
      totalDonations.textContent = "KES 0";
    }
  } catch (error) {
    console.error("Error fetching total amount:", error);
    totalDonations.textContent = "Error";
  }
}

getTotalAmount();

// Display total users
async function getTotalUsers() {
  try {
    const token = localStorage.getItem("token");
    const totalUsers = document.getElementById("totalUsers");

    const response = await fetch("/api/users/totalUsers", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (response.ok) {
      console.log(data.status);
      totalUsers.textContent = data.data.totalUsers;
    } else {
      console.error("Server error:", data.message);
    }
  } catch (error) {
    console.error("Error fetching total users", error);
  }
}

getTotalUsers();

// Display all members
async function getAllMembers() {
  try {
    const token = localStorage.getItem("token");
    const totalMembers = document.getElementById("totalMembers");

    const response = await fetch("/api/members/totalMembers", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (response.ok) {
      console.log(data.status);
      totalMembers.textContent = data.data.totalMembers;
    } else {
      console.error("Server error:", data.message);
    }
  } catch (error) {
    console.error("Error fetching total members", error);
  }
}

getAllMembers();

// Count projects
async function countProjects() {
  try {
    const token = localStorage.getItem("token");
    const activeProjects = document.getElementById("activeProjects");
    const completedProjects = document.getElementById("completedProjects");

    const response = await fetch("/api/projects/countProjects", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();
    if (response.ok) {
      activeProjects.textContent = data.data.countActive;
      completedProjects.textContent = data.data.countCompleted;
    }
  } catch (error) {
    console.error("Error for counting projects");
  }
}

countProjects();

// ====================
// DONOR FORM SUBMITION
// ====================
const addDonorBtn = document.getElementById("addDonor");
const addDonorForm = document.getElementById("addDonorForm");
const addDonorSection = document.querySelector(".add-donor");
const donorErrorMessage = document.getElementById("donorErrorMessage");
const donorSuccessMessage = document.getElementById("donorSuccessMessage");
addDonorBtn.addEventListener("click", (e) => {
  e.preventDefault();
  addDonorSection.classList.add("active");
});

addDonorSection.addEventListener("click", (e) => {
  if (e.target === addDonorSection) {
    addDonorSection.classList.remove("active");
  }
});

addDonorForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const token = localStorage.getItem("token");
    const formData = new FormData(addDonorForm);

    const donationData = {
      donor: formData.get("donor"),
      amount: formData.get("amount"),
      paymentMethod: formData.get("paymentMethod"),
      project: formData.get("project"),
    };
    const response = await fetch("/api/donations/monthlyDonation", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(donationData),
    });

    if (response.ok) {
      donorErrorMessage.classList.remove("active");
      donorSuccessMessage.classList.add("active");
      addDonorForm.reset();
    } else {
      donorSuccessMessage.classList.remove("active");
      donorErrorMessage.classList.add("active");
    }
  } catch (error) {
    console.error(error);
    donorSuccessMessage.classList.remove("active");
    donorErrorMessage.classList.add("active");
  }
});

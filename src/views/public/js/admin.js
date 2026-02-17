// checkup the login status
const token = localStorage.getItem("token");

if (!token) {
  window.location.href = "/login";
  // Stop all further code execution
  throw new Error("Unauthorized - redirecting to login");
}

const navLinks = document.querySelectorAll(".nav-links a");
const sections = document.querySelectorAll(".content-section");

navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();

    // Remove active from all links
    navLinks.forEach((l) => l.classList.remove("active"));

    // Hide all sections
    sections.forEach((section) => section.classList.remove("active"));

    // Activate clicked link
    link.classList.add("active");

    // Get target section
    const targetId = link.getAttribute("href").substring(1);
    const targetSection = document.getElementById(targetId);

    if (targetSection) {
      targetSection.classList.add("active");
    }
  });
});

// Default section
document.getElementById("dashboard").classList.add("active");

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

  // Hide the form immediately
  createForm.forEach((form) => {
    form.style.display = "none";
  });

  const formData = new FormData(createNewsForm);
  const token = localStorage.getItem("token");

  try {
    const res = await fetch("/api/news", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    if (res.ok) {
      // Show success message
      newsSuccessMessage.style.display = "flex";
      createNewsForm.reset();
    } else {
      // Show error message
      newsErrorMessage.style.display = "flex";
    }
  } catch (err) {
    console.error("ERROR:", err);
    newsErrorMessage.style.display = "flex";
  }
});

// create projects form
const createProjectsForm = document.getElementById("createProjectForm");
const projectSuccessMessage = document.getElementById("projectSuccessMessage");
const projectsErrorMessage = document.getElementById("projectErrorMessage");

createProjectsForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  // Hide the form immediately
  createForm.forEach((form) => {
    form.style.display = "none";
  });

  const formData = new FormData(createProjectsForm);
  const token = localStorage.getItem("token");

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

document.querySelectorAll(".ok-btn, .ok-error-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    newsSuccessMessage.style.display = "none";
    projectSuccessMessage.style.display = "none";
    newsErrorMessage.style.display = "none";
    projectsErrorMessage.style.display = "none";
    createNewsSection.style.display = "none";
    createProjectSection.style.display = "none";
  });
});

const deleteBtns = document.querySelectorAll(".delete-btn").forEach((btn) => {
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
          Authorization: `Bearer ${token}`, // ✅ Fixed: Capital A, correct spelling
        },
      });

      if (response.ok || response.status === 204) {
        // Success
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

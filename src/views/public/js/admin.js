const navLinks = document.querySelectorAll(".nav-links a");
const sections = document.querySelectorAll(".content-section");

navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
        e.preventDefault();

        // Remove active from all links
        navLinks.forEach(l => l.classList.remove("active"));

        // Hide all sections
        sections.forEach(section => section.classList.remove("active"));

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
const navigationBtn = document.querySelector(".navigation-btn").addEventListener("click", (e) =>{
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
const ctx = document.getElementById("donationsChart");

new Chart(ctx, {
  type: "bar",
  data: {
    labels: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
    datasets: [{
      data: [500,650,700,800,900,850,1000,1100,950,1200,1300,1500],
      backgroundColor: "#097ef4",
      maxBarThickness: 40
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    }
  }
});


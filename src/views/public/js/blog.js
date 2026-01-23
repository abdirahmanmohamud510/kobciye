const blogImg = document.querySelectorAll(".blog-img");
const blogTitle = document.querySelectorAll(".blog-title");
const blogScript = document.querySelectorAll(".blog-script");
const blogCard = document.querySelectorAll(".blog-card");
// ---------- PAGE 1: BLOG LIST PAGE ----------
const readMoreBtn = document.querySelectorAll(".read-more");

if (readMoreBtn.length > 0) {
    readMoreBtn.forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();

            const card = btn.closest(".blog-card");

            const blogData = {
                img: card.querySelector(".blog-img img").src,
                title: card.querySelector(".blog-title").textContent,
                content: card.querySelector(".blog-script").textContent
            };

            localStorage.setItem("blogs", JSON.stringify([blogData]));

            window.location.href = "blog-modal.html";
        });
    });
}

// ---------- PAGE 2: BLOG MODAL PAGE ----------
const modalSection = document.querySelector(".blog-modal-section");

if (modalSection) {
    const blogs = JSON.parse(localStorage.getItem("blogs")) || [];

    blogs.forEach(blog => {
        modalSection.innerHTML += `
            <article class="blog-modal">
                <div class="blog-modal-img">
                    <img src="${blog.img}" alt="">
                </div>
                <div class="blog-modal-txt">
                    <h1 class="blog-modal-title">${blog.title}</h1>
                    <p class="blog-modal-script">${blog.content}</p>
                </div>
            </article>
        `;
    });
}



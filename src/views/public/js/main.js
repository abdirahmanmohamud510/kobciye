const header = document.querySelector("header");
const scrollY = 80;
window.addEventListener("scroll", ()=>{
    if(window.scrollY > scrollY){
        header.classList.add("active")
    }else{
        header.classList.remove("active")
    }
})

// ================
// NAVIGATION BUTTON
// ==============//

const nav = document.querySelector("nav");
const navigationBtn = document.querySelector(".navigation-btn").addEventListener("click", (e) =>{
    e.stopPropagation();
    nav.classList.toggle("active");
});

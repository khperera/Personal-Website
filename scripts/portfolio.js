"use strict";
// Navigation remains functional without JavaScript.
document.querySelectorAll('nav a[href^="#"]').forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll("nav a").forEach((item) => item.removeAttribute("aria-current"));
    link.setAttribute("aria-current", "location");
  });
});

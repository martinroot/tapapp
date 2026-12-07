document.addEventListener("DOMContentLoaded", () => {
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");

  if (burger && nav) {
    burger.addEventListener("click", () => {
      nav.classList.toggle("open");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => nav.classList.remove("open"));
    });
  }

  const copyBtn = document.getElementById("copyPhoneBtn");
  const toast = document.getElementById("toast");

  if (copyBtn && toast) {
    copyBtn.addEventListener("click", async () => {
      const phone = copyBtn.getAttribute("data-phone") || "+79606259557";
      try {
        await navigator.clipboard.writeText(phone);
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 2600);
      } catch (err) {
        window.location.href = `tel:${phone}`;
      }
    });
  }
});

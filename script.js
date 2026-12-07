(() => {
  const courses = [...document.querySelectorAll("#course-list > li")];
  const count = document.getElementById("course-count");
  const pager = document.getElementById("course-pager");
  const previous = document.getElementById("course-prev");
  const next = document.getElementById("course-next");
  const pageSize = 5;
  const pages = Math.ceil(courses.length / pageSize);
  let page = 1;

  function showPage(number) {
    page = Math.max(1, Math.min(number, pages));
    const start = (page - 1) * pageSize;
    courses.forEach((course, index) => {
      course.hidden = index < start || index >= start + pageSize;
    });
    count.textContent = courses.length + " cursos · Página " + page + " de " + pages;
    previous.setAttribute("aria-disabled", String(page === 1));
    next.setAttribute("aria-disabled", String(page === pages));
  }

  previous.addEventListener("click", () => showPage(page - 1));
  next.addEventListener("click", () => showPage(page + 1));
  pager.hidden = pages <= 1;
  showPage(1);
})();

(() => {
  const toggle = document.getElementById("menu-button");
  const nav = document.getElementById("navegacao");
  const icon = toggle.querySelector("use");
  const smallScreen = matchMedia("(max-width: 730px)");
  document.documentElement.classList.add("js");

  function setMenu(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    icon.setAttribute("href", open ? "#close" : "#menu");
  }

  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link || !smallScreen.matches) return;
    setMenu(false);
    const section = document.querySelector(link.hash);
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", event => {
    if (!event.target.closest(".masthead")) setMenu(false);
  });
  smallScreen.addEventListener("change", () => setMenu(false));
})();

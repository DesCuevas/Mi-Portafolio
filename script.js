document.addEventListener("DOMContentLoaded", () => {
  // 1. ScrollSpy para las pestañas del header
  const navLinks = Array.from(document.querySelectorAll(".nav-links .nav-link"));
  const sections = navLinks
    .map((link) => {
      const href = link.getAttribute("href");
      if (!href || !href.startsWith("#")) return null;
      const target = document.querySelector(href);
      return target ? { link, target } : null;
    })
    .filter(Boolean);

  const updateActiveNav = () => {
    if (sections.length === 0) return;

    const scrollY = window.scrollY;
    const windowHeight = window.innerHeight;
    const docHeight = document.documentElement.scrollHeight;

    // Si llegó al final de la página, resaltar Contacto
    if (scrollY + windowHeight >= docHeight - 24) {
      navLinks.forEach((l) => l.classList.remove("is-active"));
      sections[sections.length - 1].link.classList.add("is-active");
      return;
    }

    const offset = 140;
    let activeItem = sections[0];
    for (const item of sections) {
      if (item.target.offsetTop - offset <= scrollY) {
        activeItem = item;
      }
    }

    navLinks.forEach((l) => l.classList.remove("is-active"));
    activeItem.link.classList.add("is-active");
  };

  if (sections.length > 0) {
    window.addEventListener("scroll", updateActiveNav, { passive: true });
    updateActiveNav();
  }

  // 2. Carruseles de proyectos
  const carousels = document.querySelectorAll("[data-carousel]");

  carousels.forEach((carousel) => {
    const track = carousel.querySelector(".carousel-track");
    const slides = Array.from(carousel.querySelectorAll(".carousel-slide"));
    const prevBtn = carousel.querySelector("[data-prev]");
    const nextBtn = carousel.querySelector("[data-next]");
    const dots = Array.from(carousel.querySelectorAll(".carousel-dot"));
    const counter = carousel.querySelector(".carousel-counter");

    if (!track || slides.length === 0) return;

    let currentIndex = 0;

    const updateUI = (index) => {
      currentIndex = Math.max(0, Math.min(index, slides.length - 1));
      dots.forEach((dot, i) => {
        dot.classList.toggle("is-active", i === currentIndex);
      });
      if (counter) {
        counter.textContent = `${currentIndex + 1} / ${slides.length}`;
      }
    };

    const goToSlide = (index) => {
      const targetIndex = (index + slides.length) % slides.length;
      const targetSlide = slides[targetIndex];
      track.scrollTo({
        left: targetSlide.offsetLeft - track.offsetLeft,
        behavior: "smooth",
      });
      updateUI(targetIndex);
    };

    if (prevBtn) {
      prevBtn.addEventListener("click", () => goToSlide(currentIndex - 1));
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => goToSlide(currentIndex + 1));
    }

    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => goToSlide(i));
    });

    track.addEventListener("scroll", () => {
      const scrollLeft = track.scrollLeft;
      let closest = 0;
      let minDistance = Infinity;
      slides.forEach((slide, i) => {
        const dist = Math.abs(slide.offsetLeft - track.offsetLeft - scrollLeft);
        if (dist < minDistance) {
          minDistance = dist;
          closest = i;
        }
      });
      updateUI(closest);
    });

    updateUI(0);
  });
});

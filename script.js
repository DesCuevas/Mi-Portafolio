document.addEventListener("DOMContentLoaded", () => {
  // 1. ScrollSpy + Header compacto al desplazar
  const siteHeader = document.querySelector(".site-header");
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
    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 24);
    }

    if (sections.length === 0) return;

    const scrollBottom = window.scrollY + window.innerHeight;
    const docHeight = document.documentElement.scrollHeight;

    // Si llegó al final de la página, resaltar Contacto
    if (scrollBottom >= docHeight - 40) {
      navLinks.forEach((l) => l.classList.remove("is-active"));
      sections[sections.length - 1].link.classList.add("is-active");
      return;
    }

    const triggerLine = 180;
    let activeItem = sections[0];
    for (const item of sections) {
      const rect = item.target.getBoundingClientRect();
      if (rect.top <= triggerLine) {
        activeItem = item;
      }
    }

    navLinks.forEach((l) => l.classList.remove("is-active"));
    activeItem.link.classList.add("is-active");
  };

  if (sections.length > 0) {
    window.addEventListener("scroll", updateActiveNav, { passive: true });
    window.addEventListener("resize", updateActiveNav, { passive: true });
    updateActiveNav();
  }

  // 2. Carruseles de proyectos (desplazamiento automático lento cada 5s + control manual)
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const smoothScrollTo = (element, targetLeft, duration = 900) => {
    const startLeft = element.scrollLeft;
    const distance = targetLeft - startLeft;
    if (Math.abs(distance) < 1) return;

    const previousSnap = element.style.scrollSnapType;
    const previousBehavior = element.style.scrollBehavior;
    element.style.scrollSnapType = "none";
    element.style.scrollBehavior = "auto";

    let startTime = null;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      element.scrollLeft = startLeft + distance * easeInOutCubic(progress);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        element.style.scrollSnapType = previousSnap;
        element.style.scrollBehavior = previousBehavior;
      }
    };

    window.requestAnimationFrame(step);
  };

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
    let autoTimer = null;
    let isPaused = false;

    const updateUI = (index) => {
      currentIndex = Math.max(0, Math.min(index, slides.length - 1));
      dots.forEach((dot, i) => {
        dot.classList.toggle("is-active", i === currentIndex);
      });
      if (counter) {
        counter.textContent = `${currentIndex + 1} / ${slides.length}`;
      }
    };

    const goToSlide = (index, duration = 900) => {
      const targetIndex = (index + slides.length) % slides.length;
      const targetSlide = slides[targetIndex];
      const targetLeft = targetSlide.offsetLeft - track.offsetLeft;
      smoothScrollTo(track, targetLeft, duration);
      updateUI(targetIndex);
    };

    const startAutoPlay = () => {
      stopAutoPlay();
      autoTimer = window.setInterval(() => {
        if (!isPaused) {
          goToSlide(currentIndex + 1, 950);
        }
      }, 5000);
    };

    const stopAutoPlay = () => {
      if (autoTimer) {
        window.clearInterval(autoTimer);
        autoTimer = null;
      }
    };

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        goToSlide(currentIndex - 1, 600);
        startAutoPlay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        goToSlide(currentIndex + 1, 600);
        startAutoPlay();
      });
    }

    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => {
        goToSlide(i, 600);
        startAutoPlay();
      });
    });

    track.addEventListener("mouseenter", () => {
      isPaused = true;
    });
    track.addEventListener("mouseleave", () => {
      isPaused = false;
    });
    track.addEventListener("touchstart", () => {
      isPaused = true;
    }, { passive: true });
    track.addEventListener("touchend", () => {
      isPaused = false;
      startAutoPlay();
    }, { passive: true });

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
    }, { passive: true });

    updateUI(0);
    startAutoPlay();
  });
});

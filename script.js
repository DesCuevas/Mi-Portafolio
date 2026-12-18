document.addEventListener("DOMContentLoaded", () => {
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

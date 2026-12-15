// The SVG is complete without motion. Start each scene as it comes into view.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.closest(".site").classList.add(target.matches(".atlas") ? "open" : "changed");
        observer.unobserve(target);
      }
    },
    { threshold: 0.14 },
  );
  document.querySelectorAll(".dawn,.atlas,.lights").forEach((el) => observer.observe(el));
}

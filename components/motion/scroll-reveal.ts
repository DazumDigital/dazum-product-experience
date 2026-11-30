export function attachScrollReveal() {
  if (!("IntersectionObserver" in window)) return;

  const targets = [...document.querySelectorAll<HTMLElement>("[data-scroll-reveal]")];
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const target = entry.target as HTMLElement;
      target.dataset.revealState = "visible";
      observer.unobserve(target);
    }
  }, { rootMargin: "0px 0px -5%", threshold: 0.02 });

  for (const target of targets) {
    if (target.getBoundingClientRect().top <= window.innerHeight * 0.95) continue;
    target.dataset.revealState = "pending";
    observer.observe(target);
  }

  return () => {
    observer.disconnect();
    for (const target of targets) delete target.dataset.revealState;
  };
}

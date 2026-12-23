let activeLenis = null;

export function setLenisInstance(instance) {
  activeLenis = instance;
}

export function getLenisInstance() {
  return activeLenis;
}

export function scrollToTopImmediate() {
  if (activeLenis) {
    activeLenis.scrollTo(0, { immediate: true, force: true });
  }
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

export function scrollToSelector(selector) {
  const target = document.querySelector(selector);
  if (!target) return;

  if (activeLenis) {
    activeLenis.scrollTo(target, { duration: 1.1 });
  } else {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}


"use strict";

// Content is inspiration only: no booking, payment, or invented travel services.
const guides = {
  bali: {
    image: "assets/images/bali.jpg",
    imageAlt: "Balinese temple beside a lake in warm morning light",
    title: "A slower side of Bali",
    description:
      "Let greenery, craft, and everyday rituals shape your inspiration for an island escape.",
    ideas: [
      "Explore a village on foot and make time for local craft.",
      "Visit temples respectfully: follow dress requirements and local signs.",
      "Leave an afternoon open for a coastal walk and a quiet sunset.",
    ],
  },
  alps: {
    image: "assets/images/dolomites.jpg",
    imageAlt: "Wooden boat on a clear alpine lake beneath mountain peaks",
    title: "An Italian alpine escape",
    description:
      "Think reflective lakes, village walks, and time outdoors in the Italian Alps.",
    ideas: [
      "Start with a gentle lakeside walk before considering a longer trail.",
      "Choose a route that suits your ability and check mountain weather.",
      "Stay on marked paths and carry out everything you bring in.",
    ],
  },
  kyoto: {
    image: "assets/images/kyoto.jpg",
    imageAlt: "Traditional Kyoto street leading toward a pagoda at dusk",
    title: "Find your rhythm in Kyoto",
    description:
      "Build your inspiration around gardens, traditional streets, and small moments of discovery.",
    ideas: [
      "Give a garden visit your full attention rather than rushing between sights.",
      "Support a small local shop and follow photography restrictions.",
      "Use public transport and respect private lanes and residential spaces.",
    ],
  },
  adventure: {
    image: "assets/images/hiking.jpg",
    imageAlt: "Hikers following a trail through a mountain valley",
    title: "Start with a little adventure",
    description:
      "Adventure can begin with a new walking route, an unfamiliar landscape, or simply a different pace.",
    ideas: [
      "Choose one outdoor experience suited to your skills.",
      "Research conditions, access, and any required local guide.",
      "Pack thoughtfully, share your route, and leave room to turn back.",
    ],
  },
};

// Bootstrap fires this event before opening; textContent avoids interpreting HTML.
const guideModal = document.getElementById("travelGuide");
// Keep Tab inside the two-button dialog, including the browser's last-tab boundary.
guideModal.addEventListener("keydown", (event) => {
  if (event.key !== "Tab") return;
  const buttons = guideModal.querySelectorAll("button");
  const firstButton = buttons[0];
  const lastButton = buttons[buttons.length - 1];
  if (event.shiftKey && document.activeElement === firstButton) {
    event.preventDefault();
    lastButton.focus();
  } else if (!event.shiftKey && document.activeElement === lastButton) {
    event.preventDefault();
    firstButton.focus();
  }
});
guideModal.addEventListener("show.bs.modal", (event) => {
  const guide = guides[event.relatedTarget?.dataset.guide];
  if (!guide) return;
  document.getElementById("guideTitle").textContent = guide.title;
  document.getElementById("guideDescription").textContent = guide.description;
  const guideImage = document.getElementById("guideImage");
  guideImage.src = guide.image;
  guideImage.alt = guide.imageAlt;
  const list = document.getElementById("guideIdeas");
  list.replaceChildren(
    ...guide.ideas.map((idea) => {
      const item = document.createElement("li");
      item.textContent = idea;
      return item;
    }),
  );
});

// Close the mobile menu after selection; focus follows the visitor to the section.
const navigation = document.getElementById("mainNav");
navigation.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", () => {
    if (!navigation.classList.contains("show")) return;
    const target = document.querySelector(link.hash);
    navigation.addEventListener(
      "hidden.bs.collapse",
      () => {
        if (!target) return;
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
        target.scrollIntoView({
          behavior: motionPreference.matches ? "instant" : "smooth",
        });
      },
      { once: true },
    );
    bootstrap.Collapse.getOrCreateInstance(navigation).hide();
  });
});

// Observe once per element. If unsupported or motion is reduced, keep it visible.
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let revealObserver;
function configureReveals() {
  revealObserver?.disconnect();
  const elements = document.querySelectorAll(".reveal");
  if (motionPreference.matches || !("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.remove("is-pending"));
    return;
  }
  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.08 },
  );
  elements.forEach((element) => {
    if (element.classList.contains("is-visible")) return;
    element.classList.add("is-pending");
    revealObserver.observe(element);
  });
}
configureReveals();
motionPreference.addEventListener("change", configureReveals);

// Reflect the section in view without running work on every scroll event.
const sectionLinks = navigation.querySelectorAll(".nav-link");
function setCurrentSection(sectionId) {
  sectionLinks.forEach((link) => {
    if (link.hash === `#${sectionId}`)
      link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
sectionLinks.forEach((link) => {
  link.addEventListener("click", () => setCurrentSection(link.hash.slice(1)));
});
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setCurrentSection(entry.target.id);
      });
    },
    { rootMargin: "-15% 0px -55% 0px" },
  );
  document
    .querySelectorAll("main section[id]")
    .forEach((section) => sectionObserver.observe(section));
}

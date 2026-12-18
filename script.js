const slides = [...document.querySelectorAll(".slide")];
const progressFill = document.getElementById("progressFill");
const currentSlide = document.getElementById("currentSlide");
const totalSlides = document.getElementById("totalSlides");
const slideName = document.getElementById("slideName");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const fullscreenBtn = document.getElementById("fullscreenBtn");
const notesBtn = document.getElementById("notesBtn");
let activeIndex = 0;
let animating = false;

totalSlides.textContent = String(slides.length).padStart(2, "0");

function showSlide(index) {
  if (animating || index < 0 || index >= slides.length || index === activeIndex) return;
  animating = true;
  const oldSlide = slides[activeIndex];
  const newSlide = slides[index];
  oldSlide.classList.remove("active");
  oldSlide.classList.add("leaving");
  newSlide.classList.add("active");
  activeIndex = index;

  progressFill.style.width = `${((index + 1) / slides.length) * 100}%`;
  currentSlide.textContent = String(index + 1).padStart(2, "0");
  slideName.textContent = (newSlide.dataset.title || `Slide ${index + 1}`).toUpperCase();
  prevBtn.disabled = index === 0;
  nextBtn.disabled = index === slides.length - 1;
  history.replaceState(null, "", `#slide-${index + 1}`);

  window.setTimeout(() => {
    oldSlide.classList.remove("leaving");
    animating = false;
  }, 650);
}
const next = () => showSlide(activeIndex + 1);
const previous = () => showSlide(activeIndex - 1);
prevBtn.addEventListener("click", previous);
nextBtn.addEventListener("click", next);

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
    else await document.exitFullscreen();
  } catch (error) { console.warn("Fullscreen unavailable:", error); }
}
fullscreenBtn.addEventListener("click", toggleFullscreen);
document.addEventListener("fullscreenchange", () => {
  fullscreenBtn.textContent = document.fullscreenElement ? "⛶ EXIT" : "⛶";
});

function toggleNotes() {
  document.body.classList.toggle("show-notes");
  notesBtn.classList.toggle("active", document.body.classList.contains("show-notes"));
}
notesBtn.addEventListener("click", toggleNotes);

document.addEventListener("keydown", event => {
  const tag = document.activeElement?.tagName?.toLowerCase();
  if (["input", "textarea", "select", "video"].includes(tag)) return;
  if (["ArrowRight", "PageDown", " "].includes(event.key)) { event.preventDefault(); next(); }
  else if (["ArrowLeft", "PageUp"].includes(event.key)) { event.preventDefault(); previous(); }
  else if (event.key.toLowerCase() === "f") toggleFullscreen();
  else if (event.key.toLowerCase() === "n") toggleNotes();
  else if (event.key === "Home") showSlide(0);
  else if (event.key === "End") showSlide(slides.length - 1);
});

let touchX = 0, touchY = 0;
const presentation = document.getElementById("presentation");
presentation.addEventListener("touchstart", e => {
  touchX = e.changedTouches[0].clientX; touchY = e.changedTouches[0].clientY;
}, {passive:true});
presentation.addEventListener("touchend", e => {
  const dx = e.changedTouches[0].clientX - touchX;
  const dy = e.changedTouches[0].clientY - touchY;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.25) dx < 0 ? next() : previous();
}, {passive:true});

// Hide the placeholder only when a real local video file is loaded and playable.
document.querySelectorAll("video").forEach(video => {
  video.addEventListener("canplay", () => {
    video.classList.add("ready");
    const placeholder = video.parentElement.querySelector(".media-placeholder");
    if (placeholder) placeholder.style.display = "none";
  });
  video.addEventListener("error", () => {
    video.classList.remove("ready");
    const placeholder = video.parentElement.querySelector(".media-placeholder");
    if (placeholder) placeholder.style.display = "flex";
  });
});

prevBtn.disabled = true;
progressFill.style.width = `${100 / slides.length}%`;

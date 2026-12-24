/* =========================================
   CHRISTOPHER PORTFOLIO
   MAIN JAVASCRIPT CONTROLLER
========================================= */

(() => {
  /* WEBSITE ELEMENTS */

  const root = document.documentElement;
  const body = document.body;

  const themeButton = document.getElementById("theme-toggle");

  const playButton = document.getElementById("play-background");

  const video = document.getElementById("portfolio-background");

  const hero = document.querySelector(".hero");

  const navigation = document.querySelector("header nav");

  /* SETTINGS */

  const BUTTON_DELAY = 7000;

  let videoActive = false;
  let savedScroll = 0;
  let buttonTimer;

  /* =========================================
     LIGHT AND DARK THEME
  ========================================= */

  function applyTheme(isLight) {
    root.classList.toggle("light-mode", isLight);

    if (!themeButton) return;

    themeButton.setAttribute("aria-pressed", String(isLight));

    themeButton.title = isLight
      ? "Switch to dark mode"
      : "Switch to light mode";

    themeButton.setAttribute("aria-label", themeButton.title);
  }

  /* ALWAYS START IN DARK MODE */

  applyTheme(false);

  themeButton?.addEventListener("click", () => {
    const isLight = root.classList.contains("light-mode");

    applyTheme(!isLight);
  });

  /* =========================================
     VERIFY REQUIRED ELEMENTS
  ========================================= */

  if (!video || !playButton || !hero) {
    console.error("Missing video elements.");
    return;
  }

  /* =========================================
     VIDEO CONFIGURATION
  ========================================= */

  video.muted = true;
  video.defaultMuted = true;
  video.loop = false;
  video.autoplay = false;
  video.controls = false;
  video.playsInline = true;
  video.preload = "metadata";

  /* =========================================
     RESPONSIVE PLAY BUTTON POSITION
  ========================================= */

  function positionPlayButton() {
    if (!navigation) return;

    const rect = navigation.getBoundingClientRect();

    playButton.style.top = window.scrollY + rect.bottom + 10 + "px";
  }

  window.addEventListener("resize", positionPlayButton);

  window.addEventListener("orientationchange", positionPlayButton);

  if ("ResizeObserver" in window && navigation) {
    const observer = new ResizeObserver(positionPlayButton);

    observer.observe(navigation);
  }

  document.fonts?.ready.then(positionPlayButton);

  /* =========================================
     SHOW PLAY BUTTON AFTER 7 SECONDS
  ========================================= */

  function showPlayButton() {
    clearTimeout(buttonTimer);

    playButton.hidden = true;
    playButton.disabled = false;

    playButton.textContent = "▶ Play video";

    buttonTimer = setTimeout(() => {
      if (videoActive) return;

      positionPlayButton();

      playButton.hidden = false;
    }, BUTTON_DELAY);
  }

  /* =========================================
     RESTORE ORIGINAL PORTFOLIO
  ========================================= */

  function restorePortfolio() {
    if (!videoActive) return;

    videoActive = false;

    video.pause();

    body.classList.remove("video-active", "hero-fading");

    hero.inert = false;

    hero.style.removeProperty("translate");

    window.scrollTo({
      top: savedScroll,
      behavior: "instant",
    });

    showPlayButton();
  }

  /* =========================================
     VIDEO ERROR RECOVERY
  ========================================= */

  function videoError(error) {
    if (!videoActive) return;

    restorePortfolio();

    clearTimeout(buttonTimer);

    positionPlayButton();

    playButton.hidden = false;
    playButton.disabled = false;

    playButton.textContent = "Video unavailable · Retry";

    console.error(
      "Video playback failed:",
      error,
      video.currentSrc,
      video.error,
    );
  }

  /* =========================================
     PLAY VIDEO ONLY WHEN CLICKED
  ========================================= */

  async function playBackgroundVideo() {
    if (videoActive) return;

    videoActive = true;

    savedScroll = window.scrollY;

    clearTimeout(buttonTimer);

    /* IMMEDIATELY REMOVE PLAY BUTTON */

    playButton.hidden = true;
    playButton.disabled = true;

    try {
      video.muted = true;
      video.loop = false;
      video.controls = false;

      if (video.error) {
        video.load();
      }

      video.currentTime = 0;

      await video.play();

      if (!videoActive) return;

      /* PRESERVE HERO POSITION */

      const originalTop = hero.getBoundingClientRect().top;

      hero.inert = true;

      /* FADE ONLY HERO ELEMENTS */

      body.classList.add("hero-fading", "video-active");

      const updatedTop = hero.getBoundingClientRect().top;

      hero.style.translate = `0 ${originalTop - updatedTop}px`;
    } catch (error) {
      videoError(error);
    }
  }

  /* =========================================
     VIDEO EVENTS
  ========================================= */

  playButton.addEventListener("click", playBackgroundVideo);

  video.addEventListener("ended", restorePortfolio);

  video.addEventListener("error", () => {
    videoError(video.error);
  });

  /* =========================================
     INITIALIZE WEBSITE
  ========================================= */

  positionPlayButton();

  showPlayButton();
})();

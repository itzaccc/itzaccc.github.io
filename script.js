/* =========================================
   CHRISTOPHER PORTFOLIO
   MAIN JAVASCRIPT CONTROLLER
========================================= */

(() => {
  /* =========================================
     WEBSITE ELEMENTS
  ========================================= */

  const root = document.documentElement;

  const body = document.body;

  const themeButton = document.getElementById("theme-toggle");

  const playButton = document.getElementById("play-background");

  const video = document.getElementById("portfolio-background");

  const hero = document.querySelector(".hero");

  const navigation = document.querySelector("header nav");

  const homeButton = document.querySelector('a[href="#home"]');

  /* =========================================
     SETTINGS
  ========================================= */

  const BUTTON_DELAY = 7000;

  const FADE_DURATION = 1200;

  const VIDEO_PATH = video?.getAttribute("src");
  /* =========================================
     LIGHT AND DARK MODE
  ========================================= */

  function applyTheme(isLight) {
    root.classList.toggle("light-mode", isLight);

    if (themeButton) {
      themeButton.setAttribute("aria-pressed", String(isLight));

      themeButton.title = isLight
        ? "Switch to dark mode"
        : "Switch to light mode";

      themeButton.setAttribute("aria-label", themeButton.title);
    }
  }

  /* REMEMBER PREVIOUS THEME */

  let lightMode = false;

  try {
    lightMode = localStorage.getItem("portfolio-theme") === "light";
  } catch {}

  applyTheme(lightMode);

  /* THEME BUTTON */

  if (themeButton) {
    themeButton.addEventListener("click", () => {
      lightMode = !lightMode;

      applyTheme(lightMode);

      try {
        localStorage.setItem("portfolio-theme", lightMode ? "light" : "dark");
      } catch {}
    });
  }

  /* =========================================
     VERIFY VIDEO ELEMENTS
  ========================================= */

  if (!video || !playButton || !hero) {
    console.error("Check your video, play button or hero HTML.");

    return;
  }

  /* =========================================
     VIDEO SETTINGS
  ========================================= */

  video.muted = true;

  video.defaultMuted = true;

  video.loop = true;

  video.playsInline = true;

  video.preload = "auto";

  /* =========================================
     BUTTON POSITION
  ========================================= */

  function positionPlayButton() {
    if (!navigation) return;

    const rect = navigation.getBoundingClientRect();

    const topPosition = Math.max(12, rect.bottom + 12);

    playButton.style.top = topPosition + "px";
  }

  window.addEventListener("resize", positionPlayButton);

  window.addEventListener("scroll", positionPlayButton, { passive: true });

  /* =========================================
     TIMER VARIABLES
  ========================================= */

  let buttonTimer;

  let fadeTimer;

  let session = 0;

  let videoPlaying = false;

  /* =========================================
     SHOW BUTTON AFTER 7 SECONDS
  ========================================= */

  function showPlayButton() {
    clearTimeout(buttonTimer);

    playButton.hidden = true;

    playButton.disabled = false;

    playButton.textContent = "▶ Play video";

    buttonTimer = setTimeout(() => {
      if (videoPlaying) return;

      positionPlayButton();

      playButton.hidden = false;
    }, BUTTON_DELAY);
  }

  /* =========================================
     RESTORE PORTFOLIO
  ========================================= */

  function restorePortfolio() {
    session++;

    clearTimeout(buttonTimer);

    clearTimeout(fadeTimer);

    videoPlaying = false;

    video.pause();

    if (video.readyState >= 1) {
      video.currentTime = 0;
    }

    body.classList.remove("hero-fading", "video-active");

    hero.inert = false;

    showPlayButton();
  }

  /* =========================================
     VIDEO ERROR RECOVERY
  ========================================= */

  function videoError(error) {
    session++;

    clearTimeout(fadeTimer);

    videoPlaying = false;

    video.pause();

    body.classList.remove("hero-fading", "video-active");

    hero.inert = false;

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
     PLAY BACKGROUND VIDEO
  ========================================= */

  async function playBackgroundVideo() {
    if (videoPlaying) return;

    const currentSession = ++session;

    clearTimeout(buttonTimer);

    playButton.disabled = true;

    playButton.textContent = "Loading…";

    try {
      /* PREPARE THE VIDEO */

      video.muted = true;

      video.playsInline = true;

      if (video.error) {
        video.src = VIDEO_PATH;
      }

      /* START PLAYBACK ON USER CLICK */

      await video.play();

      if (currentSession !== session) return;

      videoPlaying = true;

      playButton.textContent = "▶ Play video";

      /* FADE EVERYTHING TOGETHER */

      hero.inert = true;

      body.classList.add("hero-fading");

      /* SHOW FULL BACKGROUND VIDEO */

      fadeTimer = setTimeout(() => {
        if (currentSession !== session) return;

        if (video.paused || video.error) {
          videoError(video.error);

          return;
        }

        /* RESTART FROM THE BEGINNING */

        video.currentTime = 0;

        playButton.hidden = true;

        body.classList.add("video-active");
      }, FADE_DURATION);
    } catch (error) {
      if (currentSession !== session) return;

      videoError(error);
    }
  }

  /* =========================================
     PLAY BUTTON ACTION
  ========================================= */

  playButton.addEventListener("click", playBackgroundVideo);

  /* =========================================
     HOME BUTTON
  ========================================= */

  if (homeButton) {
    homeButton.addEventListener("click", restorePortfolio);
  }

  /* =========================================
     ESCAPE KEY
  ========================================= */

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      restorePortfolio();
    }
  });

  /* =========================================
     VIDEO PLAYBACK ERROR
  ========================================= */

  video.addEventListener("error", () => {
    if (videoPlaying || playButton.disabled) {
      videoError(video.error);
    }
  });

  /* =========================================
     INITIALIZE WEBSITE
  ========================================= */

  positionPlayButton();

  showPlayButton();
})();

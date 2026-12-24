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

  /* =========================================
     SETTINGS
  ========================================= */

  const BUTTON_DELAY = 7000;
  const FADE_DURATION = 1200;

  /* =========================================
     LIGHT AND DARK THEME
  ========================================= */

  let lightMode = false;

  try {
    lightMode = localStorage.getItem("portfolio-theme") === "light";
  } catch {}

  function applyTheme(isLight) {
    root.classList.toggle("light-mode", isLight);

    if (!themeButton) return;

    themeButton.setAttribute("aria-pressed", String(isLight));

    themeButton.title = isLight
      ? "Switch to dark mode"
      : "Switch to light mode";

    themeButton.setAttribute("aria-label", themeButton.title);
  }

  applyTheme(lightMode);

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
     VERIFY ELEMENTS
  ========================================= */

  if (!video || !playButton || !hero) {
    console.error("Missing portfolio video elements.");
    return;
  }

  /* =========================================
     VIDEO SETTINGS
  ========================================= */

  video.muted = true;
  video.defaultMuted = true;
  video.loop = false;
  video.autoplay = false;
  video.controls = false;
  video.playsInline = true;
  video.preload = "metadata";

  /* =========================================
     PLAY BUTTON POSITION
  ========================================= */

  function positionPlayButton() {
    if (!navigation) return;

    const rect = navigation.getBoundingClientRect();

    playButton.style.top = window.scrollY + rect.bottom + 10 + "px";
  }

  window.addEventListener("resize", positionPlayButton);

  /* =========================================
     VIDEO STATE
  ========================================= */

  let buttonTimer;
  let restoreTimer;

  let state = "idle";
  let savedScroll = 0;
  let session = 0;

  /* =========================================
     SHOW BUTTON AFTER 7 SECONDS
  ========================================= */

  function showPlayButton() {
    clearTimeout(buttonTimer);

    playButton.hidden = true;
    playButton.disabled = false;

    playButton.textContent = "▶ Play video";

    buttonTimer = setTimeout(() => {
      if (state !== "idle") return;

      positionPlayButton();

      playButton.hidden = false;
    }, BUTTON_DELAY);
  }

  /* =========================================
     RESTORE ORIGINAL PORTFOLIO
  ========================================= */

  function restorePortfolio() {
    if (state === "restoring" || state === "idle") {
      return;
    }

    state = "restoring";
    session++;

    clearTimeout(buttonTimer);
    clearTimeout(restoreTimer);

    video.pause();

    /* FADE VIDEO OUT AND PORTFOLIO IN */

    body.classList.remove("video-active", "hero-fading");

    hero.inert = false;

    window.scrollTo({
      top: savedScroll,
      behavior: "instant",
    });

    restoreTimer = setTimeout(() => {
      if (video.readyState >= 1) {
        video.currentTime = 0;
      }

      state = "idle";

      showPlayButton();
    }, FADE_DURATION);
  }

  /* =========================================
     VIDEO ERROR RECOVERY
  ========================================= */

  function videoError(error) {
    session++;

    clearTimeout(buttonTimer);
    clearTimeout(restoreTimer);

    video.pause();

    state = "idle";

    body.classList.remove("hero-fading", "video-active");

    hero.inert = false;

    window.scrollTo({
      top: savedScroll,
      behavior: "instant",
    });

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
    if (state !== "idle") return;

    state = "loading";

    const currentSession = ++session;

    savedScroll = window.scrollY;

    clearTimeout(buttonTimer);

    playButton.disabled = true;
    playButton.textContent = "Loading…";

    try {
      video.muted = true;
      video.loop = false;
      video.playsInline = true;

      if (video.error) {
        video.load();
      }

      if (video.readyState >= 1) {
        video.currentTime = 0;
      }

      /* START VIDEO FROM USER CLICK */

      await video.play();

      if (currentSession !== session) return;

      state = "playing";

      playButton.textContent = "▶ Play video";

      /* FADE PORTFOLIO AND BUTTON TOGETHER */

      hero.inert = true;

      body.classList.add("hero-fading", "video-active");

      /* HIDE BUTTON AFTER FADE */

      setTimeout(() => {
        if (currentSession === session && state === "playing") {
          playButton.hidden = true;
        }
      }, FADE_DURATION);
    } catch (error) {
      if (currentSession !== session) return;

      videoError(error);
    }
  }

  /* =========================================
     PLAY BUTTON
  ========================================= */

  playButton.addEventListener("click", playBackgroundVideo);

  /* =========================================
     AUTOMATIC VIDEO COMPLETION
  ========================================= */

  video.addEventListener("ended", () => {
    if (state === "playing") {
      restorePortfolio();
    }
  });

  /* =========================================
     VIDEO ERROR HANDLING
  ========================================= */

  video.addEventListener("error", () => {
    if (state === "playing" || state === "loading") {
      videoError(video.error);
    }
  });

  /* =========================================
     INITIALIZE WEBSITE
  ========================================= */

  positionPlayButton();

  showPlayButton();
})();

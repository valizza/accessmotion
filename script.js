(function () {
  const screens = Array.from(document.querySelectorAll(".screen"));
  const civilCard = document.getElementById("civil-update-card");
  const toastReminder = document.getElementById("toast-reminder");
  const toastComplete = document.getElementById("toast-complete");
  const accessWindow = document.getElementById("access-window");
  const viewUpdatesBtn = document.getElementById("view-updates-btn");

  const progressFill1 = document.getElementById("progress-fill-1");
  const progressPercent1 = document.getElementById("progress-percent-1");
  const progressWrap1 = document.getElementById("progress-wrap-1");
  const completeLabel1 = document.getElementById("complete-label-1");
  const cancelBtn1 = document.getElementById("cancel-btn-1");

  const waitingLabel2 = document.getElementById("waiting-label-2");
  const progressWrap2 = document.getElementById("progress-wrap-2");
  const progressFill2 = document.getElementById("progress-fill-2");
  const progressPercent2 = document.getElementById("progress-percent-2");

  const TIMING = {
    SCREEN1_HOLD_MS: 2800,
    VIEW_UPDATES_PRESS_MS: 220,
    SCREEN_TRANSITION_MS: 350,
    PROGRESS_ROW1_MS: 880,
    PROGRESS_ROW2_MS: 1400,
    PAUSE_AFTER_ROW1_MS: 200,
    PAUSE_BEFORE_ROW2_MS: 150,
    PAUSE_BEFORE_REMOVE_MS: 250,
    CARD_REMOVE_MS: 400,
    PAUSE_BEFORE_SCREEN3_MS: 300,
    SCREEN3_HOLD_MS: 3200,
    LOOP_PAUSE_MS: 1200,
  };

  let currentScreen = 1;
  let sequenceId = 0;

  function delay(ms) {
    return new Promise((resolve) => {
      window.setTimeout(resolve, ms);
    });
  }

  function isCancelled(token) {
    return token !== sequenceId;
  }

  function showScreen(index) {
    currentScreen = index;
    screens.forEach((screen, i) => {
      screen.classList.toggle("is-active", i + 1 === index);
    });

    if (index === 3) {
      showCompletedState();
    } else if (index === 2) {
      showUpdatingState();
    } else {
      showReminderState();
    }
  }

  function resetUpdateRows() {
    if (progressWrap1) progressWrap1.classList.remove("is-hidden");
    if (completeLabel1) completeLabel1.classList.add("is-hidden");
    if (cancelBtn1) cancelBtn1.classList.remove("is-hidden");
    if (waitingLabel2) waitingLabel2.classList.remove("is-hidden");
    if (progressWrap2) progressWrap2.classList.add("is-hidden");
    setProgress(progressFill1, progressPercent1, 37);
    setProgress(progressFill2, progressPercent2, 0);
  }

  function showReminderState() {
    toastReminder.classList.remove("is-hidden");
    toastComplete.classList.add("is-hidden");
    accessWindow.classList.add("is-hidden");
    if (civilCard) {
      civilCard.classList.remove("is-removing");
      civilCard.style.display = "";
      civilCard.style.opacity = "";
      civilCard.style.transform = "";
    }
    resetUpdateRows();
  }

  function showUpdatingState() {
    toastReminder.classList.add("is-hidden");
    toastComplete.classList.add("is-hidden");
    accessWindow.classList.remove("is-hidden");
    if (civilCard) {
      civilCard.classList.remove("is-removing");
      civilCard.style.display = "";
      civilCard.style.opacity = "";
      civilCard.style.transform = "";
    }
    resetUpdateRows();
  }

  function showCompletedState() {
    toastReminder.classList.add("is-hidden");
    toastComplete.classList.remove("is-hidden");
    accessWindow.classList.remove("is-hidden");
    if (civilCard) {
      civilCard.style.display = "none";
    }
  }

  function setProgress(fillEl, percentEl, percent) {
    if (!fillEl || !percentEl) return;
    fillEl.style.width = percent + "%";
    percentEl.textContent = percent + "%";
    const progressBar = fillEl.closest(".dhig-progress");
    if (progressBar) {
      progressBar.setAttribute("aria-valuenow", String(percent));
    }
  }

  function animateProgress(fillEl, percentEl, startPercent, endPercent, durationMs) {
    return new Promise((resolve) => {
      if (!fillEl || !percentEl) {
        resolve();
        return;
      }

      const startTime = performance.now();
      setProgress(fillEl, percentEl, startPercent);

      function frame(now) {
        const elapsed = now - startTime;
        const t = Math.min(elapsed / durationMs, 1);
        const percent = Math.round(startPercent + (endPercent - startPercent) * t);
        setProgress(fillEl, percentEl, percent);

        if (t < 1) {
          requestAnimationFrame(frame);
        } else {
          resolve();
        }
      }

      requestAnimationFrame(frame);
    });
  }

  function showRow1Complete() {
    if (progressWrap1) progressWrap1.classList.add("is-hidden");
    if (completeLabel1) completeLabel1.classList.remove("is-hidden");
    if (cancelBtn1) cancelBtn1.classList.add("is-hidden");
  }

  async function simulateViewUpdatesPress() {
    if (!viewUpdatesBtn) return;
    viewUpdatesBtn.classList.add("is-pressed");
    await delay(TIMING.VIEW_UPDATES_PRESS_MS);
    viewUpdatesBtn.classList.remove("is-pressed");
  }

  async function runUpdateAnimation(token) {
    resetUpdateRows();

    await animateProgress(
      progressFill1,
      progressPercent1,
      37,
      100,
      TIMING.PROGRESS_ROW1_MS
    );
    if (isCancelled(token)) return;

    await delay(TIMING.PAUSE_AFTER_ROW1_MS);
    if (isCancelled(token)) return;

    showRow1Complete();

    await delay(TIMING.PAUSE_BEFORE_ROW2_MS);
    if (isCancelled(token)) return;

    if (waitingLabel2) waitingLabel2.classList.add("is-hidden");
    if (progressWrap2) progressWrap2.classList.remove("is-hidden");

    await animateProgress(
      progressFill2,
      progressPercent2,
      0,
      100,
      TIMING.PROGRESS_ROW2_MS
    );
    if (isCancelled(token)) return;

    await delay(TIMING.PAUSE_BEFORE_REMOVE_MS);
    if (isCancelled(token)) return;

    if (civilCard) {
      civilCard.classList.add("is-removing");
      await delay(TIMING.CARD_REMOVE_MS);
    }
    if (isCancelled(token)) return;

    await delay(TIMING.PAUSE_BEFORE_SCREEN3_MS);
    if (isCancelled(token)) return;

    showScreen(3);
  }

  async function playSequence() {
    const token = ++sequenceId;
    document.body.classList.add("is-autoplay");

    while (!isCancelled(token)) {
      showScreen(1);
      await delay(TIMING.SCREEN1_HOLD_MS);
      if (isCancelled(token)) return;

      await simulateViewUpdatesPress();
      if (isCancelled(token)) return;

      showScreen(2);
      await delay(TIMING.SCREEN_TRANSITION_MS);
      if (isCancelled(token)) return;

      await runUpdateAnimation(token);
      if (isCancelled(token)) return;

      await delay(TIMING.SCREEN3_HOLD_MS);
      if (isCancelled(token)) return;

      await delay(TIMING.LOOP_PAUSE_MS);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      sequenceId += 1;
    } else {
      playSequence();
    }
  });

  playSequence();
})();

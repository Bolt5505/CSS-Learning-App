function initGrid() {
  const container = document.getElementById("gridContainer");
  const cssOutput = document.getElementById("gridCssOutput");

  const controls = {
    gridColumns: document.getElementById("gridColumns"),
    gridRows: document.getElementById("gridRows"),
    gridGap: document.getElementById("gridGap"),
  };

  // -------------------------
  // Challenge Mode
  // -------------------------
  const challengeEls = {
    targetColumns: document.getElementById("targetColumns"),
    targetRows: document.getElementById("targetRows"),
    targetGap: document.getElementById("targetGap"),
    feedback: document.getElementById("gridChallengeFeedback"),
    newBtn: document.getElementById("newGridChallengeBtn"),
  };

  const options = {
    columns: ["1", "2", "3", "4"],
    rows: ["1", "2", "3"],
    gaps: ["10", "15", "20", "25"], // Gap values in pixels
  };

  let challenge = null;

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function updateCssOutput() {
    const columns = controls.gridColumns.value;
    const rows = controls.gridRows.value;
    const gap = controls.gridGap.value + "px";

    cssOutput.textContent = `.grid-container {
  display: grid;
  grid-template-columns: repeat(${columns}, 1fr);
  grid-template-rows: repeat(${rows}, 1fr);
  gap: ${gap};
}`;
  }

  function applyGridStyles() {
    const columns = controls.gridColumns.value;
    const rows = controls.gridRows.value;
    const gap = controls.gridGap.value + "px";

    container.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;
    container.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    container.style.gap = gap;

    document.getElementById("gapValue").textContent = gap;
    updateCssOutput();
  }

  function setFeedback(text, isSuccess = false) {
    if (!challengeEls.feedback) return;
    challengeEls.feedback.textContent = text;
    challengeEls.feedback.classList.toggle("success", isSuccess);
  }

  function renderChallenge() {
    if (!challenge || !challengeEls.targetColumns) return;
    challengeEls.targetColumns.textContent = challenge.columns + " columns";
    challengeEls.targetRows.textContent = challenge.rows + " rows";
    challengeEls.targetGap.textContent = challenge.gap + "px";
  }

  function checkChallenge() {
    if (!challenge) return;

    const match =
      controls.gridColumns.value === challenge.columns &&
      controls.gridRows.value === challenge.rows &&
      controls.gridGap.value === challenge.gap;

    if (match) {
      setFeedback("✅ Perfect match! You nailed it — try another challenge.", true);
      
      // FIXED: Celebrate on success!
      if (typeof window.celebrateSuccess === 'function') {
        window.celebrateSuccess();
      }
      
      // Increment challenges completed
      if (typeof window.state !== 'undefined') {
        window.state.stats.challengesCompleted++;
        if (typeof window.saveState === 'function') {
          window.saveState();
        }
        if (typeof window.checkAchievements === 'function') {
          window.checkAchievements();
        }
      }
    } else {
      setFeedback("Not quite — keep adjusting the controls.", false);
    }
  }

  function newChallenge() {
    challenge = {
      columns: pickRandom(options.columns),
      rows: pickRandom(options.rows),
      gap: pickRandom(options.gaps),
    };
    renderChallenge();
    setFeedback("Challenge started — match the target settings.", false);
    checkChallenge();
  }

  // Wire control updates
  controls.gridColumns.addEventListener("change", () => {
    applyGridStyles();
    checkChallenge();
  });

  controls.gridRows.addEventListener("change", () => {
    applyGridStyles();
    checkChallenge();
  });

  controls.gridGap.addEventListener("input", () => {
    applyGridStyles();
    checkChallenge();
  });

  // Wire challenge button (only if panel exists)
  if (challengeEls.newBtn) {
    challengeEls.newBtn.addEventListener("click", newChallenge);
  }

  // Initial render
  applyGridStyles();
  
  // Auto-start challenge if elements exist
  if (challengeEls.newBtn) {
    newChallenge();
  }
}

// Make function globally accessible
window.initGrid = initGrid;
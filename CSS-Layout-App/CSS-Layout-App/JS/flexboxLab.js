function initFlexbox() {
  const container = document.getElementById("flexContainer");
  const cssOutput = document.getElementById("flexCssOutput");

  const controls = {
    flexDirection: document.getElementById("flexDirection"),
    justifyContent: document.getElementById("justifyContent"),
    alignItems: document.getElementById("alignItems"),
  };

  // -------------------------
  // Challenge Mode
  // -------------------------
  const challengeEls = {
    targetDirection: document.getElementById("targetDirection"),
    targetJustify: document.getElementById("targetJustify"),
    targetAlign: document.getElementById("targetAlign"),
    feedback: document.getElementById("challengeFeedback"),
    newBtn: document.getElementById("newChallengeBtn"),
  };

  const options = {
    directions: ["row", "column"],
    justify: ["flex-start", "center", "space-between"],
    align: ["flex-start", "center", "flex-end"],
  };

  let challenge = null;

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function updateCssOutput() {
    cssOutput.textContent = `.flex-container {
  display: flex;
  flex-direction: ${controls.flexDirection.value};
  justify-content: ${controls.justifyContent.value};
  align-items: ${controls.alignItems.value};
}`;
  }

  function applyFlexboxStyles() {
    container.style.flexDirection = controls.flexDirection.value;
    container.style.justifyContent = controls.justifyContent.value;
    container.style.alignItems = controls.alignItems.value;
    updateCssOutput();
  }

  function setFeedback(text, isSuccess = false) {
    if (!challengeEls.feedback) return;
    challengeEls.feedback.textContent = text;
    challengeEls.feedback.classList.toggle("success", isSuccess);
  }

  function renderChallenge() {
    if (!challenge || !challengeEls.targetDirection) return;
    challengeEls.targetDirection.textContent = challenge.direction;
    challengeEls.targetJustify.textContent = challenge.justify;
    challengeEls.targetAlign.textContent = challenge.align;
  }

  function checkChallenge() {
    if (!challenge) return;

    const match =
      controls.flexDirection.value === challenge.direction &&
      controls.justifyContent.value === challenge.justify &&
      controls.alignItems.value === challenge.align;

    if (match) {
      setFeedback("✅ Matched! Great job — try a new challenge.", true);
      
      // FIXED: Celebrate on success, not failure!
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
      setFeedback("Not yet — keep adjusting the dropdowns.", false);
    }
  }

  function newChallenge() {
    challenge = {
      direction: pickRandom(options.directions),
      justify: pickRandom(options.justify),
      align: pickRandom(options.align),
    };
    renderChallenge();
    setFeedback("Challenge started — match the target settings.", false);
    checkChallenge();
  }

  // Wire dropdown updates
  Object.values(controls).forEach((control) => {
    control.addEventListener("change", () => {
      applyFlexboxStyles();
      checkChallenge();
    });
  });

  // Wire challenge button (only if panel exists)
  if (challengeEls.newBtn) {
    challengeEls.newBtn.addEventListener("click", newChallenge);
  }

  // Initial render
  applyFlexboxStyles();
  
  // Start with a challenge automatically (optional)
  if (challengeEls.newBtn) {
    newChallenge();
  }
}

// Make function globally accessible
window.initFlexbox = initFlexbox;
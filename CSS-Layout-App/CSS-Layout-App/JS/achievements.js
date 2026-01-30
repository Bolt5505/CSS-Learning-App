/**
 * Achievements System
 * Tracks user progress, achievements, and statistics
 * Uses SafeStorage for persistent data with memory fallback
 */

const state = {
  progress: {
    boxModel: false,
    flexbox: false,
    grid: false,
    canvas: false,
    editor: false,
    visualizer: false
  },
  achievements: {
    firstChallenge: false,
    perfectScore: false,
    codeExpert: false,
    explorer: false,
    master: false
  },
  stats: {
    challengesCompleted: 0,
    lessonsCompleted: 0
  }
};

const STORAGE_KEY = 'cssAppStatePro';

/**
 * Load state from storage
 */
function loadState() {
  try {
    // Use SafeStorage if available, otherwise localStorage directly
    const storage = window.SafeStorage || localStorage;
    const saved = storage.getItem ? storage.getItem(STORAGE_KEY) : localStorage.getItem(STORAGE_KEY);
    
    if (saved) {
      const parsed = JSON.parse(saved);
      
      // Validate and merge with default state
      if (parsed.progress) Object.assign(state.progress, parsed.progress);
      if (parsed.achievements) Object.assign(state.achievements, parsed.achievements);
      if (parsed.stats) Object.assign(state.stats, parsed.stats);
      
      console.log('State loaded successfully:', state);
      
      // Show storage warning if using fallback
      if (window.SafeStorage && window.SafeStorage.isUsingMemoryFallback()) {
        if (typeof window.showNotification === 'function') {
          window.showNotification('⚠️ Progress will not persist between sessions');
        }
      }
    }
  } catch (e) {
    console.error('State load error:', e);
    // State remains at defaults
    if (typeof window.showNotification === 'function') {
      window.showNotification('⚠️ Could not load saved progress');
    }
  }
}

/**
 * Save state to storage
 */
function saveState() {
  try {
    const serialized = JSON.stringify(state);
    
    // Use SafeStorage if available, otherwise localStorage directly
    const storage = window.SafeStorage || localStorage;
    
    if (storage.setItem) {
      storage.setItem(STORAGE_KEY, serialized);
    } else {
      localStorage.setItem(STORAGE_KEY, serialized);
    }
    
    console.log('State saved successfully');
    return true;
  } catch (e) {
    console.error('State save error:', e);
    
    if (e.name === 'QuotaExceededError') {
      console.warn('Storage quota exceeded');
      if (typeof window.showNotification === 'function') {
        window.showNotification('⚠️ Storage full - progress may not save');
      }
    }
    
    return false;
  }
}

/**
 * Mark a module as complete
 * @param {string} module - Module name (boxModel, flexbox, etc.)
 */
function markComplete(module) {
  if (!state.progress.hasOwnProperty(module)) {
    console.warn(`Unknown module: ${module}`);
    return;
  }
  
  // Only increment if not already completed
  if (!state.progress[module]) {
    state.progress[module] = true;
    state.stats.lessonsCompleted++;
    saveState();
    
    if (typeof createConfetti === 'function') {
      createConfetti();
    }
    
    if (typeof showNotification === 'function') {
      showNotification(`✅ ${formatModuleName(module)} completed!`);
    }
    
    checkAchievements();
  } else {
    if (typeof showNotification === 'function') {
      showNotification(`✓ ${formatModuleName(module)} already completed`);
    }
  }
}

/**
 * Format module name for display
 * @param {string} module - Module key
 * @returns {string} Formatted name
 */
function formatModuleName(module) {
  const names = {
    boxModel: 'Box Model',
    flexbox: 'Flexbox',
    grid: 'Grid',
    canvas: 'Canvas Builder',
    editor: 'Code Editor',
    visualizer: '3D Visualizer'
  };
  return names[module] || module;
}

/**
 * Unlock an achievement
 * @param {string} key - Achievement key
 */
function unlockAchievement(key) {
  if (!state.achievements.hasOwnProperty(key)) {
    console.warn(`Unknown achievement: ${key}`);
    return;
  }
  
  if (!state.achievements[key]) {
    state.achievements[key] = true;
    saveState();
    
    if (typeof createConfetti === 'function') {
      createConfetti();
    }
    
    const achievementNames = {
      firstChallenge: 'First Steps',
      perfectScore: 'Star Student',
      codeExpert: 'Code Expert',
      explorer: 'Explorer',
      master: 'CSS Master'
    };
    
    if (typeof showNotification === 'function') {
      showNotification(`🏆 Achievement Unlocked: ${achievementNames[key] || key}!`);
    }
  }
}

/**
 * Check if achievements should be unlocked
 */
function checkAchievements() {
  // First Challenge: Complete 1 challenge
  if (state.stats.challengesCompleted >= 1 && !state.achievements.firstChallenge) {
    unlockAchievement('firstChallenge');
  }
  
  // Perfect Score: Complete 5 challenges
  if (state.stats.challengesCompleted >= 5 && !state.achievements.perfectScore) {
    unlockAchievement('perfectScore');
  }
  
  // Explorer: Complete 3 different modules
  const completedModules = Object.values(state.progress).filter(Boolean).length;
  if (completedModules >= 3 && !state.achievements.explorer) {
    unlockAchievement('explorer');
  }
  
  // Master: Complete all modules
  if (Object.values(state.progress).every(v => v) && !state.achievements.master) {
    unlockAchievement('master');
  }
}

/**
 * Reset all progress
 * @param {boolean} confirm - Confirmation flag
 */
function resetProgress(confirm = false) {
  if (!confirm) {
    if (typeof window.confirm === 'function') {
      const userConfirm = window.confirm('Are you sure you want to reset all progress? This cannot be undone.');
      if (!userConfirm) return;
    }
  }
  
  // Reset to defaults
  Object.keys(state.progress).forEach(key => state.progress[key] = false);
  Object.keys(state.achievements).forEach(key => state.achievements[key] = false);
  state.stats.challengesCompleted = 0;
  state.stats.lessonsCompleted = 0;
  
  saveState();
  
  if (typeof showNotification === 'function') {
    showNotification('🔄 Progress reset successfully');
  }
  
  // Refresh the display if on home screen
  if (typeof renderHome === 'function') {
    renderHome();
  }
}

/**
 * Show achievements page
 */
function showAchievements() {
  const achievements = [
    { key: 'firstChallenge', icon: '🎯', title: 'First Steps', desc: 'Complete your first challenge' },
    { key: 'perfectScore', icon: '⭐', title: 'Star Student', desc: 'Complete 5 challenges' },
    { key: 'codeExpert', icon: '💻', title: 'Code Expert', desc: 'Use AI feedback feature' },
    { key: 'explorer', icon: '🗺️', title: 'Explorer', desc: 'Try 3 different modules' },
    { key: 'master', icon: '👑', title: 'CSS Master', desc: 'Complete all modules' }
  ];

  const unlockedCount = Object.values(state.achievements).filter(Boolean).length;
  const totalModules = Object.keys(state.progress).length;
  const completedModules = Object.values(state.progress).filter(Boolean).length;

  // Get storage info
  const storageInfo = window.SafeStorage ? window.SafeStorage.getStorageInfo() : { type: 'unknown' };

  document.getElementById('app').innerHTML = `
    <div class="lab-container">
      <h2>🏆 Achievements</h2>

      <div style="background: rgba(102, 126, 234, 0.1); padding: 1.5rem; border-radius: 10px; margin-bottom: 2rem; border-left: 4px solid #667eea;">
        <h3 style="margin: 0 0 0.5rem 0; color: #667eea;">Progress Summary</h3>
        <p style="margin: 0.5rem 0;"><strong>Achievements:</strong> ${unlockedCount} of ${achievements.length} unlocked</p>
        <p style="margin: 0.5rem 0;"><strong>Modules:</strong> ${completedModules} of ${totalModules} completed</p>
        <p style="margin: 0.5rem 0;"><strong>Challenges:</strong> ${state.stats.challengesCompleted} completed</p>
        <p style="margin: 0.5rem 0; font-size: 0.9rem; color: #666;">
          <strong>Storage:</strong> ${storageInfo.type}
          ${storageInfo.usingFallback ? ' (⚠️ progress will not persist)' : ''}
        </p>
      </div>

      <div style="
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
        gap: 1rem;
        margin: 2rem 0;
      ">
        ${achievements.map(a => `
          <div style="
            background: white;
            padding: 1.5rem;
            border-radius: 12px;
            text-align: center;
            transition: all 0.3s ease;
            border: 2px solid ${state.achievements[a.key] ? '#4CAF50' : '#e0e0e0'};
            box-shadow: ${state.achievements[a.key] ? '0 4px 15px rgba(76, 175, 80, 0.3)' : '0 2px 5px rgba(0,0,0,0.1)'};
            ${!state.achievements[a.key] ? 'opacity: 0.5; filter: grayscale(1);' : ''}
          " ${state.achievements[a.key] ? 'aria-label="Achievement unlocked"' : 'aria-label="Achievement locked"'}>
            <div style="font-size: 3rem; margin-bottom: 0.5rem;" aria-hidden="true">${a.icon}</div>
            <h3 style="margin: 0.5rem 0; font-size: 1.1rem; color: #333;">${a.title}</h3>
            <p style="color: #666; font-size: 0.9rem; margin: 0.5rem 0;">${a.desc}</p>
            ${state.achievements[a.key] 
              ? '<p style="color: #4CAF50; font-weight: bold; margin-top: 0.5rem;">✅ Unlocked!</p>' 
              : '<p style="color: #999; margin-top: 0.5rem;">🔒 Locked</p>'}
          </div>
        `).join('')}
      </div>

      <div style="text-align: center; margin-top: 2rem; display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
        <button onclick="renderHome()" class="export-btn" style="background: linear-gradient(45deg, #667eea, #764ba2); color: white; padding: 1rem 2rem;">
          ← Back to Home
        </button>
        <button onclick="resetProgress()" class="export-btn reset-progress-btn" style="background: linear-gradient(45deg, #ff4444, #ff6666); color: white; padding: 1rem 2rem;">
          🔄 Reset Progress
        </button>
      </div>

      ${!storageInfo.available || storageInfo.usingFallback ? `
        <div style="background: rgba(255, 152, 0, 0.1); padding: 1rem; border-radius: 10px; margin-top: 2rem; border-left: 4px solid #FF9800;">
          <strong>⚠️ Storage Notice:</strong> Your browser's localStorage is not available. Progress will not be saved between sessions. 
          Your achievements and progress will reset when you close this page.
        </div>
      ` : ''}
    </div>
  `;
}

/**
 * Export progress data
 * @returns {string} JSON string of current state
 */
function exportProgress() {
  try {
    return JSON.stringify(state, null, 2);
  } catch (e) {
    console.error('Export error:', e);
    return null;
  }
}

/**
 * Import progress data
 * @param {string} jsonString - JSON string to import
 * @returns {boolean} Success status
 */
function importProgress(jsonString) {
  try {
    const imported = JSON.parse(jsonString);
    
    // Validate structure
    if (!imported.progress || !imported.achievements || !imported.stats) {
      throw new Error('Invalid progress data format');
    }
    
    // Merge imported data
    Object.assign(state.progress, imported.progress);
    Object.assign(state.achievements, imported.achievements);
    Object.assign(state.stats, imported.stats);
    
    saveState();
    
    if (typeof showNotification === 'function') {
      showNotification('✅ Progress imported successfully');
    }
    
    return true;
  } catch (e) {
    console.error('Import error:', e);
    if (typeof showNotification === 'function') {
      showNotification('❌ Failed to import progress');
    }
    return false;
  }
}

// Initialize on load
loadState();

// Make functions global
window.state = state;
window.loadState = loadState;
window.saveState = saveState;
window.markComplete = markComplete;
window.unlockAchievement = unlockAchievement;
window.checkAchievements = checkAchievements;
window.showAchievements = showAchievements;
window.resetProgress = resetProgress;
window.exportProgress = exportProgress;
window.importProgress = importProgress;
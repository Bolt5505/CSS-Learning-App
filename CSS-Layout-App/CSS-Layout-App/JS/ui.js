// -------------------------
// Enhanced Home Screen
// -------------------------
function renderHome() {
  const completed = Object.values(state.progress).filter(Boolean).length;
  const total = Object.keys(state.progress).length;
  const percent = Math.round((completed / total) * 100);

  document.getElementById('app').innerHTML = `
    <div class="home">
      <h1>🚀 CSS Layout Learning App</h1>
      <p>Master CSS layouts with interactive tools, AI guidance, and gamification!</p>

      <div class="progress-section" style="background: linear-gradient(135deg, rgba(102, 126, 234, 0.9), rgba(118, 75, 162, 0.9)); backdrop-filter: blur(10px);">
        <h3 style="color: white; font-size: 1.5rem; margin-bottom: 1rem;">
          📊 Your Progress: ${percent}%
        </h3>
        <div class="progress-bar">
          <div id="progressFill" style="width: ${percent}%; position: relative;">
            <span style="position: absolute; right: 10px; top: 50%; transform: translateY(-50%); font-weight: 700; font-size: 0.9rem; color: white;">${percent}%</span>
          </div>
        </div>
        <p style="color: white; margin-top: 1rem; font-size: 1.1rem; text-shadow: 0 2px 4px rgba(0,0,0,0.2);">
          ${completed} of ${total} modules completed | 
          ${state.stats.challengesCompleted} challenges completed
        </p>
      </div>

      <div style="margin-top: 2rem; display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center;">
        <button onclick="showBoxModel()" style="background: linear-gradient(45deg, #667eea, #764ba2); color: white;">📦 Box Model</button>
        <button onclick="showFlexbox()" style="background: linear-gradient(45deg, #9C27B0, #E91E63); color: white;">🔀 Flexbox</button>
        <button onclick="showGrid()" style="background: linear-gradient(45deg, #4CAF50, #8BC34A); color: white;">📊 Grid</button>
        <button onclick="showCanvasBuilder()" style="background: linear-gradient(45deg, #FF6B6B, #FF8E8E); color: white;">🎨 Canvas</button>
        <button onclick="showCodeEditor()" style="background: linear-gradient(45deg, #4ECDC4, #44A08D); color: white;">💻 Editor</button>
        <button onclick="show3DVisualizer()" style="background: linear-gradient(45deg, #F39C12, #F1C40F); color: white;">🎯 3D View</button>
      </div>

      <div style="background: rgba(102, 126, 234, 0.1); padding: 1rem; border-radius: 10px; margin: 2rem auto; max-width: 700px; border-left: 4px solid #667eea; color: #333;">
        <strong style="color: #667eea;">💡 Pro Tip:</strong> Complete all modules to unlock the Master achievement!
        Use keyboard shortcuts: 1-7 for navigation, C to copy CSS, ? for help.
      </div>
    </div>
  `;
}

// Make renderHome global
window.renderHome = renderHome;

// Initialize on page load
window.addEventListener('load', renderHome);

// -------------------------
// Utility Functions
// -------------------------
function showNotification(message) {
  const notification = document.createElement('div');
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    bottom: 30px;
    right: 30px;
    background: linear-gradient(45deg, #4CAF50, #8BC34A);
    color: white;
    padding: 1rem 1.5rem;
    border-radius: 12px;
    font-weight: 600;
    box-shadow: 0 10px 30px rgba(76, 175, 80, 0.4);
    z-index: 10000;
    animation: slideIn 0.3s ease;
  `;
  
  document.body.appendChild(notification);
  
  if (!document.getElementById('notificationStyles')) {
    const style = document.createElement('style');
    style.id = 'notificationStyles';
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
      }
      @keyframes spin {
        to { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
  }
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

function createConfetti() {
  const colors = ['#667eea', '#764ba2', '#4CAF50', '#FF6B6B', '#4ECDC4', '#FFD93D'];
  
  for (let i = 0; i < 50; i++) {
    const confetti = document.createElement('div');
    confetti.style.cssText = `
      position: fixed;
      left: ${Math.random() * 100}%;
      top: -10px;
      width: ${8 + Math.random() * 6}px;
      height: ${8 + Math.random() * 6}px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      opacity: 0.8;
      animation: confettiFall ${2 + Math.random()}s ease-out forwards;
      transform: rotate(${Math.random() * 360}deg);
      z-index: 10001;
      pointer-events: none;
      border-radius: 2px;
    `;
    
    document.body.appendChild(confetti);
    setTimeout(() => confetti.remove(), 3000);
  }
  
  if (!document.getElementById('confettiStyles')) {
    const style = document.createElement('style');
    style.id = 'confettiStyles';
    style.textContent = `
      @keyframes confettiFall {
        0% { transform: translateY(0) rotate(0deg); opacity: 1; }
        100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
}

function celebrateSuccess() {
  createConfetti();
  playSuccessSound();
}

function playSuccessSound() {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    
    notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';
      
      const startTime = audioContext.currentTime + (index * 0.1);
      gainNode.gain.setValueAtTime(0.3, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);
      
      oscillator.start(startTime);
      oscillator.stop(startTime + 0.3);
    });
  } catch (e) {
    console.log('Audio not supported');
  }
}

// Make utility functions global
window.showNotification = showNotification;
window.createConfetti = createConfetti;
window.celebrateSuccess = celebrateSuccess;

// -------------------------
// Export & Copy Functions
// -------------------------
function copyCSS() {
  const cssOutput = 
    document.getElementById('cssOutput') ||
    document.getElementById('flexCssOutput') ||
    document.getElementById('gridCssOutput');
  
  if (!cssOutput) {
    showNotification('❌ No CSS to copy');
    return;
  }
  
  navigator.clipboard.writeText(cssOutput.textContent).then(() => {
    showNotification('✅ CSS copied to clipboard!');
  }).catch(() => {
    showNotification('❌ Failed to copy CSS');
  });
}

function downloadCSS() {
  const cssOutput = 
    document.getElementById('cssOutput') ||
    document.getElementById('flexCssOutput') ||
    document.getElementById('gridCssOutput');
  
  if (!cssOutput) {
    showNotification('❌ No CSS to download');
    return;
  }
  
  const cssText = cssOutput.textContent;
  let filename = 'styles.css';
  if (document.getElementById('cssOutput')) filename = 'box-model.css';
  if (document.getElementById('flexCssOutput')) filename = 'flexbox.css';
  if (document.getElementById('gridCssOutput')) filename = 'grid.css';
  
  const blob = new Blob([cssText], { type: 'text/css' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  
  showNotification('✅ CSS downloaded as ' + filename);
}

window.copyCSS = copyCSS;
window.downloadCSS = downloadCSS;

// -------------------------
// Original Module Functions (Keep your existing ones)
// -------------------------
function showBoxModel() {
  document.getElementById('app').innerHTML = `
    <div class="lab-container">
      <h2>📦 Box Model Lab</h2>

      <div style="background: rgba(102, 126, 234, 0.1); padding: 1rem; border-radius: 10px; margin-bottom: 2rem; border-left: 4px solid #667eea;">
        <strong>Learn:</strong> Adjust padding, margin, and border to see how they affect element size. The box model is fundamental to CSS layout!
      </div>

      <div class="box-model-controls">
        <label>
          <strong>Padding</strong>
          <input type="range" id="paddingSlider" min="0" max="30" value="10">
          <span id="paddingValue">10px</span>
        </label>
        <label>
          <strong>Margin</strong>
          <input type="range" id="marginSlider" min="0" max="30" value="10">
          <span id="marginValue">10px</span>
        </label>
        <label>
          <strong>Border</strong>
          <input type="range" id="borderSlider" min="0" max="10" value="2">
          <span id="borderValue">2px</span>
        </label>
      </div>

      <div class="box-model-preview">
        <div class="box-model-padding">
          <div class="box-model-content">Content</div>
        </div>
      </div>

      <div class="export-actions">
        <button onclick="copyCSS()" class="export-btn copy-btn">
          📋 Copy CSS
        </button>
        <button onclick="downloadCSS()" class="export-btn" style="background: linear-gradient(45deg, #4ECDC4, #44A08D); color: white;">
          💾 Download CSS
        </button>
        <button onclick="markComplete('boxModel')" class="export-btn" style="background: linear-gradient(45deg, #4CAF50, #8BC34A); color: white;">
          ✅ Complete
        </button>
      </div>

      <pre id="cssOutput"></pre>
    </div>
  `;

  if (typeof initBoxModel === 'function') initBoxModel();
}

function showFlexbox() {
  document.getElementById('app').innerHTML = `
    <div class="lab-container">
      <h2>🔀 Flexbox Lab</h2>

      <div style="background: rgba(102, 126, 234, 0.1); padding: 1rem; border-radius: 10px; margin-bottom: 2rem; border-left: 4px solid #667eea;">
        <strong>Learn:</strong> Flexbox is perfect for one-dimensional layouts. Master flex-direction, justify-content, and align-items!
      </div>

      <div class="challenge-panel">
        <div class="challenge-header">
          <h3>🎯 Challenge Mode</h3>
          <button id="newChallengeBtn" class="challenge-btn" type="button">New Challenge</button>
        </div>
        <p class="challenge-subtitle">Match these target settings using the dropdowns:</p>
        <div class="challenge-target">
          <div><strong>Direction:</strong> <span id="targetDirection">—</span></div>
          <div><strong>Justify:</strong> <span id="targetJustify">—</span></div>
          <div><strong>Align:</strong> <span id="targetAlign">—</span></div>
        </div>
        <div id="challengeFeedback" class="challenge-feedback">Click "New Challenge" to start.</div>
      </div>

      <div class="flex-controls">
        <label>
          <strong>Direction</strong>
          <select id="flexDirection">
            <option value="row">Row</option>
            <option value="column">Column</option>
          </select>
        </label>
        <label>
          <strong>Justify</strong>
          <select id="justifyContent">
            <option value="flex-start">Start</option>
            <option value="center">Center</option>
            <option value="space-between">Space Between</option>
          </select>
        </label>
        <label>
          <strong>Align</strong>
          <select id="alignItems">
            <option value="flex-start">Start</option>
            <option value="center">Center</option>
            <option value="flex-end">End</option>
          </select>
        </label>
      </div>

      <div id="flexContainer" class="flex-container">
        <div class="flex-item">1</div>
        <div class="flex-item">2</div>
        <div class="flex-item">3</div>
        <div class="flex-item">4</div>
      </div>

      <div class="export-actions">
        <button onclick="copyCSS()" class="export-btn copy-btn">📋 Copy CSS</button>
        <button onclick="downloadCSS()" class="export-btn" style="background: linear-gradient(45deg, #4ECDC4, #44A08D); color: white;">💾 Download CSS</button>
        <button onclick="markComplete('flexbox')" class="export-btn" style="background: linear-gradient(45deg, #4CAF50, #8BC34A); color: white;">✅ Complete</button>
      </div>

      <pre id="flexCssOutput"></pre>
    </div>
  `;

  if (typeof initFlexbox === 'function') initFlexbox();
}

function showGrid() {
  document.getElementById('app').innerHTML = `
    <div class="lab-container">
      <h2>📊 Grid Lab</h2>

      <div style="background: rgba(102, 126, 234, 0.1); padding: 1rem; border-radius: 10px; margin-bottom: 2rem; border-left: 4px solid #667eea;">
        <strong>Learn:</strong> CSS Grid is powerful for two-dimensional layouts. Control rows, columns, and gaps!
      </div>

      <div class="challenge-panel">
        <div class="challenge-header">
          <h3>🎯 Challenge Mode</h3>
          <button id="newGridChallengeBtn" class="challenge-btn" type="button">New Challenge</button>
        </div>
        <p class="challenge-subtitle">Match these target settings using the controls:</p>
        <div class="challenge-target">
          <div><strong>Columns:</strong> <span id="targetColumns">—</span></div>
          <div><strong>Rows:</strong> <span id="targetRows">—</span></div>
          <div><strong>Gap:</strong> <span id="targetGap">—</span></div>
        </div>
        <div id="gridChallengeFeedback" class="challenge-feedback">Click "New Challenge" to start.</div>
      </div>

      <div class="grid-controls">
        <label>
          <strong>Columns</strong>
          <select id="gridColumns">
            <option value="1">1 Column</option>
            <option value="2" selected>2 Columns</option>
            <option value="3">3 Columns</option>
            <option value="4">4 Columns</option>
          </select>
        </label>
        <label>
          <strong>Rows</strong>
          <select id="gridRows">
            <option value="1">1 Row</option>
            <option value="2" selected>2 Rows</option>
            <option value="3">3 Rows</option>
          </select>
        </label>
        <label>
          <strong>Gap</strong>
          <input type="range" id="gridGap" min="10" max="25" value="15" step="5">
          <span id="gapValue">15px</span>
        </label>
      </div>

      <div id="gridContainer" class="grid-container">
        <div class="grid-item">1</div>
        <div class="grid-item">2</div>
        <div class="grid-item">3</div>
        <div class="grid-item">4</div>
        <div class="grid-item">5</div>
        <div class="grid-item">6</div>
      </div>

      <div class="export-actions">
        <button onclick="copyCSS()" class="export-btn copy-btn">📋 Copy CSS</button>
        <button onclick="downloadCSS()" class="export-btn" style="background: linear-gradient(45deg, #4ECDC4, #44A08D); color: white;">💾 Download CSS</button>
        <button onclick="markComplete('grid')" class="export-btn" style="background: linear-gradient(45deg, #4CAF50, #8BC34A); color: white;">✅ Complete</button>
      </div>

      <pre id="gridCssOutput"></pre>
    </div>
  `;

  if (typeof initGrid === 'function') initGrid();
}

window.showBoxModel = showBoxModel;
window.showFlexbox = showFlexbox;
window.showGrid = showGrid;
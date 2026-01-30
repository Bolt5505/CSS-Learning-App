/**
 * Live Code Editor Module
 * Real-time CSS editor with live preview and AI feedback
 */

function showCodeEditor() {
  document.getElementById('app').innerHTML = `
    <div class="lab-container">
      <h2>💻 Live CSS Editor</h2>

      <div style="background: rgba(102, 126, 234, 0.1); padding: 1rem; border-radius: 10px; margin-bottom: 2rem; border-left: 4px solid #667eea;">
        <strong>Experiment:</strong> Write CSS in the editor and see instant results! Try changing colors, layouts, fonts, and more.
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin: 2rem 0;">
        <div style="background: #1e1e1e; border-radius: 12px; overflow: hidden;">
          <div style="background: #2d2d2d; padding: 0.75rem 1rem; color: white; font-weight: 600; display: flex; justify-content: space-between; align-items: center;">
            <span>CSS Editor</span>
            <button onclick="resetEditorCode()" style="background: rgba(255,255,255,0.1); border: none; color: white; padding: 0.25rem 0.75rem; border-radius: 6px; cursor: pointer; font-size: 0.85rem;">
              Reset
            </button>
          </div>
          <textarea id="codeEditor" spellcheck="false" style="
            width: 100%;
            height: 400px;
            padding: 1rem;
            font-family: 'Courier New', monospace;
            font-size: 14px;
            background: #1e1e1e;
            color: #d4d4d4;
            border: none;
            resize: vertical;
          " aria-label="CSS code editor">.box {
  background: linear-gradient(45deg, #667eea, #764ba2);
  color: white;
  padding: 2rem;
  border-radius: 15px;
  text-align: center;
  font-size: 1.5rem;
  font-weight: bold;
  box-shadow: 0 10px 30px rgba(0,0,0,0.3);
  transition: transform 0.3s ease;
}

.box:hover {
  transform: scale(1.05);
}</textarea>
        </div>
        
        <div style="background: #1e1e1e; border-radius: 12px; overflow: hidden;">
          <div style="background: #2d2d2d; padding: 0.75rem 1rem; color: white; font-weight: 600;">
            Live Preview
          </div>
          <iframe id="livePreview" style="
            width: 100%;
            height: 400px;
            background: white;
            border: none;
          " title="Live CSS preview" sandbox="allow-same-origin"></iframe>
        </div>
      </div>

      <div class="export-actions">
        <button onclick="copyEditorCSS()" class="export-btn copy-btn">
          📋 Copy CSS
        </button>
        <button onclick="downloadEditorCSS()" class="export-btn" style="background: linear-gradient(45deg, #4ECDC4, #44A08D); color: white;">
          💾 Download CSS
        </button>
        <button onclick="getAIFeedback()" class="export-btn" style="background: linear-gradient(45deg, #9C27B0, #E91E63); color: white;">
          🤖 Get AI Feedback
        </button>
        <button onclick="markComplete('editor')" class="export-btn" style="background: linear-gradient(45deg, #4CAF50, #8BC34A); color: white;">
          ✅ Mark Complete
        </button>
      </div>

      <div id="aiFeedbackPanel" style="display: none; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 2rem; border-radius: 15px; margin: 2rem 0;">
        <h3 style="margin-bottom: 1rem; font-size: 1.5rem;">🤖 AI Feedback</h3>
        <div id="aiFeedbackText" style="background: rgba(255, 255, 255, 0.2); padding: 1rem; border-radius: 10px; min-height: 100px; line-height: 1.6;">
        </div>
      </div>
    </div>
  `;

  initCodeEditor();
}

const DEFAULT_CSS = `.box {
  background: linear-gradient(45deg, #667eea, #764ba2);
  color: white;
  padding: 2rem;
  border-radius: 15px;
  text-align: center;
  font-size: 1.5rem;
  font-weight: bold;
  box-shadow: 0 10px 30px rgba(0,0,0,0.3);
  transition: transform 0.3s ease;
}

.box:hover {
  transform: scale(1.05);
}`;

function initCodeEditor() {
  const editor = document.getElementById('codeEditor');
  const preview = document.getElementById('livePreview');

  if (!editor || !preview) {
    console.error('Code Editor: Required elements not found');
    return;
  }

  let updateTimeout;

  /**
   * Update preview with debouncing
   */
  function updatePreview() {
    clearTimeout(updateTimeout);
    updateTimeout = setTimeout(() => {
      try {
        const css = editor.value;
        const html = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              body { 
                margin: 0; 
                padding: 20px; 
                font-family: Arial, sans-serif; 
                background: #f5f5f5;
                display: flex;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
              }
              ${css}
            </style>
          </head>
          <body>
            <div class="box">Hello CSS! 👋</div>
          </body>
          </html>
        `;
        preview.srcdoc = html;
      } catch (e) {
        console.error('Preview update error:', e);
      }
    }, 300);
  }

  // Update on input
  editor.addEventListener('input', updatePreview);

  // Initial preview
  updatePreview();

  // Add keyboard shortcuts
  editor.addEventListener('keydown', (e) => {
    // Tab key for indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      editor.value = editor.value.substring(0, start) + '  ' + editor.value.substring(end);
      editor.selectionStart = editor.selectionEnd = start + 2;
      updatePreview();
    }
    
    // Ctrl/Cmd + S to save
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      downloadEditorCSS();
    }
    
    // Ctrl/Cmd + / for comment toggle
    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
      e.preventDefault();
      toggleComment();
    }
  });

  console.log('Code Editor initialized');
}

/**
 * Toggle CSS comment on selected lines
 */
function toggleComment() {
  const editor = document.getElementById('codeEditor');
  if (!editor) return;

  const start = editor.selectionStart;
  const end = editor.selectionEnd;
  const text = editor.value;
  
  // Get selected text
  const selection = text.substring(start, end);
  
  if (selection.trim().startsWith('/*') && selection.trim().endsWith('*/')) {
    // Uncomment
    const uncommented = selection.replace(/^\/\*\s?/, '').replace(/\s?\*\/$/, '');
    editor.value = text.substring(0, start) + uncommented + text.substring(end);
  } else {
    // Comment
    const commented = '/* ' + selection + ' */';
    editor.value = text.substring(0, start) + commented + text.substring(end);
  }
  
  editor.dispatchEvent(new Event('input'));
}

/**
 * Reset editor to default code
 */
function resetEditorCode() {
  const editor = document.getElementById('codeEditor');
  if (!editor) return;
  
  if (confirm('Reset to default CSS? This will clear your current code.')) {
    editor.value = DEFAULT_CSS;
    editor.dispatchEvent(new Event('input'));
    
    if (typeof showNotification === 'function') {
      showNotification('🔄 Editor reset to default');
    }
  }
}

/**
 * Copy CSS to clipboard
 */
function copyEditorCSS() {
  const editor = document.getElementById('codeEditor');
  if (!editor) return;
  
  navigator.clipboard.writeText(editor.value).then(() => {
    if (typeof showNotification === 'function') {
      showNotification('✅ CSS copied to clipboard!');
    }
  }).catch(() => {
    // Fallback for older browsers
    editor.select();
    try {
      document.execCommand('copy');
      if (typeof showNotification === 'function') {
        showNotification('✅ CSS copied to clipboard!');
      }
    } catch (e) {
      if (typeof showNotification === 'function') {
        showNotification('❌ Copy failed');
      }
    }
  });
}

/**
 * Download CSS as file
 */
function downloadEditorCSS() {
  const editor = document.getElementById('codeEditor');
  if (!editor) return;
  
  const css = editor.value;
  const blob = new Blob([css], { type: 'text/css' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'styles-' + Date.now() + '.css';
  a.click();
  URL.revokeObjectURL(url);
  
  if (typeof showNotification === 'function') {
    showNotification('💾 CSS file downloaded!');
  }
}

/**
 * Get AI feedback on CSS
 */
function getAIFeedback() {
  const panel = document.getElementById('aiFeedbackPanel');
  const feedbackText = document.getElementById('aiFeedbackText');
  const css = document.getElementById('codeEditor').value;

  if (!panel || !feedbackText) return;

  panel.style.display = 'block';
  feedbackText.innerHTML = '<p style="text-align: center;">🤖 Analyzing your CSS...</p>';
  
  // Simulate brief loading
  setTimeout(() => {
    const feedback = analyzeCSS(css);
    feedbackText.innerHTML = `
      <div style="line-height: 1.8;">
        <p style="margin-bottom: 1rem;"><strong>📊 CSS Analysis Results:</strong></p>
        ${feedback}
      </div>
    `;
    
    // Unlock achievement
    if (typeof unlockAchievement === 'function') {
      unlockAchievement('codeExpert');
    }
    
    // Scroll to feedback
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 500);
}

/**
 * Analyze CSS and provide feedback
 * @param {string} css - CSS code to analyze
 * @returns {string} HTML feedback
 */
function analyzeCSS(css) {
  let positives = [];
  let suggestions = [];
  
  // Count lines and properties
  const lines = css.split('\n').filter(l => l.trim()).length;
  const hasGradient = css.includes('linear-gradient') || css.includes('radial-gradient');
  const hasTransition = css.includes('transition');
  const hasShadow = css.includes('box-shadow') || css.includes('text-shadow');
  const hasRadius = css.includes('border-radius');
  const hasHover = css.includes(':hover');
  const hasTransform = css.includes('transform');
  const hasRgba = css.includes('rgba');
  const hasAnimation = css.includes('animation') || css.includes('@keyframes');
  const hasFlexbox = css.includes('flex') || css.includes('display: flex');
  const hasGrid = css.includes('grid') || css.includes('display: grid');
  const hasCustomProps = css.includes('--');
  const hasMediaQuery = css.includes('@media');
  
  // Analyze what's done well
  if (hasGradient) {
    positives.push('✅ Great use of gradients for modern, eye-catching designs');
  }
  if (hasTransition) {
    positives.push('✅ Excellent! Transitions create smooth, professional animations');
  }
  if (hasShadow) {
    positives.push('✅ Nice depth and dimension with shadows');
  }
  if (hasRadius) {
    positives.push('✅ Good use of border-radius for softer, modern edges');
  }
  if (hasHover) {
    positives.push('✅ Interactive hover states enhance user experience');
  }
  if (hasTransform) {
    positives.push('✅ Transform properties create dynamic interactions');
  }
  if (hasRgba) {
    positives.push('✅ Using transparency (rgba) shows advanced understanding');
  }
  if (hasAnimation) {
    positives.push('✅ Animations add life and engagement to your design');
  }
  if (hasFlexbox || hasGrid) {
    positives.push('✅ Modern layout techniques (Flexbox/Grid) for responsive design');
  }
  if (hasCustomProps) {
    positives.push('✅ CSS custom properties (variables) for maintainability');
  }
  if (hasMediaQuery) {
    positives.push('✅ Media queries for responsive, mobile-friendly design');
  }
  
  // Provide suggestions
  if (!hasTransition && hasHover) {
    suggestions.push('💡 Consider adding transitions to make hover effects smoother');
  }
  if (!hasShadow) {
    suggestions.push('💡 Try adding box-shadow for depth (e.g., box-shadow: 0 4px 15px rgba(0,0,0,0.2))');
  }
  if (!hasHover && css.includes('.')) {
    suggestions.push('💡 Add :hover states to make your design more interactive');
  }
  if (!hasFlexbox && !hasGrid) {
    suggestions.push('💡 Modern layouts benefit from Flexbox or Grid systems');
  }
  if (!hasMediaQuery && lines > 20) {
    suggestions.push('💡 Add @media queries for better mobile responsiveness');
  }
  if (!hasCustomProps && lines > 30) {
    suggestions.push('💡 Consider using CSS variables (--var-name) for repeated values');
  }
  if (css.includes('!important')) {
    suggestions.push('⚠️ Try to avoid !important - it makes CSS harder to maintain');
  }
  if (css.match(/[a-f0-9]{6}/gi) && !hasCustomProps) {
    suggestions.push('💡 Consider extracting color values into CSS variables');
  }
  
  // Best practices
  let bestPractices = [
    '📚 Use consistent naming conventions (e.g., BEM: block__element--modifier)',
    '📚 Keep specificity low - avoid overly complex selectors',
    '📚 Group related properties together for better readability',
    '📚 Comment your code to explain "why", not "what"',
    '📚 Mobile-first approach: start with mobile styles, then add desktop @media queries'
  ];
  
  // Build the feedback HTML
  let html = '';
  
  // Stats
  html += `<p style="background: rgba(255,255,255,0.1); padding: 0.75rem; border-radius: 8px; margin-bottom: 1rem;">
    <strong>📈 Stats:</strong> ${lines} lines of CSS analyzed
  </p>`;
  
  if (positives.length > 0) {
    html += '<p style="margin-bottom: 0.5rem;"><strong style="color: #4CAF50;">What\'s Done Well:</strong></p><ul style="margin: 0 0 1rem 1.5rem;">';
    positives.forEach(p => html += `<li style="margin-bottom: 0.3rem;">${p}</li>`);
    html += '</ul>';
  } else {
    html += '<p style="margin-bottom: 1rem; color: #FFD93D;">💡 Your CSS is functional! Try adding some of the suggestions below to make it shine.</p>';
  }
  
  if (suggestions.length > 0) {
    html += '<p style="margin-bottom: 0.5rem;"><strong style="color: #FFD93D;">Suggestions for Improvement:</strong></p><ul style="margin: 0 0 1rem 1.5rem;">';
    suggestions.slice(0, 4).forEach(s => html += `<li style="margin-bottom: 0.3rem;">${s}</li>`);
    html += '</ul>';
  }
  
  html += '<p style="margin-bottom: 0.5rem;"><strong>Best Practices to Consider:</strong></p><ul style="margin: 0 0 0 1.5rem;">';
  bestPractices.slice(0, 3).forEach(bp => html += `<li style="margin-bottom: 0.3rem;">${bp}</li>`);
  html += '</ul>';
  
  html += '<p style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid rgba(255,255,255,0.3); font-style: italic;">Keep experimenting! Every CSS property you master brings you closer to becoming a web design expert. 🚀</p>';
  
  return html;
}

// Make functions globally accessible
window.showCodeEditor = showCodeEditor;
window.copyEditorCSS = copyEditorCSS;
window.downloadEditorCSS = downloadEditorCSS;
window.getAIFeedback = getAIFeedback;
window.resetEditorCode = resetEditorCode;
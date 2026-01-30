/**
 * Canvas Builder Module
 * Interactive box model drawing on HTML5 Canvas
 */

function showCanvasBuilder() {
  document.getElementById('app').innerHTML = `
    <div class="lab-container">
      <h2>🎨 Canvas Box Model Builder</h2>

      <div style="background: rgba(102, 126, 234, 0.1); padding: 1rem; border-radius: 10px; margin-bottom: 2rem; border-left: 4px solid #667eea;">
        <strong>Interactive Canvas:</strong> Click and drag to draw boxes! See the box model visualized in real-time with margin (orange), padding (blue), and content (green).
      </div>

      <div class="box-model-controls">
        <label>
          <strong>Margin</strong>
          <input type="range" id="canvasMargin" min="0" max="30" value="10" aria-label="Canvas margin size">
          <span id="canvasMarginValue">10px</span>
        </label>
        <label>
          <strong>Padding</strong>
          <input type="range" id="canvasPadding" min="0" max="30" value="10" aria-label="Canvas padding size">
          <span id="canvasPaddingValue">10px</span>
        </label>
        <label>
          <strong>Border</strong>
          <input type="range" id="canvasBorder" min="1" max="10" value="2" aria-label="Canvas border width">
          <span id="canvasBorderValue">2px</span>
        </label>
      </div>

      <div style="text-align: center; margin: 2rem 0;">
        <canvas id="boxModelCanvas" width="800" height="500" 
          style="
            border: 2px solid #667eea;
            border-radius: 10px;
            background: white;
            cursor: crosshair;
            max-width: 100%;
            display: block;
            margin: 0 auto;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
          "
          role="img"
          aria-label="Interactive canvas for drawing box models">
        </canvas>
      </div>

      <div class="export-actions">
        <button onclick="clearCanvas()" class="export-btn" style="background: linear-gradient(45deg, #ff4444, #ff6666); color: white;">
          🗑️ Clear Canvas
        </button>
        <button onclick="saveCanvasImage()" class="export-btn" style="background: linear-gradient(45deg, #4ECDC4, #44A08D); color: white;">
          💾 Save Image
        </button>
        <button onclick="markComplete('canvas')" class="export-btn" style="background: linear-gradient(45deg, #4CAF50, #8BC34A); color: white;">
          ✅ Mark Complete
        </button>
      </div>

      <div style="background: rgba(102, 126, 234, 0.1); padding: 1rem; border-radius: 10px; margin-top: 2rem;">
        <strong>Legend:</strong> 🟧 Orange = Margin | 🔵 Blue = Padding | 🟢 Green = Content
      </div>
    </div>
  `;

  initCanvas();
}

function initCanvas() {
  const canvas = document.getElementById('boxModelCanvas');
  if (!canvas) {
    console.error('Canvas element not found');
    return;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    console.error('Canvas 2D context not available');
    return;
  }

  let isDrawing = false;
  let startX = 0;
  let startY = 0;
  let margin = 10;
  let padding = 10;
  let border = 2;

  const marginSlider = document.getElementById('canvasMargin');
  const paddingSlider = document.getElementById('canvasPadding');
  const borderSlider = document.getElementById('canvasBorder');

  // Update slider values
  if (marginSlider) {
    marginSlider.addEventListener('input', () => {
      margin = parseInt(marginSlider.value);
      document.getElementById('canvasMarginValue').textContent = margin + 'px';
    });
  }

  if (paddingSlider) {
    paddingSlider.addEventListener('input', () => {
      padding = parseInt(paddingSlider.value);
      document.getElementById('canvasPaddingValue').textContent = padding + 'px';
    });
  }

  if (borderSlider) {
    borderSlider.addEventListener('input', () => {
      border = parseInt(borderSlider.value);
      document.getElementById('canvasBorderValue').textContent = border + 'px';
    });
  }

  /**
   * Get canvas coordinates from mouse event
   */
  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  /**
   * Mouse down handler
   */
  function handleMouseDown(e) {
    const coords = getCanvasCoords(e);
    startX = coords.x;
    startY = coords.y;
    isDrawing = true;
    canvas.style.cursor = 'crosshair';
  }

  /**
   * Mouse move handler
   */
  function handleMouseMove(e) {
    if (!isDrawing) return;
    
    const coords = getCanvasCoords(e);
    const currentX = coords.x;
    const currentY = coords.y;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBoxModel(startX, startY, currentX - startX, currentY - startY);
  }

  /**
   * Mouse up handler
   */
  function handleMouseUp() {
    isDrawing = false;
    canvas.style.cursor = 'crosshair';
  }

  /**
   * Mouse leave handler
   */
  function handleMouseLeave() {
    if (isDrawing) {
      isDrawing = false;
      canvas.style.cursor = 'crosshair';
    }
  }

  // Mouse events
  canvas.addEventListener('mousedown', handleMouseDown);
  canvas.addEventListener('mousemove', handleMouseMove);
  canvas.addEventListener('mouseup', handleMouseUp);
  canvas.addEventListener('mouseleave', handleMouseLeave);

  // Touch support for mobile
  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleMouseDown(touch);
  });

  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleMouseMove(touch);
  });

  canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    handleMouseUp();
  });

  /**
   * Draw box model on canvas
   */
  function drawBoxModel(x, y, width, height) {
    // Handle negative dimensions
    if (width < 0) { 
      x += width; 
      width = -width; 
    }
    if (height < 0) { 
      y += height; 
      height = -height; 
    }

    // Minimum size
    if (width < 20 || height < 20) return;

    // Ensure box fits in canvas
    const maxSize = Math.min(canvas.width, canvas.height) - 40;
    if (width > maxSize) width = maxSize;
    if (height > maxSize) height = maxSize;

    // Margin layer (orange)
    ctx.fillStyle = 'rgba(255, 152, 0, 0.3)';
    ctx.fillRect(x, y, width, height);

    // Border area (solid orange)
    if (margin * 2 < width && margin * 2 < height) {
      ctx.fillStyle = '#FF9800';
      ctx.fillRect(
        x + margin, 
        y + margin, 
        width - margin * 2, 
        height - margin * 2
      );
    }

    // Padding layer (blue)
    if ((margin + border) * 2 < width && (margin + border) * 2 < height) {
      ctx.fillStyle = 'rgba(33, 150, 243, 0.4)';
      ctx.fillRect(
        x + margin + border, 
        y + margin + border, 
        width - (margin + border) * 2, 
        height - (margin + border) * 2
      );
    }

    // Content layer (green)
    if ((margin + border + padding) * 2 < width && 
        (margin + border + padding) * 2 < height) {
      ctx.fillStyle = '#4CAF50';
      ctx.fillRect(
        x + margin + border + padding, 
        y + margin + border + padding,
        width - (margin + border + padding) * 2, 
        height - (margin + border + padding) * 2
      );
    }

    // Labels with better positioning
    ctx.fillStyle = '#000';
    ctx.font = 'bold 12px Arial';
    
    // Margin label
    if (width > 80 && height > 40) {
      ctx.fillText('MARGIN', x + 5, y + 15);
    }
    
    // Padding label
    if (margin + border > 10 && width > 150 && height > 80) {
      ctx.fillText('PADDING', x + margin + border + 5, y + margin + border + 15);
    }
    
    // Content label
    if (margin + border + padding > 20 && width > 200 && height > 120) {
      ctx.fillText('CONTENT', 
        x + margin + border + padding + 5, 
        y + margin + border + padding + 20
      );
    }
  }

  /**
   * Clear canvas
   */
  window.clearCanvas = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (typeof showNotification === 'function') {
      showNotification('🗑️ Canvas cleared!');
    }
  };

  /**
   * Save canvas as image
   */
  window.saveCanvasImage = () => {
    try {
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'box-model-' + Date.now() + '.png';
        a.click();
        URL.revokeObjectURL(url);
        
        if (typeof showNotification === 'function') {
          showNotification('💾 Canvas saved as image!');
        }
      });
    } catch (e) {
      console.error('Failed to save canvas:', e);
      if (typeof showNotification === 'function') {
        showNotification('❌ Failed to save image');
      }
    }
  };

  console.log('Canvas Builder initialized');
}

// Make function globally accessible
window.showCanvasBuilder = showCanvasBuilder;
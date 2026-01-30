/**
 * Box Model Lab Module
 * Interactive demonstration of CSS box model (margin, padding, border)
 */

function initBoxModel() {
  // Get DOM elements
  const paddingSlider = document.getElementById('paddingSlider');
  const marginSlider = document.getElementById('marginSlider');
  const borderSlider = document.getElementById('borderSlider');
  const cssOutput = document.getElementById('cssOutput');

  // Validate elements exist
  if (!paddingSlider || !marginSlider || !borderSlider || !cssOutput) {
    console.error('Box Model: Required elements not found');
    return;
  }

  /**
   * Update box model preview and CSS output
   */
  function updateBoxModel() {
    const padding = paddingSlider.value + 'px';
    const margin = marginSlider.value + 'px';
    const borderWidth = borderSlider.value + 'px';

    // Update preview box
    const preview = document.querySelector('.box-model-preview');
    if (preview) {
      preview.style.margin = margin;
      preview.style.borderWidth = borderWidth;
    }

    const paddingLayer = document.querySelector('.box-model-padding');
    if (paddingLayer) {
      paddingLayer.style.margin = padding;
    }

    // Update the numeric display next to labels
    const paddingValue = document.getElementById('paddingValue');
    const marginValue = document.getElementById('marginValue');
    const borderValue = document.getElementById('borderValue');

    if (paddingValue) paddingValue.textContent = padding;
    if (marginValue) marginValue.textContent = margin;
    if (borderValue) borderValue.textContent = borderWidth;

    // Update CSS output
    cssOutput.textContent = `
.box-model-preview {
  margin: ${margin};
  border: ${borderWidth} solid #FF9800;
}

.box-model-padding {
  margin: ${padding};
}
    `.trim();
  }

  /**
   * Debounce function to limit update frequency
   * @param {Function} func - Function to debounce
   * @param {number} wait - Wait time in milliseconds
   * @returns {Function} Debounced function
   */
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Create debounced version for performance
  const debouncedUpdate = debounce(updateBoxModel, 50);

  // Event listeners - use 'input' for real-time updates, debounced
  paddingSlider.addEventListener('input', debouncedUpdate);
  marginSlider.addEventListener('input', debouncedUpdate);
  borderSlider.addEventListener('input', debouncedUpdate);

  // Also update on 'change' for final value (accessibility)
  paddingSlider.addEventListener('change', updateBoxModel);
  marginSlider.addEventListener('change', updateBoxModel);
  borderSlider.addEventListener('change', updateBoxModel);

  // Add keyboard support for fine control
  [paddingSlider, marginSlider, borderSlider].forEach(slider => {
    slider.addEventListener('keydown', (e) => {
      // Allow arrow keys for fine control
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || 
          e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        // Let default behavior handle it, then update
        setTimeout(updateBoxModel, 0);
      }
    });
  });

  // Initial render
  updateBoxModel();

  console.log('Box Model Lab initialized');
}

// Make function globally accessible
window.initBoxModel = initBoxModel;
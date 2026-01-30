/**
 * 3D Box Model Visualizer Module
 * Interactive 3D visualization using Three.js
 * Shows box model layers (content, padding, border, margin) in 3D space
 */

// Global Three.js objects
let scene, camera, renderer, contentBox, paddingBox, marginBox;
let animationId = null;

/**
 * Show 3D Visualizer page
 */
function show3DVisualizer() {
  document.getElementById('app').innerHTML = `
    <div class="lab-container">
      <h2>🎯 3D Box Model Visualizer</h2>

      <div style="background: rgba(102, 126, 234, 0.1); padding: 1rem; border-radius: 10px; margin-bottom: 2rem; border-left: 4px solid #667eea;">
        <strong>Interactive 3D:</strong> Rotate and zoom to see the box model in three dimensions! Use your mouse to interact with the 3D scene.
      </div>

      <div class="box-model-controls">
        <label>
          <strong>Content Size</strong>
          <input type="range" id="contentSize" min="50" max="200" value="100" aria-label="Content box size">
          <span id="contentSizeValue">100</span>
        </label>
        <label>
          <strong>Padding</strong>
          <input type="range" id="padding3D" min="5" max="50" value="20" aria-label="Padding thickness">
          <span id="padding3DValue">20</span>
        </label>
        <label>
          <strong>Margin</strong>
          <input type="range" id="margin3D" min="5" max="80" value="30" aria-label="Margin thickness">
          <span id="margin3DValue">30</span>
        </label>
      </div>

      <div id="threeDContainer" style="
        width: 100%;
        height: 500px;
        border-radius: 15px;
        overflow: hidden;
        background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
        margin: 2rem 0;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        position: relative;
      " role="img" aria-label="3D box model visualization"></div>

      <div class="export-actions">
        <button onclick="reset3DView()" class="export-btn" style="background: linear-gradient(45deg, #667eea, #764ba2); color: white;">
          🔄 Reset View
        </button>
        <button onclick="toggleAutoRotate()" class="export-btn" id="autoRotateBtn" style="background: linear-gradient(45deg, #FF6B6B, #FF8E8E); color: white;">
          🔁 Auto Rotate: OFF
        </button>
        <button onclick="markComplete('visualizer')" class="export-btn" style="background: linear-gradient(45deg, #4CAF50, #8BC34A); color: white;">
          ✅ Mark Complete
        </button>
      </div>

      <div style="background: rgba(102, 126, 234, 0.1); padding: 1rem; border-radius: 10px; margin-top: 2rem;">
        <strong>Controls:</strong> 
        <ul style="margin: 0.5rem 0 0 1.5rem; line-height: 1.8;">
          <li><strong>Rotate:</strong> Click and drag</li>
          <li><strong>Zoom:</strong> Mouse wheel or scroll</li>
          <li><strong>Auto Rotate:</strong> Click the button above</li>
        </ul>
        <p style="margin-top: 1rem;">
          <strong>Legend:</strong> 🟢 Green = Content | 🔵 Blue = Padding | 🟧 Orange = Margin
        </p>
      </div>
    </div>
  `;

  init3DVisualizer();
}

/**
 * Initialize Three.js 3D scene
 */
function init3DVisualizer() {
  const container = document.getElementById('threeDContainer');
  
  if (!container) {
    console.error('3D container not found');
    return;
  }

  // Check if Three.js is loaded
  if (typeof THREE === 'undefined') {
    console.error('Three.js not loaded');
    container.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: center; height: 100%; color: white; text-align: center; padding: 2rem;">
        <div>
          <p style="font-size: 1.5rem; margin-bottom: 1rem;">⚠️ 3D Library Not Loaded</p>
          <p>Please refresh the page to load the 3D visualization.</p>
        </div>
      </div>
    `;
    return;
  }

  // Clean up any existing renderer
  if (renderer) {
    cleanup3DScene();
  }

  // Create scene
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a1a1a);

  // Create camera
  const aspect = container.clientWidth / 500;
  camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
  camera.position.set(200, 200, 200);
  camera.lookAt(0, 0, 0);

  // Create renderer
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, 500);
  renderer.setPixelRatio(window.devicePixelRatio);
  container.appendChild(renderer.domElement);

  // Add lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);
  
  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(100, 100, 100);
  scene.add(directionalLight);

  const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.4);
  directionalLight2.position.set(-100, -100, -100);
  scene.add(directionalLight2);

  // Create initial boxes
  createBoxes();

  // Set up mouse/touch controls
  setupControls(container);

  // Set up slider controls
  const contentSizeSlider = document.getElementById('contentSize');
  const padding3DSlider = document.getElementById('padding3D');
  const margin3DSlider = document.getElementById('margin3D');

  if (contentSizeSlider) contentSizeSlider.addEventListener('input', updateBoxes);
  if (padding3DSlider) padding3DSlider.addEventListener('input', updateBoxes);
  if (margin3DSlider) margin3DSlider.addEventListener('input', updateBoxes);

  // Handle window resize
  window.addEventListener('resize', handle3DResize);

  // Start animation loop
  animate();

  console.log('3D Visualizer initialized');
}

/**
 * Create 3D box geometries
 */
function createBoxes() {
  const contentSize = 100;
  const padding = 20;
  const margin = 30;

  // Content box (Green - solid)
  const contentGeometry = new THREE.BoxGeometry(contentSize, contentSize, contentSize);
  const contentMaterial = new THREE.MeshPhongMaterial({ 
    color: 0x4CAF50, 
    transparent: true, 
    opacity: 0.9,
    shininess: 30
  });
  contentBox = new THREE.Mesh(contentGeometry, contentMaterial);
  scene.add(contentBox);

  // Padding box (Blue - wireframe)
  const paddingSize = contentSize + padding * 2;
  const paddingGeometry = new THREE.BoxGeometry(paddingSize, paddingSize, paddingSize);
  const paddingMaterial = new THREE.MeshPhongMaterial({ 
    color: 0x2196F3, 
    transparent: true, 
    opacity: 0.5,
    wireframe: true,
    wireframeLinewidth: 2
  });
  paddingBox = new THREE.Mesh(paddingGeometry, paddingMaterial);
  scene.add(paddingBox);

  // Margin box (Orange - wireframe)
  const marginSize = paddingSize + margin * 2;
  const marginGeometry = new THREE.BoxGeometry(marginSize, marginSize, marginSize);
  const marginMaterial = new THREE.MeshPhongMaterial({ 
    color: 0xFF9800, 
    transparent: true, 
    opacity: 0.4,
    wireframe: true,
    wireframeLinewidth: 2
  });
  marginBox = new THREE.Mesh(marginGeometry, marginMaterial);
  scene.add(marginBox);
}

/**
 * Update box sizes based on slider values
 */
function updateBoxes() {
  const contentSize = parseInt(document.getElementById('contentSize').value);
  const padding = parseInt(document.getElementById('padding3D').value);
  const margin = parseInt(document.getElementById('margin3D').value);

  // Update display values
  document.getElementById('contentSizeValue').textContent = contentSize;
  document.getElementById('padding3DValue').textContent = padding;
  document.getElementById('margin3DValue').textContent = margin;

  // Remove old boxes
  if (contentBox) scene.remove(contentBox);
  if (paddingBox) scene.remove(paddingBox);
  if (marginBox) scene.remove(marginBox);

  // Dispose of old geometries and materials
  if (contentBox) {
    contentBox.geometry.dispose();
    contentBox.material.dispose();
  }
  if (paddingBox) {
    paddingBox.geometry.dispose();
    paddingBox.material.dispose();
  }
  if (marginBox) {
    marginBox.geometry.dispose();
    marginBox.material.dispose();
  }

  // Create new Content box
  const contentGeometry = new THREE.BoxGeometry(contentSize, contentSize, contentSize);
  const contentMaterial = new THREE.MeshPhongMaterial({ 
    color: 0x4CAF50, 
    transparent: true, 
    opacity: 0.9,
    shininess: 30
  });
  contentBox = new THREE.Mesh(contentGeometry, contentMaterial);
  scene.add(contentBox);

  // Create new Padding box
  const paddingSize = contentSize + padding * 2;
  const paddingGeometry = new THREE.BoxGeometry(paddingSize, paddingSize, paddingSize);
  const paddingMaterial = new THREE.MeshPhongMaterial({ 
    color: 0x2196F3, 
    transparent: true, 
    opacity: 0.5,
    wireframe: true,
    wireframeLinewidth: 2
  });
  paddingBox = new THREE.Mesh(paddingGeometry, paddingMaterial);
  scene.add(paddingBox);

  // Create new Margin box
  const marginSize = paddingSize + margin * 2;
  const marginGeometry = new THREE.BoxGeometry(marginSize, marginSize, marginSize);
  const marginMaterial = new THREE.MeshPhongMaterial({ 
    color: 0xFF9800, 
    transparent: true, 
    opacity: 0.4,
    wireframe: true,
    wireframeLinewidth: 2
  });
  marginBox = new THREE.Mesh(marginGeometry, marginMaterial);
  scene.add(marginBox);
}

/**
 * Set up mouse and touch controls
 */
function setupControls(container) {
  let isDragging = false;
  let previousMousePosition = { x: 0, y: 0 };
  let autoRotate = false;

  // Mouse events
  container.addEventListener('mousedown', (e) => {
    isDragging = true;
    autoRotate = false;
    updateAutoRotateButton();
  });

  container.addEventListener('mouseup', () => {
    isDragging = false;
  });

  container.addEventListener('mousemove', (e) => {
    if (isDragging && scene) {
      const deltaX = e.offsetX - previousMousePosition.x;
      const deltaY = e.offsetY - previousMousePosition.y;
      
      scene.rotation.y += deltaX * 0.01;
      scene.rotation.x += deltaY * 0.01;
      
      // Limit X rotation to prevent flipping
      scene.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, scene.rotation.x));
    }
    previousMousePosition = { x: e.offsetX, y: e.offsetY };
  });

  container.addEventListener('mouseleave', () => {
    isDragging = false;
  });

  // Zoom with mouse wheel
  container.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (camera) {
      camera.position.z += e.deltaY * 0.1;
      camera.position.z = Math.max(150, Math.min(600, camera.position.z));
    }
  }, { passive: false });

  // Touch events for mobile
  let touchStartX = 0;
  let touchStartY = 0;

  container.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      isDragging = true;
      autoRotate = false;
      updateAutoRotateButton();
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }
  });

  container.addEventListener('touchmove', (e) => {
    if (isDragging && e.touches.length === 1 && scene) {
      const deltaX = e.touches[0].clientX - touchStartX;
      const deltaY = e.touches[0].clientY - touchStartY;
      
      scene.rotation.y += deltaX * 0.01;
      scene.rotation.x += deltaY * 0.01;
      
      scene.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, scene.rotation.x));
      
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }
  });

  container.addEventListener('touchend', () => {
    isDragging = false;
  });

  // Store auto-rotate state
  window.visualizer3DAutoRotate = autoRotate;
}

/**
 * Animation loop
 */
function animate() {
  animationId = requestAnimationFrame(animate);
  
  if (renderer && scene && camera) {
    // Auto-rotate if enabled
    if (window.visualizer3DAutoRotate) {
      scene.rotation.y += 0.005;
    }
    
    renderer.render(scene, camera);
  }
}

/**
 * Reset camera and scene to default position
 */
function reset3DView() {
  if (scene && camera) {
    scene.rotation.set(0, 0, 0);
    camera.position.set(200, 200, 200);
    camera.lookAt(0, 0, 0);
    
    window.visualizer3DAutoRotate = false;
    updateAutoRotateButton();
    
    if (typeof showNotification === 'function') {
      showNotification('🔄 View reset!');
    }
  }
}

/**
 * Toggle auto-rotation
 */
function toggleAutoRotate() {
  window.visualizer3DAutoRotate = !window.visualizer3DAutoRotate;
  updateAutoRotateButton();
  
  if (typeof showNotification === 'function') {
    showNotification(window.visualizer3DAutoRotate ? '🔁 Auto-rotate enabled' : '⏸️ Auto-rotate disabled');
  }
}

/**
 * Update auto-rotate button text
 */
function updateAutoRotateButton() {
  const btn = document.getElementById('autoRotateBtn');
  if (btn) {
    btn.textContent = window.visualizer3DAutoRotate ? '🔁 Auto Rotate: ON' : '🔁 Auto Rotate: OFF';
  }
}

/**
 * Handle window resize
 */
function handle3DResize() {
  const container = document.getElementById('threeDContainer');
  if (container && camera && renderer) {
    const width = container.clientWidth;
    const height = 500;
    
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }
}

/**
 * Clean up Three.js scene
 */
function cleanup3DScene() {
  // Cancel animation
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  // Remove event listener
  window.removeEventListener('resize', handle3DResize);

  // Dispose of objects
  if (contentBox) {
    contentBox.geometry.dispose();
    contentBox.material.dispose();
    scene.remove(contentBox);
  }
  if (paddingBox) {
    paddingBox.geometry.dispose();
    paddingBox.material.dispose();
    scene.remove(paddingBox);
  }
  if (marginBox) {
    marginBox.geometry.dispose();
    marginBox.material.dispose();
    scene.remove(marginBox);
  }

  // Dispose of renderer
  if (renderer) {
    renderer.dispose();
    const container = document.getElementById('threeDContainer');
    if (container && renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  }

  // Clear references
  scene = null;
  camera = null;
  renderer = null;
  contentBox = null;
  paddingBox = null;
  marginBox = null;
}

// Make functions globally accessible
window.show3DVisualizer = show3DVisualizer;
window.reset3DView = reset3DView;
window.toggleAutoRotate = toggleAutoRotate;

// Clean up when navigating away
window.addEventListener('beforeunload', cleanup3DScene);
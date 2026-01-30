/**
 * Safe Storage Utility
 * Provides localStorage with graceful fallback to in-memory storage
 * Handles quota exceeded errors and storage availability issues
 */

const SafeStorage = (function() {
  let memoryStorage = {};
  let useMemoryFallback = false;

  /**
   * Test if localStorage is available and working
   */
  function testLocalStorage() {
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      console.warn('localStorage not available, using memory fallback:', e.message);
      return false;
    }
  }

  // Initialize: check if localStorage works
  const isLocalStorageAvailable = testLocalStorage();

  /**
   * Get item from storage
   * @param {string} key - Storage key
   * @returns {string|null} Stored value or null
   */
  function getItem(key) {
    if (!key) return null;

    try {
      if (isLocalStorageAvailable && !useMemoryFallback) {
        return localStorage.getItem(key);
      } else {
        return memoryStorage[key] !== undefined ? memoryStorage[key] : null;
      }
    } catch (e) {
      console.warn(`Error getting item "${key}":`, e.message);
      // Fall back to memory storage
      useMemoryFallback = true;
      return memoryStorage[key] !== undefined ? memoryStorage[key] : null;
    }
  }

  /**
   * Set item in storage
   * @param {string} key - Storage key
   * @param {string} value - Value to store
   * @returns {boolean} Success status
   */
  function setItem(key, value) {
    if (!key) return false;

    try {
      if (isLocalStorageAvailable && !useMemoryFallback) {
        localStorage.setItem(key, value);
        // Also store in memory as backup
        memoryStorage[key] = value;
        return true;
      } else {
        memoryStorage[key] = value;
        return true;
      }
    } catch (e) {
      console.warn(`Error setting item "${key}":`, e.message);
      
      // If quota exceeded, try to clear old data
      if (e.name === 'QuotaExceededError') {
        console.warn('Storage quota exceeded, attempting cleanup...');
        try {
          // Clear all except current key
          const currentValue = value;
          if (isLocalStorageAvailable) {
            localStorage.clear();
            localStorage.setItem(key, currentValue);
          }
          memoryStorage = { [key]: currentValue };
          return true;
        } catch (cleanupError) {
          console.error('Cleanup failed:', cleanupError.message);
        }
      }
      
      // Fall back to memory storage
      useMemoryFallback = true;
      memoryStorage[key] = value;
      return true;
    }
  }

  /**
   * Remove item from storage
   * @param {string} key - Storage key
   * @returns {boolean} Success status
   */
  function removeItem(key) {
    if (!key) return false;

    try {
      if (isLocalStorageAvailable && !useMemoryFallback) {
        localStorage.removeItem(key);
      }
      delete memoryStorage[key];
      return true;
    } catch (e) {
      console.warn(`Error removing item "${key}":`, e.message);
      delete memoryStorage[key];
      return true;
    }
  }

  /**
   * Clear all storage
   * @returns {boolean} Success status
   */
  function clear() {
    try {
      if (isLocalStorageAvailable && !useMemoryFallback) {
        localStorage.clear();
      }
      memoryStorage = {};
      return true;
    } catch (e) {
      console.warn('Error clearing storage:', e.message);
      memoryStorage = {};
      return true;
    }
  }

  /**
   * Get number of items in storage
   * @returns {number} Item count
   */
  function length() {
    try {
      if (isLocalStorageAvailable && !useMemoryFallback) {
        return localStorage.length;
      } else {
        return Object.keys(memoryStorage).length;
      }
    } catch (e) {
      return Object.keys(memoryStorage).length;
    }
  }

  /**
   * Get key at specific index
   * @param {number} index - Index
   * @returns {string|null} Key or null
   */
  function key(index) {
    try {
      if (isLocalStorageAvailable && !useMemoryFallback) {
        return localStorage.key(index);
      } else {
        const keys = Object.keys(memoryStorage);
        return keys[index] !== undefined ? keys[index] : null;
      }
    } catch (e) {
      const keys = Object.keys(memoryStorage);
      return keys[index] !== undefined ? keys[index] : null;
    }
  }

  /**
   * Check if storage is using memory fallback
   * @returns {boolean} True if using memory fallback
   */
  function isUsingMemoryFallback() {
    return useMemoryFallback || !isLocalStorageAvailable;
  }

  /**
   * Get storage type information
   * @returns {object} Storage info
   */
  function getStorageInfo() {
    return {
      available: isLocalStorageAvailable,
      usingFallback: useMemoryFallback,
      type: (isLocalStorageAvailable && !useMemoryFallback) ? 'localStorage' : 'memory',
      itemCount: length()
    };
  }

  // Public API
  return {
    getItem,
    setItem,
    removeItem,
    clear,
    length,
    key,
    isUsingMemoryFallback,
    getStorageInfo
  };
})();

// Make globally accessible
window.SafeStorage = SafeStorage;

// Show storage status on load
console.log('Storage initialized:', SafeStorage.getStorageInfo());
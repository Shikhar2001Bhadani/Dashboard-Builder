// Widget state persistence utilities
const STORAGE_KEY = 'dashboard_widgets_state';
const STORAGE_VERSION = '1.0';

// Local storage wrapper with error handling
class StorageManager {
  constructor(key = STORAGE_KEY) {
    this.key = key;
    this.isAvailable = this.checkStorageAvailability();
  }

  checkStorageAvailability() {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      console.warn('LocalStorage not available:', e);
      return false;
    }
  }

  get(defaultValue = null) {
    if (!this.isAvailable) return defaultValue;
    
    try {
      const item = localStorage.getItem(this.key);
      if (!item) return defaultValue;
      
      const parsed = JSON.parse(item);
      
      // Check version compatibility
      if (parsed.version !== STORAGE_VERSION) {
        console.warn('Storage version mismatch, clearing data');
        this.clear();
        return defaultValue;
      }
      
      return parsed.data;
    } catch (error) {
      console.error('Error reading from storage:', error);
      return defaultValue;
    }
  }

  set(data) {
    if (!this.isAvailable) return false;
    
    try {
      const item = {
        version: STORAGE_VERSION,
        timestamp: Date.now(),
        data
      };
      localStorage.setItem(this.key, JSON.stringify(item));
      return true;
    } catch (error) {
      console.error('Error writing to storage:', error);
      return false;
    }
  }

  clear() {
    if (!this.isAvailable) return;
    
    try {
      localStorage.removeItem(this.key);
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  }

  getSize() {
    if (!this.isAvailable) return 0;
    
    try {
      const item = localStorage.getItem(this.key);
      return item ? new Blob([item]).size : 0;
    } catch (error) {
      return 0;
    }
  }
}

// Widget state persistence manager
export class WidgetPersistenceManager {
  constructor() {
    this.storage = new StorageManager();
    this.pendingUpdates = new Map();
    this.saveTimeout = null;
    this.maxPendingUpdates = 50;
    this.saveDelay = 1000; // 1 second debounce
  }

  // Load all widget states from storage
  loadWidgetStates() {
    const stored = this.storage.get({});
    const states = {};
    
    // Convert stored data back to widget states
    Object.entries(stored).forEach(([widgetId, state]) => {
      if (this.isValidWidgetState(state)) {
        states[widgetId] = {
          ...state,
          // Ensure timestamps are Date objects
          lastModified: state.lastModified ? new Date(state.lastModified) : new Date(),
          lastUpdated: state.lastUpdated ? new Date(state.lastUpdated) : null
        };
      }
    });
    
    return states;
  }

  // Save widget state (debounced)
  saveWidgetState(widgetId, state) {
    if (!widgetId || !state) return;
    
    // Add to pending updates
    this.pendingUpdates.set(widgetId, {
      ...state,
      lastModified: new Date().toISOString()
    });
    
    // Limit pending updates to prevent memory issues
    if (this.pendingUpdates.size > this.maxPendingUpdates) {
      const firstKey = this.pendingUpdates.keys().next().value;
      this.pendingUpdates.delete(firstKey);
    }
    
    // Debounce the actual save
    this.debouncedSave();
  }

  // Immediate save (bypass debouncing)
  saveWidgetStateImmediate(widgetId, state) {
    if (!widgetId || !state) return;
    
    this.pendingUpdates.set(widgetId, {
      ...state,
      lastModified: new Date().toISOString()
    });
    
    this.flushPendingUpdates();
  }

  // Save all widget states
  saveAllWidgetStates(widgets) {
    const states = {};
    
    widgets.forEach(widget => {
      if (widget.id && this.isValidWidgetState(widget)) {
        states[widget.id] = {
          ...widget,
          lastModified: new Date().toISOString()
        };
      }
    });
    
    return this.storage.set(states);
  }

  // Delete widget state
  deleteWidgetState(widgetId) {
    const stored = this.storage.get({});
    delete stored[widgetId];
    this.storage.set(stored);
    
    // Remove from pending updates
    this.pendingUpdates.delete(widgetId);
  }

  // Debounced save implementation
  debouncedSave() {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
    }
    
    this.saveTimeout = setTimeout(() => {
      this.flushPendingUpdates();
    }, this.saveDelay);
  }

  // Flush all pending updates to storage
  flushPendingUpdates() {
    if (this.pendingUpdates.size === 0) return;
    
    try {
      const stored = this.storage.get({});
      
      // Merge pending updates
      this.pendingUpdates.forEach((state, widgetId) => {
        stored[widgetId] = state;
      });
      
      // Save to storage
      const success = this.storage.set(stored);
      
      if (success) {
        this.pendingUpdates.clear();
      }
      
      return success;
    } catch (error) {
      console.error('Error flushing pending updates:', error);
      return false;
    }
  }

  // Validate widget state structure
  isValidWidgetState(state) {
    return (
      state &&
      typeof state === 'object' &&
      typeof state.id === 'string' &&
      typeof state.type === 'string'
    );
  }

  // Get storage statistics
  getStorageStats() {
    return {
      isAvailable: this.storage.isAvailable,
      size: this.storage.getSize(),
      pendingUpdates: this.pendingUpdates.size,
      version: STORAGE_VERSION
    };
  }

  // Clear all stored data
  clearAllData() {
    this.storage.clear();
    this.pendingUpdates.clear();
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
      this.saveTimeout = null;
    }
  }

  // Export widget states for backup
  exportWidgetStates() {
    const stored = this.storage.get({});
    return {
      version: STORAGE_VERSION,
      timestamp: new Date().toISOString(),
      widgets: stored
    };
  }

  // Import widget states from backup
  importWidgetStates(backup) {
    try {
      if (!backup || !backup.widgets) {
        throw new Error('Invalid backup format');
      }
      
      // Validate backup version
      if (backup.version && backup.version !== STORAGE_VERSION) {
        console.warn('Backup version mismatch, proceeding with caution');
      }
      
      // Validate each widget state
      const validStates = {};
      Object.entries(backup.widgets).forEach(([widgetId, state]) => {
        if (this.isValidWidgetState(state)) {
          validStates[widgetId] = state;
        }
      });
      
      // Save to storage
      const success = this.storage.set(validStates);
      
      if (success) {
        this.pendingUpdates.clear();
      }
      
      return success;
    } catch (error) {
      console.error('Error importing widget states:', error);
      return false;
    }
  }

  // Cleanup old or invalid states
  cleanup() {
    const stored = this.storage.get({});
    const cleaned = {};
    const cutoffTime = Date.now() - (30 * 24 * 60 * 60 * 1000); // 30 days
    
    Object.entries(stored).forEach(([widgetId, state]) => {
      if (this.isValidWidgetState(state)) {
        const lastModified = state.lastModified ? new Date(state.lastModified).getTime() : 0;
        
        // Keep states that are valid and not too old
        if (lastModified > cutoffTime) {
          cleaned[widgetId] = state;
        }
      }
    });
    
    return this.storage.set(cleaned);
  }
}

// Singleton instance
export const widgetPersistence = new WidgetPersistenceManager();

// React hook for widget persistence
export function useWidgetPersistence() {
  return {
    loadStates: () => widgetPersistence.loadWidgetStates(),
    saveState: (widgetId, state) => widgetPersistence.saveWidgetState(widgetId, state),
    saveStateImmediate: (widgetId, state) => widgetPersistence.saveWidgetStateImmediate(widgetId, state),
    saveAllStates: (widgets) => widgetPersistence.saveAllWidgetStates(widgets),
    deleteState: (widgetId) => widgetPersistence.deleteWidgetState(widgetId),
    exportStates: () => widgetPersistence.exportWidgetStates(),
    importStates: (backup) => widgetPersistence.importWidgetStates(backup),
    clearAll: () => widgetPersistence.clearAllData(),
    cleanup: () => widgetPersistence.cleanup(),
    getStats: () => widgetPersistence.getStorageStats()
  };
}

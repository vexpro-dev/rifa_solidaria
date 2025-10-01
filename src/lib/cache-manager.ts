// Cache manager to handle localStorage cleanup and force refresh
export class CacheManager {
  private static readonly STORAGE_KEYS = [
    'raffle_data',
    'raffle_numbers',
    'pending_purchases',
    'raffle_config',
    'draw_results'
  ];

  /**
   * Clear all raffle-related data from localStorage
   */
  static clearAllCache(): void {
    this.STORAGE_KEYS.forEach(key => {
      localStorage.removeItem(key);
    });
    
    // Also clear any keys that start with 'raffle_'
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('raffle_')) {
        keysToRemove.push(key);
      }
    }
    
    keysToRemove.forEach(key => localStorage.removeItem(key));
    
    console.log('Cache cleared successfully');
  }

  /**
   * Force refresh by clearing cache and reloading the page
   */
  static forceRefresh(): void {
    this.clearAllCache();
    window.location.reload();
  }

  /**
   * Check if there's any cached data that might interfere with sync
   */
  static hasCachedData(): boolean {
    return this.STORAGE_KEYS.some(key => localStorage.getItem(key) !== null);
  }

  /**
   * Get cache status for debugging
   */
  static getCacheStatus(): Record<string, boolean> {
    const status: Record<string, boolean> = {};
    this.STORAGE_KEYS.forEach(key => {
      status[key] = localStorage.getItem(key) !== null;
    });
    return status;
  }
}
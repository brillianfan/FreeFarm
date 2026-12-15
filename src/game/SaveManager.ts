import { SavedGameState } from './types';

/**
 * SaveManager - Encapsulates persistent localStorage serialization, deserialization,
 * and reset logic for the complete farm, livestock, HR payroll, and service centers state.
 */
export class SaveManager {
  public readonly saveKey = 'lowpoly_farm_3d_mvp_save_v29';
  private readonly legacyKeys = [
    'lowpoly_farm_3d_mvp_save_v1',
    'lowpoly_farm_3d_mvp_save_v2',
    'lowpoly_farm_3d_mvp_save_v3',
    'lowpoly_farm_3d_mvp_save_v4',
    'lowpoly_farm_3d_mvp_save_v5',
    'lowpoly_farm_3d_mvp_save_v6',
    'lowpoly_farm_3d_mvp_save_v7',
    'lowpoly_farm_3d_mvp_save_v8',
    'lowpoly_farm_3d_mvp_save_v9',
    'lowpoly_farm_3d_mvp_save_v10',
    'lowpoly_farm_3d_mvp_save_v11',
    'lowpoly_farm_3d_mvp_save_v12',
    'lowpoly_farm_3d_mvp_save_v13',
    'lowpoly_farm_3d_mvp_save_v14',
    'lowpoly_farm_3d_mvp_save_v15',
    'lowpoly_farm_3d_mvp_save_v16',
    'lowpoly_farm_3d_mvp_save_v17',
    'lowpoly_farm_3d_mvp_save_v18',
    'lowpoly_farm_3d_mvp_save_v19',
    'lowpoly_farm_3d_mvp_save_v20',
    'lowpoly_farm_3d_mvp_save_v21',
    'lowpoly_farm_3d_mvp_save_v22',
    'lowpoly_farm_3d_mvp_save_v23',
    'lowpoly_farm_3d_mvp_save_v24',
    'lowpoly_farm_3d_mvp_save_v25',
    'lowpoly_farm_3d_mvp_save_v26',
    'lowpoly_farm_3d_mvp_save_v27',
    'lowpoly_farm_3d_mvp_save_v28',
  ];

  public save(state: SavedGameState): boolean {
    try {
      window.localStorage.setItem(this.saveKey, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  public load(): SavedGameState | null {
    try {
      const raw =
        window.localStorage.getItem(this.saveKey) ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v28') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v27') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v26') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v25') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v24') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v23') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v22') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v21') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v20') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v19') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v18') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v17') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v16') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v15') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v14') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v13') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v12') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v11') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v10') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v9') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v8') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v7') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v6') ??
        window.localStorage.getItem('lowpoly_farm_3d_mvp_save_v5');
      if (!raw) return null;
      const data = JSON.parse(raw) as SavedGameState;
      if (
        !data ||
        (data.version !== 5 &&
          data.version !== 6 &&
          data.version !== 7 &&
          data.version !== 8 &&
          data.version !== 9 &&
          data.version !== 10 &&
          data.version !== 11 &&
          data.version !== 12 &&
          data.version !== 13 &&
          data.version !== 14 &&
          data.version !== 15 &&
          data.version !== 16 &&
          data.version !== 17 &&
          data.version !== 18 &&
          data.version !== 19 &&
          data.version !== 20 &&
          data.version !== 21 &&
          data.version !== 22 &&
          data.version !== 23 &&
          data.version !== 24 &&
          data.version !== 25 &&
          data.version !== 26 &&
          data.version !== 27 &&
          data.version !== 28 &&
          data.version !== 29) ||
        !Array.isArray(data.plots) ||
        !Array.isArray(data.farmers) ||
        !Array.isArray(data.pens)
      ) {
        return null;
      }
      return data;
    } catch {
      return null;
    }
  }

  public clear(): void {
    try {
      window.localStorage.removeItem(this.saveKey);
      for (const oldKey of this.legacyKeys) {
        window.localStorage.removeItem(oldKey);
      }
    } catch {
      // Ignore storage errors gracefully
    }
  }
}

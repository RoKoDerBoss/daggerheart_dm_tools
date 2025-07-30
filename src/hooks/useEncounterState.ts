/**
 * Custom hook for encounter state management
 * Provides high-level utilities for managing encounter state
 */

import { useCallback, useMemo } from 'react';
import { useEncounter } from '@/contexts/EncounterContext';
import {
  Encounter,
  MonsterStats,
  StatusEffectInstance,
  EnvironmentalEffect,
  BattleAdjustment,
  PlayerCharacter,
  EncounterTier,
  UseEncounterStateReturn,
  CreateEncounterData,
  EncounterExportData,
  EncounterImportResult
} from '@/types/encounter';
import {
  createEncounterExportData,
  importEncounterFromText,
  validateEncounter,
  exportEncounterToText
} from '@/lib/encounter-utils';

/**
 * Hook for managing encounter state with utilities
 */
export function useEncounterState(): UseEncounterStateReturn {
  const { state, dispatch, actions } = useEncounter();

  // Utility functions
  const utils = useMemo(() => ({
    /**
     * Create a new encounter with specified data
     */
    createNewEncounter: (data: CreateEncounterData) => {
      const encounter: Encounter = {
        ...data,
        id: Date.now().toString(36) + Math.random().toString(36).substr(2, 9),
        createdAt: new Date(),
        lastModified: new Date()
      };
      dispatch({ type: 'LOAD_ENCOUNTER', payload: encounter });
    },

    /**
     * Calculate battle points for current encounter
     */
    calculateBattlePoints: () => {
      // Battle points are automatically calculated in the reducer
      // This is mainly for triggering recalculation if needed
      dispatch({ type: 'SET_PLAYER_COUNT', payload: state.encounter.playerCount });
    },

    /**
     * Export encounter to structured data
     */
    exportEncounter: (): EncounterExportData => {
      return createEncounterExportData(state.encounter);
    },

    /**
     * Import encounter from text data
     */
    importEncounter: (data: string): EncounterImportResult => {
      const result = importEncounterFromText(data);
      if (result.success && result.encounter) {
        dispatch({ type: 'LOAD_ENCOUNTER', payload: result.encounter });
      }
      return result;
    },

    /**
     * Save encounter to localStorage
     */
    saveEncounter: () => {
      actions.saveEncounter();
    },

    /**
     * Load encounter from localStorage
     */
    loadEncounter: (id: string): boolean => {
      try {
        actions.loadEncounter(id);
        return true;
      } catch (error) {
        console.error('Failed to load encounter:', error);
        return false;
      }
    },

    /**
     * Validate current encounter
     */
    validateEncounter: () => {
      return validateEncounter(state.encounter);
    },

    /**
     * Get encounter as text for export
     */
    getEncounterText: () => {
      return exportEncounterToText(state.encounter);
    },

    /**
     * Check if encounter has unsaved changes
     */
    hasUnsavedChanges: () => {
      return state.hasUnsavedChanges;
    },

    /**
     * Get battle points status
     */
    getBattlePointsStatus: () => {
      return state.battlePointsCalculation;
    },

    /**
     * Check if undo is available
     */
    canUndo: () => {
      return state.undoStack.length > 0;
    },

    /**
     * Check if redo is available
     */
    canRedo: () => {
      return state.redoStack.length > 0;
    }
  }), [state, dispatch, actions]);

  return {
    state,
    dispatch,
    utils
  };
}

/**
 * Hook for managing monster operations
 */
export function useMonsterOperations() {
  const { state, dispatch, actions } = useEncounter();

  const monsterOperations = useMemo(() => ({
    /**
     * Add multiple monsters of the same type
     */
    addMultipleMonsters: (stats: MonsterStats, count: number) => {
      for (let i = 0; i < count; i++) {
        actions.addMonster(stats, i + 1);
      }
    },

    /**
     * Get monster by ID
     */
    getMonsterById: (id: string) => {
      return (state.encounter.activeMonsters || []).find(m => m.id === id);
    },

    /**
     * Get monsters by type
     */
    getMonstersByType: (type: string) => {
      return (state.encounter.activeMonsters || []).filter(m => m.stats.type === type);
    },

    /**
     * Get defeated monsters
     */
    getDefeatedMonsters: () => {
      return (state.encounter.activeMonsters || []).filter(m => m.isDefeated);
    },

    /**
     * Get active monsters
     */
    getActiveMonsters: () => {
      return (state.encounter.activeMonsters || []).filter(m => !m.isDefeated);
    },

    /**
     * Update monster name
     */
    updateMonsterName: (id: string, name: string) => {
      const monster = (state.encounter.activeMonsters || []).find(m => m.id === id);
      if (monster) {
        dispatch({ 
          type: 'UPDATE_MONSTER_STATS', 
          payload: { id, stats: { name } } 
        });
      }
    },

    /**
     * Duplicate monster
     */
    duplicateMonster: (id: string) => {
      const monster = (state.encounter.activeMonsters || []).find(m => m.id === id);
      if (monster) {
        const newInstanceNumber = Math.max(
          ...(state.encounter.activeMonsters || [])
            .filter(m => m.stats.name === monster.stats.name)
            .map(m => m.instanceNumber)
        ) + 1;
        actions.addMonster(monster.stats, newInstanceNumber);
      }
    },

    /**
     * Reset monster to full health
     */
    resetMonsterHealth: (id: string) => {
      const monster = (state.encounter.activeMonsters || []).find(m => m.id === id);
      if (monster) {
        actions.updateMonsterHp(id, monster.stats.maxHp);
        actions.updateMonsterStress(id, 0);
      }
    },

    /**
     * Apply damage to monster
     */
    applyDamage: (id: string, damage: number) => {
      const monster = (state.encounter.activeMonsters || []).find(m => m.id === id);
      if (monster) {
        actions.updateMonsterHp(id, monster.stats.currentHp - damage);
      }
    },

    /**
     * Apply healing to monster
     */
    applyHealing: (id: string, healing: number) => {
      const monster = (state.encounter.activeMonsters || []).find(m => m.id === id);
      if (monster) {
        actions.updateMonsterHp(id, monster.stats.currentHp + healing);
      }
    },

    /**
     * Apply stress to monster
     */
    applyStress: (id: string, stress: number) => {
      const monster = (state.encounter.activeMonsters || []).find(m => m.id === id);
      if (monster) {
        actions.updateMonsterStress(id, monster.stats.currentStress + stress);
      }
    },

    /**
     * Clear all status effects from monster
     */
    clearStatusEffects: (id: string) => {
      const monster = (state.encounter.activeMonsters || []).find(m => m.id === id);
      if (monster) {
        // Remove all status effects by removing them in reverse order
        for (let i = monster.statusEffects.length - 1; i >= 0; i--) {
          actions.removeStatusEffect(id, i);
        }
      }
    }
  }), [state, dispatch, actions]);

  return monsterOperations;
}

/**
 * Hook for managing encounter settings
 */
export function useEncounterSettings() {
  const { state, dispatch, actions } = useEncounter();

  const settings = useMemo(() => ({
    /**
     * Update encounter name
     */
    setEncounterName: (name: string) => {
      dispatch({ type: 'SET_ENCOUNTER_NAME', payload: name });
    },

    /**
     * Update encounter tier
     */
    setEncounterTier: (tier: EncounterTier) => {
      dispatch({ type: 'SET_TIER', payload: tier });
    },

    /**
     * Update player count
     */
    setPlayerCount: (count: number) => {
      dispatch({ type: 'SET_PLAYER_COUNT', payload: count });
    },

    /**
     * Update encounter notes
     */
    setNotes: (notes: string) => {
      // Note: This would need to be added to the action types
      // For now, we can update through the encounter directly
      const updatedEncounter = { ...state.encounter, notes };
      dispatch({ type: 'LOAD_ENCOUNTER', payload: updatedEncounter });
    },

    /**
     * Toggle environmental effects feature
     */
    toggleEnvironmentalEffects: () => {
      // This would be a setting that affects UI display
      // Implementation depends on how settings are stored
    },

    /**
     * Toggle player tracking feature
     */
    togglePlayerTracking: () => {
      // This would be a setting that affects UI display
      // Implementation depends on how settings are stored
    },

    /**
     * Get encounter summary
     */
    getEncounterSummary: () => {
      const { encounter } = state;
      const monsters = encounter.activeMonsters || [];
      const activeMonsters = monsters.filter(m => !m.isDefeated);
      const defeatedMonsters = monsters.filter(m => m.isDefeated);
      
      return {
        name: encounter.name,
        tier: encounter.tier,
        playerCount: encounter.playerCount,
        totalMonsters: monsters.length,
        activeMonsters: activeMonsters.length,
        defeatedMonsters: defeatedMonsters.length,
        battlePointsUsed: state.battlePointsCalculation.used,
        battlePointsAvailable: state.battlePointsCalculation.available,
        isOverBudget: state.battlePointsCalculation.isOverBudget,
        fearLevel: encounter.fearLevel,
        countdownTimer: encounter.countdownTimer
      };
    }
  }), [state, dispatch, actions]);

  return settings;
}

/**
 * Hook for managing encounter history and undo/redo
 */
export function useEncounterHistory() {
  const { state, actions } = useEncounter();

  const history = useMemo(() => ({
    /**
     * Undo last action
     */
    undo: () => {
      actions.undo();
    },

    /**
     * Redo last undone action
     */
    redo: () => {
      actions.redo();
    },

    /**
     * Check if undo is available
     */
    canUndo: state.undoStack.length > 0,

    /**
     * Check if redo is available
     */
    canRedo: state.redoStack.length > 0,

    /**
     * Get undo stack size
     */
    undoStackSize: state.undoStack.length,

    /**
     * Get redo stack size
     */
    redoStackSize: state.redoStack.length,

    /**
     * Clear history
     */
    clearHistory: () => {
      // This would reset the undo/redo stacks
      // Implementation would need to be added to the context
    }
  }), [state, actions]);

  return history;
} 
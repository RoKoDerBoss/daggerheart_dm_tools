/**
 * EncounterContext - Global state management for encounter building and combat tracking
 * Provides shared encounter state with undo/redo functionality and persistence
 */

'use client';

import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import {
  Encounter,
  EncounterState,
  EncounterAction,
  MonsterInstance,
  MonsterType,
  SelectedAdversary,
  StatusEffectInstance,
  EnvironmentalEffect,
  BattleAdjustment,
  PlayerCharacter,
  EncounterTier
} from '@/types/encounter';
import {
  createNewEncounter,
  calculateUsedBattlePoints,
  calculateAvailableBattlePoints,
  createMonsterInstanceFromGenerated,
  createCreatureInstance,
  updateCreatureHp,
  updateCreatureStress,
  addCreatureStatusEffect,
  removeCreatureStatusEffect,
  reorderMonsters,
  saveEncounterToStorage,
  loadEncounterFromStorage,
  getEncounterBudgetStatus,
  generateId
} from '@/lib/encounter-utils';
import { ADVERSARY_TYPES } from '@/data/combat/adversaries';
import { 
  getMonsterStats, 
  generateMonster,
  MonsterType as UtilMonsterType, 
  GeneratedMonster 
} from '@/lib/monster-utils';
import { MonsterStats } from '@/types/encounter';

interface EncounterContextValue {
  /** Current encounter state */
  state: EncounterState;
  /** Dispatch function for state changes */
  dispatch: React.Dispatch<EncounterAction>;
  /** Convenience functions for common operations */
  actions: {
    /** Create a new encounter */
    createEncounter: (name?: string, tier?: EncounterTier, playerCount?: number) => void;
    /** Add a monster to the encounter */
    addMonster: (monster: GeneratedMonster, instanceNumber?: number) => void;
    /** Add a creature instance to an existing monster */
    addCreatureInstance: (monsterId: string) => void;
    /** Remove a creature instance from a monster */
    removeCreatureInstance: (monsterId: string, creatureId: string) => void;
    /** Remove a monster from the encounter */
    removeMonster: (monsterId: string) => void;
    /** Update creature HP */
    updateCreatureHp: (monsterId: string, creatureId: string, hp: number) => void;
    /** Update creature stress */
    updateCreatureStress: (monsterId: string, creatureId: string, stress: number) => void;
    /** Add status effect to creature */
    addCreatureStatusEffect: (monsterId: string, creatureId: string, effect: StatusEffectInstance) => void;
    /** Remove status effect from creature */
    removeCreatureStatusEffect: (monsterId: string, creatureId: string, effectIndex: number) => void;
    /** Toggle creature defeated status */
    toggleCreatureDefeated: (monsterId: string, creatureId: string) => void;
    /** Reorder monsters */
    reorderMonsters: (fromIndex: number, toIndex: number) => void;
    /** Update monster stats */
    updateMonsterStats: (monsterId: string, stats: Partial<GeneratedMonster['stats']>) => void;
    /** Update fear level */
    updateFearLevel: (level: number) => void;
    /** Increment fear level */
    incrementFear: () => void;
    /** Decrement fear level */
    decrementFear: () => void;
    /** Update countdown timer */
    updateCountdownTimer: (timer: number) => void;
    /** Add environmental effect */
    addEnvironmentalEffect: (effect: EnvironmentalEffect) => void;
    /** Remove environmental effect */
    removeEnvironmentalEffect: (index: number) => void;
    /** Add battle adjustment */
    addBattleAdjustment: (adjustment: BattleAdjustment) => void;
    /** Toggle battle adjustment */
    toggleBattleAdjustment: (index: number) => void;
    /** Remove battle adjustment */
    removeBattleAdjustment: (index: number) => void;
    /** Save encounter to storage */
    saveEncounter: () => void;
    /** Load encounter from storage */
    loadEncounter: (id: string) => void;
    /** Undo last action */
    undo: () => void;
    /** Redo last undone action */
    redo: () => void;
    /** Reset encounter to default state */
    resetEncounter: () => void;
  };
}

const EncounterContext = createContext<EncounterContextValue | null>(null);

// localStorage key for auto-saving current encounter
const CURRENT_ENCOUNTER_STORAGE_KEY = 'daggerheart-current-encounter';
const MAX_UNDO_HISTORY = 20;

/**
 * Map adversary type ID to monster type for stats lookup
 */
function mapAdversaryTypeToMonsterType(adversaryTypeId: string): UtilMonsterType {
  const mapping: Record<string, UtilMonsterType> = {
    'minions': 'Minion',
    'social': 'Social',
    'horde': 'Horde',
    'ranged': 'Ranged',
    'skulk': 'Skulk',
    'standard': 'Standard',
    'leader': 'Leader',
    'bruiser': 'Bruiser',
    'solo': 'Solo'
  };
  
  return mapping[adversaryTypeId] || 'Standard';
}

/**
 * Convert util monster type to encounter monster type
 */
function convertUtilMonsterTypeToEncounterType(utilType: UtilMonsterType): MonsterType {
  const mapping: Record<UtilMonsterType, MonsterType> = {
    'Standard': 'Standard',
    'Minion': 'Minion',
    'Bruiser': 'Bruiser',
    'Horde': 'Horde',
    'Solo': 'Solo',
    'Leader': 'Leader',
    'Ranged': 'Standard', // Map to Standard for encounter purposes
    'Skulk': 'Standard', // Map to Standard for encounter purposes
    'Support': 'Standard', // Map to Standard for encounter purposes
    'Social': 'Standard' // Map to Standard for encounter purposes
  };
  
  return mapping[utilType] || 'Standard';
}

/**
 * Create initial encounter state
 */
function createInitialState(): EncounterState {
  // Always create a fresh encounter - no persistence
  const encounter = createNewEncounter();
  
  return {
    encounter,
    undoStack: [],
    redoStack: [],
    hasUnsavedChanges: false,
    battlePointsCalculation: getEncounterBudgetStatus(encounter)
  };
}

/**
 * Encounter state reducer
 */
function encounterReducer(state: EncounterState, action: EncounterAction): EncounterState {
  const addToUndoStack = (newState: EncounterState): EncounterState => ({
    ...newState,
    undoStack: [state.encounter, ...state.undoStack].slice(0, MAX_UNDO_HISTORY),
    redoStack: [],
    hasUnsavedChanges: true
  });

  const updateBattlePoints = (encounter: Encounter): Encounter => ({
    ...encounter,
    lastModified: new Date(),
    usedBattlePoints: calculateUsedSelectedAdversaryPoints(encounter.selectedAdversaries),
    totalBattlePoints: calculateAvailableBattlePoints(encounter.playerCount, encounter.battleAdjustments)
  });

  // Helper function to calculate battle points from selected adversaries
  const calculateUsedSelectedAdversaryPoints = (selectedAdversaries: SelectedAdversary[]): number => {
    return selectedAdversaries.reduce((total, adversary) => {
      return total + (adversary.battlePointCost * adversary.quantity);
    }, 0);
  };

  switch (action.type) {
    case 'SET_ENCOUNTER_NAME': {
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        name: action.payload
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'SET_TIER': {
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        tier: action.payload
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'SET_PLAYER_COUNT': {
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        playerCount: action.payload
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'SET_FEAR_LEVEL': {
      const clampedLevel = Math.max(0, Math.min(12, action.payload));
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        fearLevel: clampedLevel
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'INCREMENT_FEAR': {
      const newLevel = Math.min(12, state.encounter.fearLevel + 1);
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        fearLevel: newLevel
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'DECREMENT_FEAR': {
      const newLevel = Math.max(0, state.encounter.fearLevel - 1);
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        fearLevel: newLevel
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'SET_COUNTDOWN_TIMER': {
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        countdownTimer: Math.max(0, action.payload)
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'ADD_SELECTED_ADVERSARY': {
      const { adversaryTypeId, quantity } = action.payload;
      const adversaryType = ADVERSARY_TYPES[adversaryTypeId];
      
      if (!adversaryType) return state;
      
      const newSelectedAdversary: SelectedAdversary = {
        id: generateId(),
        adversaryTypeId,
        name: adversaryType.name,
        battlePointCost: adversaryType.cost,
        quantity,
        isActive: false,
        icon: adversaryType.icon
      };
      
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        selectedAdversaries: [...(state.encounter.selectedAdversaries || []), newSelectedAdversary]
      });
      
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'UPDATE_SELECTED_ADVERSARY_QUANTITY': {
      const { id, quantity } = action.payload;
      const updatedAdversaries = (state.encounter.selectedAdversaries || []).map(adversary => 
        adversary.id === id ? { ...adversary, quantity } : adversary
      );
      
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        selectedAdversaries: updatedAdversaries
      });
      
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'REMOVE_SELECTED_ADVERSARY': {
      const updatedAdversaries = (state.encounter.selectedAdversaries || []).filter(
        adversary => adversary.id !== action.payload
      );
      
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        selectedAdversaries: updatedAdversaries
      });
      
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'ACTIVATE_ADVERSARY': {
      const activatedAdversary = (state.encounter.selectedAdversaries || []).find(
        adversary => adversary.id === action.payload
      );
      
      if (!activatedAdversary) {
        return state;
      }
      
      const updatedAdversaries = (state.encounter.selectedAdversaries || []).map(adversary => 
        adversary.id === action.payload ? { ...adversary, isActive: true } : adversary
      );
      
      // Create monster instances for the activated adversary
      const newMonsters: MonsterInstance[] = [];
      const currentMonsterCount = (state.encounter.activeMonsters || []).length;
      
              for (let i = 0; i < activatedAdversary.quantity; i++) {
          // Map adversary type to monster type
          const utilMonsterType = mapAdversaryTypeToMonsterType(activatedAdversary.adversaryTypeId);
          const encounterMonsterType = convertUtilMonsterTypeToEncounterType(utilMonsterType);
          const stats = getMonsterStats(utilMonsterType, state.encounter.tier);
          
          if (stats) {
            // Generate a full monster using the monster generation system
            const generatedMonster = generateMonster(utilMonsterType, state.encounter.tier);
            
            if (generatedMonster) {
              // Override the name with the adversary name
              const monster = {
                ...generatedMonster,
                name: activatedAdversary.name
              };
              
              const monsterInstance = createMonsterInstanceFromGenerated(
                monster,
                activatedAdversary.id,
                1, // Instance count
                currentMonsterCount + i // Display order
              );
              
              newMonsters.push(monsterInstance);
            }
          }
        }
      
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        selectedAdversaries: updatedAdversaries,
        activeMonsters: [...(state.encounter.activeMonsters || []), ...newMonsters]
      });
      
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'DEACTIVATE_ADVERSARY': {
      const updatedAdversaries = (state.encounter.selectedAdversaries || []).map(adversary => 
        adversary.id === action.payload ? { ...adversary, isActive: false } : adversary
      );
      
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        selectedAdversaries: updatedAdversaries
      });
      
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'ADD_MONSTER': {
      const newMonster = createMonsterInstanceFromGenerated(
        action.payload,
        'temp-adversary-id',
        1,
        (state.encounter.activeMonsters || []).length
      );
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        activeMonsters: [...(state.encounter.activeMonsters || []), newMonster]
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'ADD_CREATURE_INSTANCE': {
      // Find the monster group to add a creature instance to
      const updatedMonsters = (state.encounter.activeMonsters || []).map(monster => {
        if (monster.id === action.payload.monsterId) {
          // Find the highest instance number in this monster group
          const nextInstanceNumber = Math.max(...monster.instances.map(i => i.instanceNumber)) + 1;
          
          // Create new creature instance with fresh stats
          const newCreatureInstance = createCreatureInstance(nextInstanceNumber, monster.stats.hitpoints, monster.stats.stress);
          
          return {
            ...monster,
            instances: [...monster.instances, newCreatureInstance]
          };
        }
        return monster;
      });

      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        activeMonsters: updatedMonsters
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'REMOVE_CREATURE_INSTANCE': {
      const updatedMonsters = (state.encounter.activeMonsters || []).map(monster => {
        if (monster.id === action.payload.monsterId) {
          const filteredInstances = monster.instances.filter(
            creature => creature.id !== action.payload.creatureId
          );
          
          // If no instances left, remove the entire monster
          if (filteredInstances.length === 0) {
            return null;
          }
          
          // Reorder instance numbers
          const reorderedInstances = filteredInstances.map((creature, index) => ({
            ...creature,
            instanceNumber: index + 1
          }));
          
          return {
            ...monster,
            instances: reorderedInstances
          };
        }
        return monster;
      }).filter(monster => monster !== null);

      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        activeMonsters: updatedMonsters
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'REMOVE_ACTIVE_MONSTER': {
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        activeMonsters: (state.encounter.activeMonsters || []).filter(m => m.id !== action.payload)
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'UPDATE_CREATURE_HP': {
      const updatedMonsters = (state.encounter.activeMonsters || []).map(monster => {
        if (monster.id === action.payload.monsterId) {
          return {
            ...monster,
            instances: monster.instances.map(creature => {
              if (creature.id === action.payload.creatureId) {
                return updateCreatureHp(creature, action.payload.hp, monster.stats.hitpoints);
              }
              return creature;
            })
          };
        }
        return monster;
      });
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        activeMonsters: updatedMonsters
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'UPDATE_CREATURE_STRESS': {
      const updatedMonsters = (state.encounter.activeMonsters || []).map(monster => {
        if (monster.id === action.payload.monsterId) {
          return {
            ...monster,
            instances: monster.instances.map(creature => {
              if (creature.id === action.payload.creatureId) {
                return updateCreatureStress(creature, action.payload.stress, monster.stats.stress);
              }
              return creature;
            })
          };
        }
        return monster;
      });
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        activeMonsters: updatedMonsters
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'ADD_CREATURE_STATUS_EFFECT': {
      const updatedMonsters = (state.encounter.activeMonsters || []).map(monster => {
        if (monster.id === action.payload.monsterId) {
          return {
            ...monster,
            instances: monster.instances.map(creature => {
              if (creature.id === action.payload.creatureId) {
                return addCreatureStatusEffect(creature, action.payload.effect);
              }
              return creature;
            })
          };
        }
        return monster;
      });
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        activeMonsters: updatedMonsters
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'REMOVE_CREATURE_STATUS_EFFECT': {
      const updatedMonsters = (state.encounter.activeMonsters || []).map(monster => {
        if (monster.id === action.payload.monsterId) {
          return {
            ...monster,
            instances: monster.instances.map(creature => {
              if (creature.id === action.payload.creatureId) {
                return removeCreatureStatusEffect(creature, action.payload.effectIndex);
              }
              return creature;
            })
          };
        }
        return monster;
      });
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        activeMonsters: updatedMonsters
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'TOGGLE_CREATURE_DEFEATED': {
      const updatedMonsters = (state.encounter.activeMonsters || []).map(monster => {
        if (monster.id === action.payload.monsterId) {
          return {
            ...monster,
            instances: monster.instances.map(creature => {
              if (creature.id === action.payload.creatureId) {
                return { ...creature, isDefeated: !creature.isDefeated };
              }
              return creature;
            })
          };
        }
        return monster;
      });
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        activeMonsters: updatedMonsters
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'REORDER_ACTIVE_MONSTERS': {
      const reorderedMonsters = reorderMonsters(
        state.encounter.activeMonsters || [],
        action.payload.fromIndex,
        action.payload.toIndex
      );
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        activeMonsters: reorderedMonsters
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'UPDATE_MONSTER_STATS': {
      const updatedMonsters = (state.encounter.activeMonsters || []).map(monster => {
        if (monster.id === action.payload.id) {
          return {
            ...monster,
            stats: { ...monster.stats, ...action.payload.stats }
          };
        }
        return monster;
      });
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        activeMonsters: updatedMonsters
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'ADD_PLAYER': {
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        players: [...state.encounter.players, action.payload]
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'REMOVE_PLAYER': {
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        players: state.encounter.players.filter(p => p.name !== action.payload)
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'UPDATE_PLAYER_HP': {
      const updatedPlayers = state.encounter.players.map(player => {
        if (player.name === action.payload.name) {
          return {
            ...player,
            currentHp: Math.max(0, Math.min(player.maxHp, action.payload.hp))
          };
        }
        return player;
      });
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        players: updatedPlayers
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'UPDATE_PLAYER_STRESS': {
      const updatedPlayers = state.encounter.players.map(player => {
        if (player.name === action.payload.name) {
          return {
            ...player,
            currentStress: Math.max(0, Math.min(player.maxStress, action.payload.stress))
          };
        }
        return player;
      });
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        players: updatedPlayers
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'TOGGLE_PLAYER_SPOTLIGHT': {
      const updatedPlayers = state.encounter.players.map(player => {
        if (player.name === action.payload) {
          return { ...player, inSpotlight: !player.inSpotlight };
        }
        return player;
      });
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        players: updatedPlayers
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'ADD_ENVIRONMENTAL_EFFECT': {
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        environmentalEffects: [...state.encounter.environmentalEffects, action.payload]
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'UPDATE_ENVIRONMENTAL_EFFECT': {
      const updatedEffects = state.encounter.environmentalEffects.map((effect, index) => {
        if (index === action.payload.index) {
          return action.payload.effect;
        }
        return effect;
      });
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        environmentalEffects: updatedEffects
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'REMOVE_ENVIRONMENTAL_EFFECT': {
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        environmentalEffects: state.encounter.environmentalEffects.filter((_, index) => index !== action.payload)
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'ADD_BATTLE_ADJUSTMENT': {
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        battleAdjustments: [...state.encounter.battleAdjustments, action.payload]
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'TOGGLE_BATTLE_ADJUSTMENT': {
      const updatedAdjustments = state.encounter.battleAdjustments.map((adjustment, index) => {
        if (index === action.payload) {
          return { ...adjustment, isActive: !adjustment.isActive };
        }
        return adjustment;
      });
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        battleAdjustments: updatedAdjustments
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'REMOVE_BATTLE_ADJUSTMENT': {
      const updatedEncounter = updateBattlePoints({
        ...state.encounter,
        battleAdjustments: state.encounter.battleAdjustments.filter((_, index) => index !== action.payload)
      });
      return addToUndoStack({
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter)
      });
    }

    case 'LOAD_ENCOUNTER': {
      const updatedEncounter = updateBattlePoints(action.payload);
      return {
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter),
        hasUnsavedChanges: false,
        undoStack: [],
        redoStack: []
      };
    }

    case 'RESET_ENCOUNTER': {
      const newEncounter = createNewEncounter();
      return {
        ...state,
        encounter: newEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(newEncounter),
        hasUnsavedChanges: false,
        undoStack: [],
        redoStack: []
      };
    }

    case 'UNDO': {
      if (state.undoStack.length === 0) return state;
      
      const [previousEncounter, ...remainingUndo] = state.undoStack;
      const updatedEncounter = updateBattlePoints(previousEncounter);
      
      return {
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter),
        undoStack: remainingUndo,
        redoStack: [state.encounter, ...state.redoStack].slice(0, MAX_UNDO_HISTORY),
        hasUnsavedChanges: true
      };
    }

    case 'REDO': {
      if (state.redoStack.length === 0) return state;
      
      const [nextEncounter, ...remainingRedo] = state.redoStack;
      const updatedEncounter = updateBattlePoints(nextEncounter);
      
      return {
        ...state,
        encounter: updatedEncounter,
        battlePointsCalculation: getEncounterBudgetStatus(updatedEncounter),
        undoStack: [state.encounter, ...state.undoStack].slice(0, MAX_UNDO_HISTORY),
        redoStack: remainingRedo,
        hasUnsavedChanges: true
      };
    }

    default:
      return state;
  }
}

export function EncounterProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(encounterReducer, undefined, createInitialState);

  // Auto-save to localStorage whenever encounter changes
  useEffect(() => {
    if (state.hasUnsavedChanges) {
      saveEncounterToStorage(state.encounter);
    }
  }, [state.encounter, state.hasUnsavedChanges]);

  // Action creators for convenience
  const actions = {
    createEncounter: useCallback((name = 'New Encounter', tier: EncounterTier = 1, playerCount = 4) => {
      const newEncounter = createNewEncounter({ name, tier, playerCount });
      dispatch({ type: 'LOAD_ENCOUNTER', payload: newEncounter });
    }, []),

    addMonster: useCallback((monster: GeneratedMonster, instanceNumber = 1) => {
      dispatch({ type: 'ADD_MONSTER', payload: monster });
    }, []),

    addCreatureInstance: useCallback((monsterId: string) => {
      dispatch({ type: 'ADD_CREATURE_INSTANCE', payload: { monsterId } });
    }, []),

    removeCreatureInstance: useCallback((monsterId: string, creatureId: string) => {
      dispatch({ type: 'REMOVE_CREATURE_INSTANCE', payload: { monsterId, creatureId } });
    }, []),

    removeMonster: useCallback((monsterId: string) => {
      dispatch({ type: 'REMOVE_ACTIVE_MONSTER', payload: monsterId });
    }, []),

    updateCreatureHp: useCallback((monsterId: string, creatureId: string, hp: number) => {
      dispatch({ type: 'UPDATE_CREATURE_HP', payload: { monsterId, creatureId, hp } });
    }, []),

    updateCreatureStress: useCallback((monsterId: string, creatureId: string, stress: number) => {
      dispatch({ type: 'UPDATE_CREATURE_STRESS', payload: { monsterId, creatureId, stress } });
    }, []),

    addCreatureStatusEffect: useCallback((monsterId: string, creatureId: string, effect: StatusEffectInstance) => {
      dispatch({ type: 'ADD_CREATURE_STATUS_EFFECT', payload: { monsterId, creatureId, effect } });
    }, []),

    removeCreatureStatusEffect: useCallback((monsterId: string, creatureId: string, effectIndex: number) => {
      dispatch({ type: 'REMOVE_CREATURE_STATUS_EFFECT', payload: { monsterId, creatureId, effectIndex } });
    }, []),

    toggleCreatureDefeated: useCallback((monsterId: string, creatureId: string) => {
      dispatch({ type: 'TOGGLE_CREATURE_DEFEATED', payload: { monsterId, creatureId } });
    }, []),

    reorderMonsters: useCallback((fromIndex: number, toIndex: number) => {
      dispatch({ type: 'REORDER_ACTIVE_MONSTERS', payload: { fromIndex, toIndex } });
    }, []),

    updateMonsterStats: useCallback((monsterId: string, stats: Partial<MonsterStats>) => {
      dispatch({ type: 'UPDATE_MONSTER_STATS', payload: { id: monsterId, stats } });
    }, []),

    updateFearLevel: useCallback((level: number) => {
      dispatch({ type: 'SET_FEAR_LEVEL', payload: level });
    }, []),

    incrementFear: useCallback(() => {
      dispatch({ type: 'INCREMENT_FEAR' });
    }, []),

    decrementFear: useCallback(() => {
      dispatch({ type: 'DECREMENT_FEAR' });
    }, []),

    updateCountdownTimer: useCallback((timer: number) => {
      dispatch({ type: 'SET_COUNTDOWN_TIMER', payload: timer });
    }, []),

    addEnvironmentalEffect: useCallback((effect: EnvironmentalEffect) => {
      dispatch({ type: 'ADD_ENVIRONMENTAL_EFFECT', payload: effect });
    }, []),

    removeEnvironmentalEffect: useCallback((index: number) => {
      dispatch({ type: 'REMOVE_ENVIRONMENTAL_EFFECT', payload: index });
    }, []),

    addBattleAdjustment: useCallback((adjustment: BattleAdjustment) => {
      dispatch({ type: 'ADD_BATTLE_ADJUSTMENT', payload: adjustment });
    }, []),

    toggleBattleAdjustment: useCallback((index: number) => {
      dispatch({ type: 'TOGGLE_BATTLE_ADJUSTMENT', payload: index });
    }, []),

    removeBattleAdjustment: useCallback((index: number) => {
      dispatch({ type: 'REMOVE_BATTLE_ADJUSTMENT', payload: index });
    }, []),

    saveEncounter: useCallback(() => {
      saveEncounterToStorage(state.encounter);
    }, [state.encounter]),

    loadEncounter: useCallback((id: string) => {
      const encounter = loadEncounterFromStorage(id);
      if (encounter) {
        dispatch({ type: 'LOAD_ENCOUNTER', payload: encounter });
      }
    }, []),

    undo: useCallback(() => {
      dispatch({ type: 'UNDO' });
    }, []),

    redo: useCallback(() => {
      dispatch({ type: 'REDO' });
    }, []),

    resetEncounter: useCallback(() => {
      dispatch({ type: 'RESET_ENCOUNTER' });
    }, []),

    // New selectedAdversary actions
    addSelectedAdversary: useCallback((adversaryTypeId: string, quantity: number) => {
      dispatch({ type: 'ADD_SELECTED_ADVERSARY', payload: { adversaryTypeId, quantity } });
    }, []),

    updateSelectedAdversaryQuantity: useCallback((id: string, quantity: number) => {
      dispatch({ type: 'UPDATE_SELECTED_ADVERSARY_QUANTITY', payload: { id, quantity } });
    }, []),

    removeSelectedAdversary: useCallback((id: string) => {
      dispatch({ type: 'REMOVE_SELECTED_ADVERSARY', payload: id });
    }, []),

    activateAdversary: useCallback((id: string) => {
      dispatch({ type: 'ACTIVATE_ADVERSARY', payload: id });
    }, []),

    deactivateAdversary: useCallback((id: string) => {
      dispatch({ type: 'DEACTIVATE_ADVERSARY', payload: id });
    }, [])
  };

  return (
    <EncounterContext.Provider value={{ state, dispatch, actions }}>
      {children}
    </EncounterContext.Provider>
  );
}

export function useEncounter() {
  const context = useContext(EncounterContext);
  if (!context) {
    throw new Error('useEncounter must be used within an EncounterProvider');
  }
  return context;
} 
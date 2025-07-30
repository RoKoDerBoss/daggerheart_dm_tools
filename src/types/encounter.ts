/**
 * TypeScript type definitions for encounter system
 * Supports comprehensive encounter management for Daggerheart RPG
 */

// Import types from monster-utils for unified structure
import { GeneratedMonster, MonsterFeature, MonsterType as GeneratedMonsterType, Tier } from '@/lib/monster-utils';

/**
 * Monster type classification - using the same types as monster generator
 */
export type MonsterType = GeneratedMonsterType;

/**
 * Tier classification for encounters and monsters - aligned with monster generator
 */
export type EncounterTier = Tier;

/**
 * Status effects that can be applied to monsters
 */
export type StatusEffect = 
  | 'vulnerable'
  | 'constrained'
  | 'marked'
  | 'hidden'
  | 'dazed'
  | 'stunned'
  | 'paralyzed'
  | 'prone'
  | 'grappled'
  | 'restrained'
  | 'blinded'
  | 'deafened'
  | 'frightened'
  | 'charmed'
  | 'poisoned'
  | 'custom';

/**
 * Status effect with optional custom description
 */
export interface StatusEffectInstance {
  /** Type of status effect */
  type: StatusEffect;
  /** Custom description if type is 'custom' */
  customDescription?: string;
  /** Optional duration in rounds */
  duration?: number;
  /** Optional notes about the effect */
  notes?: string;
}

/**
 * Individual creature instance within a monster statblock
 */
export interface CreatureInstance {
  /** Unique identifier for this creature */
  id: string;
  /** Instance number (e.g., #1, #2) */
  instanceNumber: number;
  /** Current hit points */
  currentHp: number;
  /** Current stress */
  currentStress: number;
  /** Current status effects */
  statusEffects: StatusEffectInstance[];
  /** Whether the creature is defeated */
  isDefeated: boolean;
  /** Custom notes for this creature */
  notes?: string;
}

/**
 * Extended monster data for encounter context
 * Based on GeneratedMonster but with additional encounter-specific fields
 */
export interface EncounterMonster extends GeneratedMonster {
  /** Reference to the selected adversary (for encounter context) */
  selectedAdversaryId?: string;
  /** Individual creature instances for this monster type */
  instances: CreatureInstance[];
  /** Order in the encounter display */
  displayOrder: number;
  /** Whether this monster is active in the encounter */
  isActive: boolean;
}

/**
 * Backward compatibility alias
 */
export type MonsterInstance = EncounterMonster;

/**
 * Selected adversary for encounter planning
 */
export interface SelectedAdversary {
  /** Unique identifier for this selection */
  id: string;
  /** Adversary type ID from ADVERSARY_TYPES */
  adversaryTypeId: string;
  /** Adversary name */
  name: string;
  /** Battle point cost per instance */
  battlePointCost: number;
  /** Number of instances selected */
  quantity: number;
  /** Whether this selection is active (has statblocks) */
  isActive: boolean;
  /** Icon for display */
  icon: string;
}

/**
 * Monster stats type alias for compatibility
 * Points to the MonsterStats from monster-utils
 */
export type MonsterStats = import('@/lib/monster-utils').MonsterStats;

/**
 * Player character data for optional tracking
 */
export interface PlayerCharacter {
  /** Character name */
  name: string;
  /** Maximum hit points */
  maxHp: number;
  /** Current hit points */
  currentHp: number;
  /** Maximum stress */
  maxStress: number;
  /** Current stress */
  currentStress: number;
  /** Whether player is in spotlight */
  inSpotlight: boolean;
  /** Custom notes */
  notes?: string;
}

/**
 * Environmental effect for encounters
 */
export interface EnvironmentalEffect {
  /** Effect name */
  name: string;
  /** Effect description */
  description: string;
  /** Whether effect is active */
  isActive: boolean;
  /** Optional game mechanics impact */
  mechanicsImpact?: string;
}

/**
 * Battle adjustments for encounter difficulty
 */
export interface BattleAdjustment {
  /** Adjustment name */
  name: string;
  /** Point modifier */
  modifier: number;
  /** Whether adjustment is active */
  isActive: boolean;
  /** Description of what this adjustment does */
  description: string;
}

/**
 * Complete encounter data structure
 */
export interface Encounter {
  /** Unique identifier */
  id: string;
  /** Encounter name */
  name: string;
  /** Encounter tier */
  tier: EncounterTier;
  /** Number of players */
  playerCount: number;
  /** Current fear level (0-12) */
  fearLevel: number;
  /** Countdown timer value */
  countdownTimer: number;
  /** Selected adversaries for encounter planning */
  selectedAdversaries: SelectedAdversary[];
  /** Active monster instances with statblocks */
  activeMonsters: MonsterInstance[];
  /** Optional player character tracking */
  players: PlayerCharacter[];
  /** Environmental effects */
  environmentalEffects: EnvironmentalEffect[];
  /** Battle adjustments */
  battleAdjustments: BattleAdjustment[];
  /** Total battle points available (calculated live) */
  totalBattlePoints: number;
  /** Used battle points (calculated live) */
  usedBattlePoints: number;
  /** Encounter notes */
  notes?: string;
  /** Creation timestamp */
  createdAt: Date;
  /** Last modified timestamp */
  lastModified: Date;
}

/**
 * Encounter action types for state management
 */
export type EncounterAction = 
  | { type: 'SET_ENCOUNTER_NAME'; payload: string }
  | { type: 'SET_TIER'; payload: EncounterTier }
  | { type: 'SET_PLAYER_COUNT'; payload: number }
  | { type: 'SET_FEAR_LEVEL'; payload: number }
  | { type: 'INCREMENT_FEAR' }
  | { type: 'DECREMENT_FEAR' }
  | { type: 'SET_COUNTDOWN_TIMER'; payload: number }
  | { type: 'ADD_SELECTED_ADVERSARY'; payload: { adversaryTypeId: string; quantity: number } }
  | { type: 'UPDATE_SELECTED_ADVERSARY_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'REMOVE_SELECTED_ADVERSARY'; payload: string }
  | { type: 'ACTIVATE_ADVERSARY'; payload: string }
  | { type: 'DEACTIVATE_ADVERSARY'; payload: string }
  | { type: 'ADD_MONSTER'; payload: GeneratedMonster }
  | { type: 'ADD_CREATURE_INSTANCE'; payload: { monsterId: string } }
  | { type: 'REMOVE_CREATURE_INSTANCE'; payload: { monsterId: string; creatureId: string } }
  | { type: 'REMOVE_ACTIVE_MONSTER'; payload: string }
  | { type: 'UPDATE_CREATURE_HP'; payload: { monsterId: string; creatureId: string; hp: number } }
  | { type: 'UPDATE_CREATURE_STRESS'; payload: { monsterId: string; creatureId: string; stress: number } }
  | { type: 'ADD_CREATURE_STATUS_EFFECT'; payload: { monsterId: string; creatureId: string; effect: StatusEffectInstance } }
  | { type: 'REMOVE_CREATURE_STATUS_EFFECT'; payload: { monsterId: string; creatureId: string; effectIndex: number } }
  | { type: 'TOGGLE_CREATURE_DEFEATED'; payload: { monsterId: string; creatureId: string } }
  | { type: 'REORDER_ACTIVE_MONSTERS'; payload: { fromIndex: number; toIndex: number } }
  | { type: 'UPDATE_MONSTER_STATS'; payload: { id: string; stats: Partial<import('@/lib/monster-utils').MonsterStats> } }
  | { type: 'ADD_PLAYER'; payload: PlayerCharacter }
  | { type: 'REMOVE_PLAYER'; payload: string }
  | { type: 'UPDATE_PLAYER_HP'; payload: { name: string; hp: number } }
  | { type: 'UPDATE_PLAYER_STRESS'; payload: { name: string; stress: number } }
  | { type: 'TOGGLE_PLAYER_SPOTLIGHT'; payload: string }
  | { type: 'ADD_ENVIRONMENTAL_EFFECT'; payload: EnvironmentalEffect }
  | { type: 'UPDATE_ENVIRONMENTAL_EFFECT'; payload: { index: number; effect: EnvironmentalEffect } }
  | { type: 'REMOVE_ENVIRONMENTAL_EFFECT'; payload: number }
  | { type: 'ADD_BATTLE_ADJUSTMENT'; payload: BattleAdjustment }
  | { type: 'TOGGLE_BATTLE_ADJUSTMENT'; payload: number }
  | { type: 'REMOVE_BATTLE_ADJUSTMENT'; payload: number }
  | { type: 'LOAD_ENCOUNTER'; payload: Encounter }
  | { type: 'RESET_ENCOUNTER' }
  | { type: 'UNDO' }
  | { type: 'REDO' };

/**
 * Encounter state for React context
 */
export interface EncounterState {
  /** Current encounter data */
  encounter: Encounter;
  /** Undo history stack */
  undoStack: Encounter[];
  /** Redo history stack */
  redoStack: Encounter[];
  /** Whether encounter has unsaved changes */
  hasUnsavedChanges: boolean;
  /** Current battle points calculation */
  battlePointsCalculation: {
    available: number;
    used: number;
    remaining: number;
    isOverBudget: boolean;
  };
}

/**
 * Export format for encounters
 */
export interface EncounterExportData {
  /** Encounter metadata */
  encounter: Encounter;
  /** Export format version */
  formatVersion: string;
  /** Export timestamp */
  exportedAt: Date;
  /** Human-readable text format */
  textFormat: string;
}

/**
 * Import validation result
 */
export interface EncounterImportResult {
  /** Whether import was successful */
  success: boolean;
  /** Imported encounter data if successful */
  encounter?: Encounter;
  /** Error message if failed */
  error?: string;
  /** Validation warnings */
  warnings?: string[];
}

/**
 * Props for encounter builder components
 */
export interface EncounterBuilderProps {
  /** Initial encounter data */
  initialEncounter?: Encounter;
  /** Callback when encounter changes */
  onEncounterChange?: (encounter: Encounter) => void;
  /** Callback when encounter is saved */
  onSave?: (encounter: Encounter) => void;
  /** Callback when encounter is loaded */
  onLoad?: (encounter: Encounter) => void;
  /** Whether to show player tracking */
  showPlayerTracking?: boolean;
  /** Whether to enable environmental effects */
  enableEnvironmentalEffects?: boolean;
  /** Custom styling classes */
  className?: string;
}

/**
 * Fear tracker popout configuration
 */
export interface FearTrackerPopoutConfig {
  /** Whether popout is enabled */
  enabled: boolean;
  /** Polling interval for sync (milliseconds) */
  pollingInterval: number;
  /** Popout window size */
  windowSize: { width: number; height: number };
  /** Whether to show controls in popout */
  showControls: boolean;
}

/**
 * Monster action for dice rolling
 */
export interface MonsterAction {
  /** Action name */
  name: string;
  /** Dice expression for the action */
  diceExpression: string;
  /** Action type (attack, damage, etc.) */
  type: 'attack' | 'damage' | 'other';
  /** Description */
  description?: string;
}

/**
 * Utility type for creating new encounters
 */
export type CreateEncounterData = Omit<Encounter, 'id' | 'createdAt' | 'lastModified'>;

/**
 * Hook return type for encounter state management
 */
export interface UseEncounterStateReturn {
  /** Current encounter state */
  state: EncounterState;
  /** Dispatch function for actions */
  dispatch: (action: EncounterAction) => void;
  /** Utility functions */
  utils: {
    /** Create a new encounter */
    createNewEncounter: (data: CreateEncounterData) => void;
    /** Calculate battle points */
    calculateBattlePoints: () => void;
    /** Export encounter */
    exportEncounter: () => EncounterExportData;
    /** Import encounter */
    importEncounter: (data: string) => EncounterImportResult;
    /** Save encounter to localStorage */
    saveEncounter: () => void;
    /** Load encounter from localStorage */
    loadEncounter: (id: string) => boolean;
  };
}

/**
 * Hook return type for battle points calculation
 */
export interface UseBattlePointsReturn {
  /** Available battle points for current tier/players */
  availablePoints: number;
  /** Currently used battle points */
  usedPoints: number;
  /** Remaining battle points */
  remainingPoints: number;
  /** Whether over budget */
  isOverBudget: boolean;
  /** Battle point adjustments */
  adjustments: BattleAdjustment[];
  /** Calculate points for a monster */
  calculateMonsterPoints: (monster: MonsterStats) => number;
  /** Add battle adjustment */
  addAdjustment: (adjustment: BattleAdjustment) => void;
  /** Remove battle adjustment */
  removeAdjustment: (index: number) => void;
  /** Toggle battle adjustment */
  toggleAdjustment: (index: number) => void;
  /** Add quick adjustment by ID */
  addQuickAdjustment: (adjustmentId: string) => void;
  /** Get battle points analysis */
  getBattlePointsAnalysis: () => {
    status: 'under' | 'balanced' | 'over' | 'way-over';
    percentUsed: number;
    recommendation: string;
    color: string;
  };
  /** Get monsters grouped by point cost */
  getMonstersByPointCost: () => Array<{
    cost: number;
    count: number;
    monsters: MonsterInstance[];
    totalCost: number;
  }>;
  /** Base battle points before adjustments */
  basePoints: number;
  /** Total adjustment modifier */
  adjustmentTotal: number;
} 
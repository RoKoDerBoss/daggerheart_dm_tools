/**
 * Utility functions for encounter management
 * Handles encounter creation, battle points calculation, import/export, and state management
 */

import { 
  Encounter, 
  EncounterTier, 
  MonsterInstance, 
  CreatureInstance,
  MonsterStats, 
  PlayerCharacter, 
  BattleAdjustment, 
  EnvironmentalEffect, 
  StatusEffectInstance,
  CreateEncounterData,
  EncounterExportData,
  EncounterImportResult,
  MonsterType,
  SelectedAdversary
} from '@/types/encounter'
import { calculateAvailablePoints, BATTLE_ADJUSTMENTS } from '@/data/combat/battle-points'
import { 
  getMonsterStats, 
  MonsterStats as UtilMonsterStats, 
  GeneratedMonster,
  MonsterType as UtilMonsterType
} from '@/lib/monster-utils'

/**
 * Generate a unique ID for encounters and monsters
 */
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}

/**
 * Calculate battle points for a GeneratedMonster
 */
export function calculateMonsterBattlePoints(monster: GeneratedMonster): number {
  // Use the difficulty from the generated monster's stats
  return monster.stats.difficulty || monster.stats.tier || 2
}

/**
 * Legacy battle points calculation for old MonsterStats (backward compatibility)
 */
export function calculateLegacyMonsterBattlePoints(monster: MonsterStats): number {
  // Get monster stats from the official data
  const officialStats = getMonsterStats(monster.type as MonsterType, monster.tier as 1 | 2 | 3 | 4)
  if (officialStats) {
    return officialStats.difficulty
  }
  
  // Fallback calculation if official stats not found
  // Standard calculation based on tier and type
  const basePoints: Record<number, Record<string, number>> = {
    1: { Standard: 1, Minion: 1, Bruiser: 2, Horde: 1, Solo: 4, Leader: 3 },
    2: { Standard: 2, Minion: 1, Bruiser: 3, Horde: 1, Solo: 6, Leader: 4 },
    3: { Standard: 3, Minion: 1, Bruiser: 4, Horde: 2, Solo: 8, Leader: 5 },
    4: { Standard: 4, Minion: 1, Bruiser: 5, Horde: 2, Solo: 10, Leader: 6 }
  }
  
  const tierPoints = basePoints[monster.tier]
  return tierPoints?.[monster.type] || 2
}

/**
 * Calculate total battle points used in an encounter
 */
export function calculateUsedBattlePoints(monsters: MonsterInstance[]): number {
  return monsters.reduce((total, monster) => {
    // Count living creatures in this monster group
    const livingCreatures = monster.instances.filter(creature => !creature.isDefeated).length
    return total + (calculateMonsterBattlePoints(monster) * livingCreatures)
  }, 0)
}

/**
 * Calculate battle points from selected adversaries
 */
export function calculateSelectedAdversaryBattlePoints(selectedAdversaries: SelectedAdversary[]): number {
  return selectedAdversaries.reduce((total, adversary) => {
    return total + (adversary.battlePointCost * adversary.quantity)
  }, 0)
}

/**
 * Calculate available battle points for an encounter
 */
export function calculateAvailableBattlePoints(
  playerCount: number, 
  battleAdjustments: BattleAdjustment[]
): number {
  // Create adjustments object from battle adjustments using IDs for lookup
  const adjustmentsObj = battleAdjustments.reduce((obj, adj) => {
    // Find the corresponding ID in BATTLE_ADJUSTMENTS by matching name
    const adjustmentEntry = Object.entries(BATTLE_ADJUSTMENTS).find(([_, data]) => data.name === adj.name)
    if (adjustmentEntry) {
      obj[adjustmentEntry[0]] = adj.isActive // Use the ID as key
    }
    return obj
  }, {} as Record<string, boolean>)
  
  return calculateAvailablePoints(playerCount, adjustmentsObj)
}

/**
 * Create a new encounter with default values
 */
export function createNewEncounter(data: Partial<CreateEncounterData> = {}): Encounter {
  const now = new Date()
  
  return {
    id: generateId(),
    name: data.name || 'New Encounter',
    tier: data.tier || 1,
    playerCount: data.playerCount || 4,
    fearLevel: data.fearLevel || 0,
    countdownTimer: data.countdownTimer || 0,
    selectedAdversaries: data.selectedAdversaries || [],
    activeMonsters: data.activeMonsters || [],
    players: data.players || [],
    environmentalEffects: data.environmentalEffects || [],
    battleAdjustments: data.battleAdjustments || [],
    totalBattlePoints: 0, // Will be calculated
    usedBattlePoints: 0, // Will be calculated
    notes: data.notes || '',
    createdAt: now,
    lastModified: now
  }
}

/**
 * Create a creature instance with proper defaults
 */
export function createCreatureInstance(
  instanceNumber: number,
  maxHp: number,
  maxStress: number = 3
): CreatureInstance {
  return {
    id: generateId(),
    instanceNumber,
    currentHp: maxHp,
    currentStress: 0,
    statusEffects: [],
    isDefeated: false,
    notes: ''
  }
}

/**
 * Create a monster instance from GeneratedMonster data
 */
export function createMonsterInstanceFromGenerated(
  generatedMonster: GeneratedMonster,
  selectedAdversaryId: string = '',
  instanceCount: number = 1,
  displayOrder: number = 0
): MonsterInstance {
  const instances: CreatureInstance[] = []
  
  for (let i = 1; i <= instanceCount; i++) {
    instances.push(createCreatureInstance(
      i, 
      generatedMonster.stats.hitpoints, 
      generatedMonster.stats.stress
    ))
  }
  
  return {
    ...generatedMonster,
    selectedAdversaryId,
    instances,
    displayOrder,
    isActive: true
  }
}

/**
 * Legacy function for backward compatibility - converts old MonsterStats to new format
 */
export function createMonsterInstance(
  stats: GeneratedMonster, 
  selectedAdversaryId: string,
  instanceCount: number = 1,
  displayOrder: number = 0
): MonsterInstance {
  // Use the new function directly since we now expect GeneratedMonster
  return createMonsterInstanceFromGenerated(stats, selectedAdversaryId, instanceCount, displayOrder)
}

/**
 * Bridge function: Convert from GeneratedMonster to legacy MonsterStats
 */
export function convertGeneratedMonsterToLegacyStats(monster: GeneratedMonster): MonsterStats {
  return {
    name: monster.name,
    type: monster.stats.type as MonsterType,
    tier: monster.stats.tier,
    maxHp: monster.stats.hp,
    maxStress: monster.stats.stress,
    difficulty: monster.stats.difficulty || monster.stats.tier
  }
}

/**
 * Bridge function: Convert from legacy MonsterStats to GeneratedMonster
 */
export function convertLegacyStatsToGeneratedMonster(stats: MonsterStats): GeneratedMonster {
  return {
    id: generateId(),
    name: stats.name || 'Unnamed Monster',
    stats: {
      tier: stats.tier,
      type: stats.type as UtilMonsterType,
      hp: stats.maxHp,
      stress: stats.maxStress || 3,
      difficulty: stats.difficulty || calculateLegacyMonsterBattlePoints(stats),
      thresholds: {
        minor: Math.ceil(stats.maxHp * 0.33),
        major: Math.ceil(stats.maxHp * 0.66)
      }
    },
    features: [],
    abilities: []
  }
}

/**
 * Update creature HP with bounds checking
 */
export function updateCreatureHp(creature: CreatureInstance, newHp: number, maxHp: number): CreatureInstance {
  const clampedHp = Math.max(0, Math.min(maxHp, newHp))
  const isDefeated = clampedHp <= 0
  
  return {
    ...creature,
    currentHp: clampedHp,
    isDefeated
  }
}

/**
 * Update monster Stress with bounds checking
 */
export function updateCreatureStress(creature: CreatureInstance, newStress: number, maxStress: number): CreatureInstance {
  const clampedStress = Math.max(0, Math.min(maxStress, newStress))
  
  return {
    ...creature,
    currentStress: clampedStress
  }
}

/**
 * Add status effect to monster
 */
export function addCreatureStatusEffect(
  creature: CreatureInstance, 
  effect: StatusEffectInstance
): CreatureInstance {
  return {
    ...creature,
    statusEffects: [...creature.statusEffects, effect]
  }
}

/**
 * Remove status effect from monster
 */
export function removeCreatureStatusEffect(
  creature: CreatureInstance, 
  effectIndex: number
): CreatureInstance {
  return {
    ...creature,
    statusEffects: creature.statusEffects.filter((_, index) => index !== effectIndex)
  }
}

/**
 * Reorder monsters in encounter
 */
export function reorderMonsters(
  monsters: MonsterInstance[], 
  fromIndex: number, 
  toIndex: number
): MonsterInstance[] {
  const result = [...monsters]
  const [moved] = result.splice(fromIndex, 1)
  result.splice(toIndex, 0, moved)
  
  // Update display order
  return result.map((monster, index) => ({
    ...monster,
    displayOrder: index
  }))
}

/**
 * Export encounter to human-readable text format
 */
export function exportEncounterToText(encounter: Encounter): string {
  const lines: string[] = []
  
  // Header
  lines.push(`ENCOUNTER: ${encounter.name} (Tier ${encounter.tier})`)
  lines.push(`Battle Points: ${encounter.usedBattlePoints}/${encounter.totalBattlePoints}`)
  lines.push(`Players: ${encounter.playerCount}`)
  lines.push(`Fear: ${encounter.fearLevel}`)
  lines.push(`Countdown: ${encounter.countdownTimer}`)
  lines.push('')
  
  // Environmental Effects
  if (encounter.environmentalEffects.length > 0) {
    lines.push('ENVIRONMENT:')
    encounter.environmentalEffects.forEach(effect => {
      if (effect.isActive) {
        lines.push(`- ${effect.name}: ${effect.description}`)
      }
    })
    lines.push('')
  }
  
  // Monsters
  if ((encounter.activeMonsters || []).length > 0) {
    lines.push('MONSTERS:')
    encounter.activeMonsters?.forEach(monster => {
      monster.instances.forEach(instance => {
        const statusText = instance.statusEffects.length > 0 
          ? instance.statusEffects.map(e => 
              e.type === 'custom' ? e.customDescription : e.type
            ).join(', ')
          : 'None'
        
        lines.push(`- ${monster.name} #${instance.instanceNumber}`)
        lines.push(`  HP: ${instance.currentHp}/${monster.stats.maxHp}, Stress: ${instance.currentStress}/${monster.stats.maxStress}`)
        lines.push(`  Status: ${statusText}`)
        lines.push(`  Stats: AC ${monster.stats.ac}, Attack ${monster.stats.attack}, Damage ${monster.stats.damage}`)
        lines.push('')
      })
    })
  }
  
  // Players (if any)
  if (encounter.players.length > 0) {
    lines.push('PLAYERS:')
    encounter.players.forEach(player => {
      lines.push(`- ${player.name}: HP ${player.currentHp}/${player.maxHp}, Stress ${player.currentStress}/${player.maxStress}, Spotlight: ${player.inSpotlight ? 'Yes' : 'No'}`)
    })
    lines.push('')
  }
  
  // Notes
  if (encounter.notes) {
    lines.push('NOTES:')
    lines.push(encounter.notes)
  }
  
  return lines.join('\n')
}

/**
 * Create export data for encounter
 */
export function createEncounterExportData(encounter: Encounter): EncounterExportData {
  return {
    encounter,
    formatVersion: '1.0',
    exportedAt: new Date(),
    textFormat: exportEncounterToText(encounter)
  }
}

/**
 * Import encounter from text format
 */
export function importEncounterFromText(textData: string): EncounterImportResult {
  try {
    const lines = textData.split('\n').map(line => line.trim())
    const encounter = createNewEncounter()
    const warnings: string[] = []
    
    let currentSection = ''
    let currentMonster: Partial<MonsterInstance> | null = null
    
    for (const line of lines) {
      if (line.startsWith('ENCOUNTER:')) {
        const match = line.match(/ENCOUNTER:\s*(.+?)\s*\(Tier\s*(\d+)\)/)
        if (match) {
          encounter.name = match[1]
          encounter.tier = parseInt(match[2]) as EncounterTier
        }
      } else if (line.startsWith('Battle Points:')) {
        const match = line.match(/Battle Points:\s*(\d+)\/(\d+)/)
        if (match) {
          encounter.usedBattlePoints = parseInt(match[1])
          encounter.totalBattlePoints = parseInt(match[2])
        }
      } else if (line.startsWith('Players:')) {
        const match = line.match(/Players:\s*(\d+)/)
        if (match) {
          encounter.playerCount = parseInt(match[1])
        }
      } else if (line.startsWith('Fear:')) {
        const match = line.match(/Fear:\s*(\d+)/)
        if (match) {
          encounter.fearLevel = parseInt(match[1])
        }
      } else if (line.startsWith('Countdown:')) {
        const match = line.match(/Countdown:\s*(\d+)/)
        if (match) {
          encounter.countdownTimer = parseInt(match[1])
        }
      } else if (line === 'ENVIRONMENT:') {
        currentSection = 'environment'
      } else if (line === 'MONSTERS:') {
        currentSection = 'monsters'
      } else if (line === 'PLAYERS:') {
        currentSection = 'players'
      } else if (line === 'NOTES:') {
        currentSection = 'notes'
      } else if (line.startsWith('- ') && currentSection === 'monsters') {
        // Parse monster entry
        const match = line.match(/- (.+?) #(\d+) \((.+?)\)/)
        if (match) {
          const [, name, instanceNum, type] = match
          // Create basic monster (would need more sophisticated parsing for full stats)
          const monsterStats: MonsterStats = {
            name,
            type: type as MonsterType,
            tier: encounter.tier,
            maxHp: 20, // Default values - would need more sophisticated parsing
            currentHp: 20,
            maxStress: 10,
            currentStress: 0,
            ac: 10,
            attack: '+3',
            damage: '1d6',
            speed: '30 ft',
            abilities: [],
            features: [],
            battlePoints: 2
          }
          
          const monster = createMonsterInstance(monsterStats, 'imported-adversary', parseInt(instanceNum))
          encounter.activeMonsters = encounter.activeMonsters || []
          encounter.activeMonsters.push(monster)
        }
      }
    }
    
    return {
      success: true,
      encounter,
      warnings: warnings.length > 0 ? warnings : undefined
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown import error'
    }
  }
}

/**
 * Save encounter to localStorage
 */
export function saveEncounterToStorage(encounter: Encounter): void {
  const encounters = getStoredEncounters()
  const existingIndex = encounters.findIndex(e => e.id === encounter.id)
  
  if (existingIndex >= 0) {
    encounters[existingIndex] = encounter
  } else {
    encounters.push(encounter)
  }
  
  localStorage.setItem('daggerheart-encounters', JSON.stringify(encounters))
}

/**
 * Load encounter from localStorage
 */
export function loadEncounterFromStorage(id: string): Encounter | null {
  const encounters = getStoredEncounters()
  return encounters.find(e => e.id === id) || null
}

/**
 * Get all stored encounters
 */
export function getStoredEncounters(): Encounter[] {
  try {
    const stored = localStorage.getItem('daggerheart-encounters')
    if (!stored) return []
    
    const encounters = JSON.parse(stored)
    // Convert date strings back to Date objects
    return encounters.map((encounter: any) => ({
      ...encounter,
      createdAt: new Date(encounter.createdAt),
      lastModified: new Date(encounter.lastModified)
    }))
  } catch {
    return []
  }
}

/**
 * Delete encounter from localStorage
 */
export function deleteEncounterFromStorage(id: string): void {
  const encounters = getStoredEncounters()
  const filtered = encounters.filter(e => e.id !== id)
  localStorage.setItem('daggerheart-encounters', JSON.stringify(filtered))
}

/**
 * Get status effect color for display
 */
export function getStatusEffectColor(effect: StatusEffectInstance): string {
  const colorMap: Record<string, string> = {
    vulnerable: 'bg-red-100 text-red-800 border-red-300',
    constrained: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    marked: 'bg-blue-100 text-blue-800 border-blue-300',
    hidden: 'bg-gray-100 text-gray-800 border-gray-300',
    dazed: 'bg-purple-100 text-purple-800 border-purple-300',
    stunned: 'bg-orange-100 text-orange-800 border-orange-300',
    paralyzed: 'bg-red-100 text-red-800 border-red-300',
    prone: 'bg-green-100 text-green-800 border-green-300',
    grappled: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    restrained: 'bg-red-100 text-red-800 border-red-300',
    blinded: 'bg-gray-100 text-gray-800 border-gray-300',
    deafened: 'bg-gray-100 text-gray-800 border-gray-300',
    frightened: 'bg-purple-100 text-purple-800 border-purple-300',
    charmed: 'bg-pink-100 text-pink-800 border-pink-300',
    poisoned: 'bg-green-100 text-green-800 border-green-300',
    custom: 'bg-indigo-100 text-indigo-800 border-indigo-300'
  }
  
  return colorMap[effect.type] || colorMap.custom
}

/**
 * Get monster type color for badges
 */
export function getMonsterTypeColor(type: MonsterType): string {
  const colorMap: Record<MonsterType, string> = {
    Standard: 'bg-gray-100 text-gray-800 border-gray-300',
    Minion: 'bg-green-100 text-green-800 border-green-300',
    Bruiser: 'bg-red-100 text-red-800 border-red-300',
    Horde: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    Solo: 'bg-purple-100 text-purple-800 border-purple-300',
    Leader: 'bg-blue-100 text-blue-800 border-blue-300'
  }
  
  return colorMap[type] || colorMap.Standard
}

/**
 * Validate encounter data
 */
export function validateEncounter(encounter: Encounter): string[] {
  const errors: string[] = []
  
  if (!encounter.name.trim()) {
    errors.push('Encounter name is required')
  }
  
  if (encounter.playerCount < 1 || encounter.playerCount > 12) {
    errors.push('Player count must be between 1 and 12')
  }
  
  if (encounter.fearLevel < 0 || encounter.fearLevel > 12) {
    errors.push('Fear level must be between 0 and 12')
  }
  
  if (encounter.countdownTimer < 0) {
    errors.push('Countdown timer cannot be negative')
  }
  
  // Validate monsters
  (encounter.activeMonsters || []).forEach((monster, index) => {
    if (!monster.name.trim()) {
      errors.push(`Monster ${index + 1} name is required`)
    }
    
    if (monster.stats.currentHp < 0 || monster.stats.currentHp > monster.stats.maxHp) {
      errors.push(`Monster ${index + 1} HP is out of bounds`)
    }
    
    if (monster.stats.currentStress < 0 || monster.stats.currentStress > monster.stats.maxStress) {
      errors.push(`Monster ${index + 1} Stress is out of bounds`)
    }
  })
  
  return errors
}

/**
 * Check if encounter is over budget
 */
export function isEncounterOverBudget(encounter: Encounter): boolean {
  const usedPoints = calculateSelectedAdversaryBattlePoints(encounter.selectedAdversaries || [])
  const availablePoints = calculateAvailableBattlePoints(encounter.playerCount, encounter.battleAdjustments)
  return usedPoints > availablePoints
}

/**
 * Get encounter budget status
 */
export function getEncounterBudgetStatus(encounter: Encounter): {
  used: number;
  available: number;
  remaining: number;
  isOverBudget: boolean;
  percentUsed: number;
} {
  const used = calculateSelectedAdversaryBattlePoints(encounter.selectedAdversaries || [])
  const available = calculateAvailableBattlePoints(encounter.playerCount, encounter.battleAdjustments)
  const remaining = available - used
  const isOverBudget = used > available
  const percentUsed = available > 0 ? (used / available) * 100 : 0
  
  return {
    used,
    available,
    remaining,
    isOverBudget,
    percentUsed
  }
} 
'use client'

import { useState, memo, useCallback } from 'react'
import { ChevronDown, ChevronRight, X, Edit3, Plus, ChevronUp, Settings } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DiceRoller } from '@/components/DiceRoller'
import { 
  GeneratedMonster, 
  MonsterFeature, 
  MonsterType, 
  getAvailableFeatures 
} from '@/lib/monster-utils'
import { CreatureInstance, StatusEffectInstance } from '@/types/encounter'

// Monster type badge color mappings
const MONSTER_TYPE_COLORS = {
  minions: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-300' },
  solo: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-300' },
  standard: { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-300' },
  // Category-based colors for other types
  bruiser: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300' },
  horde: { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-300' },
  leader: { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-300' },
  ranged: { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-300' },
  skulk: { bg: 'bg-indigo-100', text: 'text-indigo-800', border: 'border-indigo-300' },
  support: { bg: 'bg-cyan-100', text: 'text-cyan-800', border: 'border-cyan-300' },
  social: { bg: 'bg-pink-100', text: 'text-pink-800', border: 'border-pink-300' }
} as const

interface MonsterStatBlockProps {
  /** The monster data */
  monster: GeneratedMonster
  /** Display variant */
  variant?: 'builder' | 'encounter'
  /** Index for encounter variant (for reordering) */
  index?: number
  /** Creature instances for encounter variant */
  instances?: CreatureInstance[]
  
  // Callbacks
  /** Called when monster name changes */
  onNameChange?: (monsterId: string, newName: string) => void
  /** Called when monster stats change */
  onStatsChange?: (monsterId: string, stats: Partial<GeneratedMonster['stats']>) => void
  /** Called when a feature changes */
  onFeatureChange?: (monsterId: string, featureIndex: number, newFeature: MonsterFeature) => void
  /** Called when export is requested */
  onExport?: (monster: GeneratedMonster) => void
  /** Called when regeneration is requested */
  onRegenerate?: () => void
  
  // Encounter-specific callbacks
  /** Called when monster should be removed from encounter */
  onRemove?: (monsterId: string) => void
  /** Called when monster should be reordered */
  onReorder?: (fromIndex: number, toIndex: number) => void
  /** Called when creature HP changes */
  onCreatureHpChange?: (monsterId: string, creatureId: string, newHp: number) => void
  /** Called when creature stress changes */
  onCreatureStressChange?: (monsterId: string, creatureId: string, newStress: number) => void
  /** Called when creature defeated status changes */
  onCreatureToggleDefeated?: (monsterId: string, creatureId: string) => void
  /** Called when creature status effect changes */
  onCreatureStatusEffectChange?: (monsterId: string, creatureId: string, effects: StatusEffectInstance[]) => void
  /** Called when creature instance is added */
  onAddCreatureInstance?: (monsterId: string) => void
  /** Called when creature instance is removed */
  onRemoveCreatureInstance?: (monsterId: string, creatureId: string) => void
  
  // Display options
  /** Whether to show controls (default: true) */
  showControls?: boolean
  /** Whether stats are editable (default: true) */
  editable?: boolean
  /** Additional CSS classes */
  className?: string
}

interface HealthCircleProps {
  /** Current value */
  current: number
  /** Maximum value */
  max: number
  /** Type of health */
  type: 'hp' | 'stress'
  /** Callback when value changes */
  onChange: (value: number) => void
}

const HealthCircle = memo(function HealthCircle({ current, max, type, onChange }: HealthCircleProps) {
  const circles = Array.from({ length: max }, (_, i) => {
    const isFilled = i < current
    return (
      <button
        key={i}
        onClick={() => onChange(isFilled ? current - 1 : current + 1)}
        className={`w-6 h-6 rounded-full border-2 transition-colors touch-target ${
          isFilled 
            ? type === 'hp' 
              ? 'bg-red-500 border-red-600' 
              : 'bg-purple-500 border-purple-600'
            : 'bg-transparent border-gray-400 hover:border-gray-600'
        }`}
        title={`${type.toUpperCase()}: ${current}/${max}`}
      />
    )
  })

  return (
    <div className="space-y-1">
      <div className="text-xs font-medium text-muted-foreground uppercase">
        {type}
      </div>
      <div className="flex gap-1 flex-wrap">
        {circles}
      </div>
    </div>
  )
})

function MonsterStatBlock({
  monster,
  variant = 'builder',
  index,
  instances = [],
  onNameChange,
  onStatsChange,
  onFeatureChange,
  onExport,
  onRegenerate,
  onRemove,
  onReorder,
  onCreatureHpChange,
  onCreatureStressChange,
  onCreatureToggleDefeated,
  onCreatureStatusEffectChange,
  onAddCreatureInstance,
  onRemoveCreatureInstance,
  showControls = true,
  editable = true,
  className = ''
}: MonsterStatBlockProps) {
  const [isEditingName, setIsEditingName] = useState(false)
  const [nameInput, setNameInput] = useState(monster.name)
  const [isEditingStats, setIsEditingStats] = useState(false)
  const [statsInput, setStatsInput] = useState({
    difficulty: monster.stats.difficulty.toString(),
    hitpoints: monster.stats.hitpoints.toString(),
    stress: monster.stats.stress.toString(),
    attack: monster.stats.attack,
    damage: monster.stats.damage,
    threshold: monster.stats.threshold
  })
  const [expandedFeatures, setExpandedFeatures] = useState<Set<string>>(new Set())
  const [openDropdowns, setOpenDropdowns] = useState<Set<string>>(new Set())

  const handleNameSave = useCallback(() => {
    if (nameInput.trim() !== monster.name) {
      onNameChange?.(monster.id, nameInput.trim())
    }
    setIsEditingName(false)
  }, [nameInput, monster.name, monster.id, onNameChange])

  const handleNameKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleNameSave()
    } else if (e.key === 'Escape') {
      setNameInput(monster.name)
      setIsEditingName(false)
    }
  }, [handleNameSave, monster.name])

  const handleStatsSave = useCallback(() => {
    try {
      const difficulty = parseInt(statsInput.difficulty)
      const hitpoints = parseInt(statsInput.hitpoints)
      const stress = parseInt(statsInput.stress)

      // Validation
      if (isNaN(difficulty) || difficulty < 1 || difficulty > 50) {
        throw new Error('Difficulty must be between 1 and 50')
      }
      if (isNaN(hitpoints) || hitpoints < 1 || hitpoints > 999) {
        throw new Error('HP must be between 1 and 999')
      }
      if (isNaN(stress) || stress < 0 || stress > 99) {
        throw new Error('Stress must be between 0 and 99')
      }
      if (!statsInput.attack.trim()) {
        throw new Error('Attack cannot be empty')
      }
      if (!statsInput.damage.trim()) {
        throw new Error('Damage cannot be empty')
      }

      // Update monster stats
      onStatsChange?.(monster.id, {
        difficulty,
        hitpoints,
        stress,
        attack: statsInput.attack.trim(),
        damage: statsInput.damage.trim(),
        threshold: statsInput.threshold.trim()
      })

      setIsEditingStats(false)
    } catch (error) {
      console.error('Stat validation error:', error)
      // Keep editing mode open for correction
    }
  }, [statsInput, monster.id, onStatsChange])

  const handleStatsKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleStatsSave()
    } else if (e.key === 'Escape') {
      setStatsInput({
        difficulty: monster.stats.difficulty.toString(),
        hitpoints: monster.stats.hitpoints.toString(),
        stress: monster.stats.stress.toString(),
        attack: monster.stats.attack,
        damage: monster.stats.damage,
        threshold: monster.stats.threshold
      })
      setIsEditingStats(false)
    }
  }, [handleStatsSave, monster.stats])

  const toggleFeatureExpansion = useCallback((featureKey: string) => {
    const newExpanded = new Set(expandedFeatures)
    if (newExpanded.has(featureKey)) {
      newExpanded.delete(featureKey)
    } else {
      newExpanded.add(featureKey)
    }
    setExpandedFeatures(newExpanded)
  }, [expandedFeatures])

  const toggleDropdown = useCallback((featureKey: string) => {
    const newOpen = new Set(openDropdowns)
    if (newOpen.has(featureKey)) {
      newOpen.delete(featureKey)
    } else {
      newOpen.clear() // Close all other dropdowns
      newOpen.add(featureKey)
    }
    setOpenDropdowns(newOpen)
  }, [openDropdowns])

  const getFeatureType = (featureName: string): string => {
    if (featureName.toLowerCase().includes('passive') || featureName.includes('(X)')) return 'Passive'
    if (featureName.toLowerCase().includes('reaction')) return 'Reaction'
    return 'Action'
  }

  const getTypeColor = (type: string) => {
    const typeKey = type.toLowerCase() as keyof typeof MONSTER_TYPE_COLORS
    return MONSTER_TYPE_COLORS[typeKey] || MONSTER_TYPE_COLORS.standard
  }

  const typeColor = getTypeColor(monster.type)

  // Parse threshold values
  const getThresholdValues = useCallback(() => {
    if (monster.stats.threshold === "N/A") {
      return { minor: 0, major: 0, severe: 0 }
    }
    const parts = monster.stats.threshold.split(' / ')
    return {
      minor: parseInt(parts[0]) || 0,
      major: parseInt(parts[1]) || 0,
      severe: parseInt(parts[1]) || 0 // Assuming severe is same as major for now
    }
  }, [monster.stats.threshold])

  const thresholds = getThresholdValues()

  // Check if any creature instance is defeated (for encounter variant)
  const hasDefeatedCreatures = instances.some(creature => creature.isDefeated)
  const allCreaturesDefeated = instances.every(creature => creature.isDefeated)

  return (
    <Card className={`fantasy-card bg-background/50 border-2 w-full max-w-md transition-all duration-300 ${
      variant === 'encounter' && allCreaturesDefeated 
        ? 'border-gray-400 opacity-60 grayscale' 
        : 'border-accent/30'
    } ${className}`}>
      <CardContent className="p-3 sm:p-4 md:p-6 space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <div className="flex flex-col w-full">
            <div className="flex w-full items-center justify-between gap-2 mb-1">
              {editable && isEditingName ? (
                <Input
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  onBlur={handleNameSave}
                  onKeyDown={handleNameKeyDown}
                  className="text-lg sm:text-2xl font-bold bg-transparent border-none outline-none text-foreground hover:bg-accent/10 focus:bg-accent/10 px-2 py-1 rounded w-fit min-w-[120px] max-w-full"
                  autoFocus
                />
              ) : (
                <h3 
                  className={`text-lg sm:text-2xl font-bold ${
                    editable ? 'cursor-pointer hover:text-accent transition-colors' : ''
                  } flex items-center gap-1`}
                  onClick={() => editable && setIsEditingName(true)}
                >
                  {monster.name || 'Unnamed Monster'}
                  {editable && <Edit3 className="w-4 h-4 opacity-50" />}
                </h3>
              )}
              
              {/* Encounter-specific controls */}
              {variant === 'encounter' && showControls && (
                <div className="flex items-center gap-1">
                  {/* Reorder Controls */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onReorder?.(index!, index! - 1)}
                    disabled={index === 0}
                    className="h-6 w-6 hover:bg-accent/20"
                    title="Move up"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onReorder?.(index!, index! + 1)}
                    className="h-6 w-6 hover:bg-accent/20"
                    title="Move down"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                  
                  {/* Edit Stats */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsEditingStats(!isEditingStats)}
                    className="h-6 w-6 hover:bg-accent/20"
                    title="Edit monster stats"
                  >
                    <Settings className="h-4 w-4" />
                  </Button>
                  
                  {/* Remove Monster */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onRemove?.(monster.id)}
                    className="h-6 w-6 hover:bg-destructive hover:text-destructive-foreground"
                    title="Remove monster"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
              
              {/* Builder-specific controls */}
              {variant === 'builder' && showControls && (
                <div className="flex items-center gap-2">
                  <div className="bg-accent/20 text-accent px-2 sm:px-3 py-1 rounded-full font-bold text-sm sm:text-base whitespace-nowrap">
                    {monster.type}, Tier {monster.tier}
                  </div>
                </div>
              )}
            </div>
            
            {/* Type badge for encounter variant */}
            {variant === 'encounter' && (
              <div className="flex items-center gap-2 ml-2">
                <Badge 
                  variant="outline" 
                  className={`px-2 py-1 text-xs font-medium ${typeColor.bg} ${typeColor.text} ${typeColor.border}`}
                >
                  {monster.type}
                </Badge>
                <div className="text-accent font-semibold text-sm">
                  Tier {monster.tier}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Stats Layout */}
        {variant === 'builder' ? (
          <BuilderStatsLayout 
            monster={monster}
            thresholds={thresholds}
            isEditing={isEditingStats}
            statsInput={statsInput}
            onStatsInputChange={setStatsInput}
            onStatsKeyDown={handleStatsKeyDown}
          />
        ) : (
          <EncounterStatsLayout
            monster={monster}
            thresholds={thresholds}
            isEditing={isEditingStats}
            statsInput={statsInput}
            onStatsInputChange={setStatsInput}
            onStatsKeyDown={handleStatsKeyDown}
          />
        )}

        {/* Features */}
        <FeaturesSection
          monster={monster}
          variant={variant}
          expandedFeatures={expandedFeatures}
          openDropdowns={openDropdowns}
          onFeatureChange={onFeatureChange}
          onToggleExpansion={toggleFeatureExpansion}
          onToggleDropdown={toggleDropdown}
          getFeatureType={getFeatureType}
          editable={editable}
        />

        {/* Creature Instances (Encounter only) */}
        {variant === 'encounter' && (
          <CreatureInstancesSection
            monster={monster}
            instances={instances}
            onCreatureHpChange={onCreatureHpChange}
            onCreatureStressChange={onCreatureStressChange}
            onCreatureToggleDefeated={onCreatureToggleDefeated}
            onAddCreatureInstance={onAddCreatureInstance}
            onRemoveCreatureInstance={onRemoveCreatureInstance}
            isEditingStats={isEditingStats}
            statsInput={statsInput}
            onStatsInputChange={setStatsInput}
            onStatsKeyDown={handleStatsKeyDown}
            onStatsSave={handleStatsSave}
          />
        )}

        {/* Action Bar */}
        {variant === 'builder' && showControls && (
          <div className="bg-transparent pt-1 flex items-center gap-2">
            <div className="flex items-center gap-2 flex-1">
              <Button
                onClick={() => onExport?.(monster)}
                className="flex-1 bg-accent hover:bg-accent/80 text-background font-semibold py-2.5 sm:py-2 px-3 rounded text-sm transition-colors min-h-[44px] sm:min-h-0"
              >
                Export
              </Button>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                onClick={onRegenerate}
                className="bg-transparent hover:bg-muted/80 text-foreground font-semibold py-2.5 sm:py-2 px-3 rounded text-sm transition-colors min-h-[44px] sm:min-h-0"
              >
                <span className="text-base sm:text-lg hover:scale-105 transition-transform duration-300 inline-block">🔄</span>
              </Button>
            </div>
          </div>
        )}

      </CardContent>
    </Card>
  )
}

// Sub-components for different layouts and sections
function BuilderStatsLayout({ monster, thresholds, isEditing, statsInput, onStatsInputChange, onStatsKeyDown }: any) {
  if (isEditing) {
    return (
      <div className="space-y-2">
        <div className="grid grid-cols-3 gap-2">
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">DIFFICULTY</label>
            <Input
              type="number"
              value={statsInput.difficulty}
              onChange={(e) => onStatsInputChange((prev: any) => ({ ...prev, difficulty: e.target.value }))}
              onKeyDown={onStatsKeyDown}
              className="h-8 text-center"
              min="1"
              max="50"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">HP</label>
            <Input
              type="number"
              value={statsInput.hitpoints}
              onChange={(e) => onStatsInputChange((prev: any) => ({ ...prev, hitpoints: e.target.value }))}
              onKeyDown={onStatsKeyDown}
              className="h-8 text-center"
              min="1"
              max="999"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">STRESS</label>
            <Input
              type="number"
              value={statsInput.stress}
              onChange={(e) => onStatsInputChange((prev: any) => ({ ...prev, stress: e.target.value }))}
              onKeyDown={onStatsKeyDown}
              className="h-8 text-center"
              min="0"
              max="99"
            />
          </div>
        </div>
        
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">THRESHOLD</label>
          <Input
            value={statsInput.threshold}
            onChange={(e) => onStatsInputChange((prev: any) => ({ ...prev, threshold: e.target.value }))}
            onKeyDown={onStatsKeyDown}
            className="h-8 text-center"
            placeholder="5 / 10"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">ATTACK</label>
            <Input
              value={statsInput.attack}
              onChange={(e) => onStatsInputChange((prev: any) => ({ ...prev, attack: e.target.value }))}
              onKeyDown={onStatsKeyDown}
              className="h-8 text-center font-mono"
              placeholder="1d20+5"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">DAMAGE</label>
            <Input
              value={statsInput.damage}
              onChange={(e) => onStatsInputChange((prev: any) => ({ ...prev, damage: e.target.value }))}
              onKeyDown={onStatsKeyDown}
              className="h-8 text-center font-mono"
              placeholder="2d6+3"
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {/* Row 1: DIFFICULTY, HP, STRESS */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
        <div className="bg-gradient-to-br from-purple-900/20 to-purple-950/20 border border-green-500/30 p-1.5 sm:p-2 rounded-xl text-center">
          <div className="text-[10px] sm:text-xs text-accent uppercase font-semibold tracking-wide mb-0.5">DIFFICULTY</div>
          <div className="font-bold text-base sm:text-lg text-foreground">{monster.stats.difficulty}</div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-900/20 to-purple-950/20 border border-green-500/30 p-1.5 sm:p-2 rounded-xl text-center">
          <div className="text-[10px] sm:text-xs text-accent uppercase font-semibold tracking-wide mb-0.5">HP</div>
          <div className="font-bold text-base sm:text-lg text-foreground">{monster.stats.hitpoints}</div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-900/20 to-purple-950/20 border border-green-500/30 p-1.5 sm:p-2 rounded-xl text-center">
          <div className="text-[10px] sm:text-xs text-accent uppercase font-semibold tracking-wide mb-0.5">STRESS</div>
          <div className="font-bold text-base sm:text-lg text-foreground">{monster.stats.stress}</div>
        </div>
      </div>

      {/* Row 2: THRESHOLD (Full Width) */}
      <div className="grid grid-cols-1">
        <div className="bg-gradient-to-br from-purple-900/20 to-purple-950/20 border border-purple-500/30 p-1.5 sm:p-2 rounded-xl text-center">
          <div className="text-[10px] sm:text-xs text-accent uppercase font-semibold tracking-wide mb-1">THRESHOLD</div>
          <div className="text-xs text-foreground">
            {monster.stats.threshold === "N/A" ? (
              <span className="text-sm sm:text-lg text-muted-foreground">No Threshold (Dies in one hit)</span>
            ) : (
              <>
                <span className="text-foreground text-[10px] sm:text-sm font-light italic">Minor</span>
                <span className="text-foreground text-sm sm:text-base mx-1 sm:mx-2 font-light"> | </span>
                <span className="text-foreground text-lg sm:text-xl font-bold">{monster.stats.threshold.split(' / ')[0]}</span>
                <span className="text-foreground text-sm sm:text-base mx-1 sm:mx-2 font-light"> | </span>
                <span className="text-foreground text-[10px] sm:text-sm font-light italic">Major</span>
                <span className="text-foreground text-sm sm:text-base mx-1 sm:mx-2 font-light"> | </span>
                <span className="text-foreground text-lg sm:text-xl font-bold">{monster.stats.threshold.split(' / ')[1]}</span>
                <span className="text-foreground text-sm sm:text-base mx-1 font-light"> | </span>
                <span className="text-foreground text-[10px] sm:text-sm font-light italic">Severe</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Row 3: ATTACK (1 column), DAMAGE (2 columns) */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
        <div className="flex flex-col items-center justify-center bg-gradient-to-br from-purple-900/20 to-purple-950/20 border border-red-400/30 p-1.5 sm:p-2 rounded-xl text-center">
          <div className="text-[10px] sm:text-xs text-accent uppercase font-semibold tracking-wide mb-0.5">ATTACK</div>
          <div className="font-bold text-base sm:text-lg text-foreground">
            <DiceRoller>{monster.stats.attack}</DiceRoller>
          </div>
        </div>
        
        <div className="flex flex-col items-center justify-center bg-gradient-to-br from-purple-900/20 to-purple-950/20 border border-red-400/30 p-1.5 sm:p-2 rounded-xl text-center col-span-2">
          <div className="text-[10px] sm:text-xs text-accent uppercase font-semibold tracking-wide mb-0.5">DAMAGE</div>
          <div className="font-bold text-base sm:text-lg text-foreground">
            <DiceRoller className="text-2xl">{monster.stats.damage}</DiceRoller>
          </div>
        </div>
      </div>
    </div>
  )
}

function EncounterStatsLayout({ monster, thresholds, isEditing, statsInput, onStatsInputChange, onStatsKeyDown }: any) {
  if (isEditing) {
    return (
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">ATTACK</label>
          <Input
            value={statsInput.attack}
            onChange={(e) => onStatsInputChange((prev: any) => ({ ...prev, attack: e.target.value }))}
            onKeyDown={onStatsKeyDown}
            className="h-8 text-center font-mono"
            placeholder="1d20+5"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">DAMAGE</label>
          <Input
            value={statsInput.damage}
            onChange={(e) => onStatsInputChange((prev: any) => ({ ...prev, damage: e.target.value }))}
            onKeyDown={onStatsKeyDown}
            className="h-8 text-center font-mono"
            placeholder="2d6+3"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 flex-wrap">
        {/* Difficulty */}
        <div className="stat-display">
          <span className="text-xs font-medium text-muted-foreground">DIFFICULTY</span>
          <span className="text-lg font-bold">{monster.stats.difficulty}</span>
        </div>
        {/* Threshold */}
        <div className="stat-display">
          <span className="text-xs font-medium text-muted-foreground">THRESHOLD</span>
          <span className="text-sm flex items-center">
            <span className="text-foreground text-[10px] sm:text-sm font-light italic">Minor</span>
            <span className="text-foreground text-sm sm:text-base mx-1 sm:mx-2 font-light"> | </span>
            <span className="text-foreground text-lg sm:text-xl font-bold">{thresholds.minor}</span>
            <span className="text-foreground text-sm sm:text-base mx-1 sm:mx-2 font-light"> | </span>
            <span className="text-foreground text-[10px] sm:text-sm font-light italic">Major</span>
            <span className="text-foreground text-sm sm:text-base mx-1 sm:mx-2 font-light"> | </span>
            <span className="text-foreground text-lg sm:text-xl font-bold">{thresholds.major}</span>
            <span className="text-foreground text-sm sm:text-base mx-1 font-light"> | </span>
            <span className="text-foreground text-[10px] sm:text-sm font-light italic">Severe</span>
          </span>
        </div>
      </div>

      {/* Attack and Damage */}
      <div className="grid grid-cols-2 gap-2">
        <div className="h-12 border border-border rounded-lg p-2 bg-background hover:bg-accent/10 transition-colors">
          <div className="text-center">
            <div className="text-xs text-muted-foreground">ATTACK</div>
            <div className="font-mono text-lg">
              <DiceRoller ariaLabel={`Roll attack for ${monster.name}`}>
                {monster.stats.attack}
              </DiceRoller>
            </div>
          </div>
        </div>
        <div className="h-12 border border-border rounded-lg p-2 bg-background hover:bg-accent/10 transition-colors">
          <div className="text-center">
            <div className="text-xs text-muted-foreground">DAMAGE</div>
            <div className="font-mono text-lg">
              <DiceRoller ariaLabel={`Roll damage for ${monster.name}`}>
                {monster.stats.damage}
              </DiceRoller>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FeaturesSection({ 
  monster, 
  variant, 
  expandedFeatures, 
  openDropdowns, 
  onFeatureChange, 
  onToggleExpansion, 
  onToggleDropdown, 
  getFeatureType, 
  editable 
}: any) {
  const availableFeatures = editable ? getAvailableFeatures(monster.type as MonsterType) : []

  return (
    <div className="mb-4 sm:mb-6">
      <h4 className="text-base sm:text-lg font-bold text-foreground mb-2 sm:mb-3">Features:</h4>
      <div className="space-y-2">
        {monster.selectedFeatures
          .map((feature: MonsterFeature, originalIndex: number) => ({ feature, originalIndex }))
          .sort((a: any, b: any) => {
            const typeA = getFeatureType(a.feature.name)
            const typeB = getFeatureType(b.feature.name)
            const typeOrder: { [key: string]: number } = { 'Passive': 0, 'Action': 1, 'Reaction': 2 }
            return typeOrder[typeA] - typeOrder[typeB]
          })
          .map(({ feature, originalIndex }: any) => {
            const featureKey = `${monster.id}-${originalIndex}`
            const isExpanded = expandedFeatures.has(featureKey)
            const isDropdownOpen = openDropdowns.has(featureKey)
            const featureType = getFeatureType(feature.name)
            
            return (
              <div key={originalIndex} className="group bg-muted/20 rounded-md border border-accent/20 relative">
                <div className="flex items-center p-3 hover:bg-accent/5 transition-colors">
                  <span 
                    className={`text-xs px-2 py-1 rounded-full font-semibold mr-2 ${
                      featureType === 'Action' ? 'bg-blue-500/20 text-blue-300' :
                      featureType === 'Reaction' ? 'bg-red-500/20 text-red-300' :
                      'bg-gray-500/20 text-gray-300'
                    }`}
                  >
                    {featureType}
                  </span>
                  
                  {/* Feature name with optional dropdown */}
                  <div className="flex items-center flex-1 relative">
                    {editable && variant === 'builder' ? (
                      <div
                        onClick={() => onToggleDropdown(featureKey)}
                        className="flex items-center cursor-pointer"
                      >
                        <span className="text-accent font-semibold text-xs sm:text-sm">
                          {feature.name}
                        </span>
                        <ChevronDown className="h-4 w-4 text-accent font-semibold ml-1" />
                      </div>
                    ) : (
                      <span className="text-accent font-semibold text-xs sm:text-sm">
                        {feature.name}
                      </span>
                    )}
                    
                    {/* Dropdown Options */}
                    {isDropdownOpen && editable && (
                      <>
                        <div
                          className="fixed inset-0 z-40"
                          onClick={() => onToggleDropdown(featureKey)}
                        />
                        
                        <div className="absolute bottom-full left-0 z-[60] bg-background border border-accent/30 rounded-lg shadow-xl min-w-48 max-h-48 overflow-y-auto mb-1">
                          {availableFeatures.map((availableFeature: MonsterFeature, idx: number) => (
                            <div
                              key={idx}
                              onClick={(e) => {
                                e.stopPropagation()
                                onFeatureChange?.(monster.id, originalIndex, availableFeature)
                                onToggleDropdown(featureKey)
                              }}
                              className={`px-3 py-2 text-sm cursor-pointer transition-colors first:rounded-t-lg last:rounded-b-lg ${
                                availableFeature.name === feature.name
                                  ? 'bg-accent/20 text-accent font-semibold'
                                  : 'text-foreground hover:bg-accent/10'
                              }`}
                            >
                              {availableFeature.name}
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 ml-2 flex-1 justify-end">
                    <button
                      onClick={() => onToggleExpansion(featureKey)}
                      className="text-muted-foreground hover:text-accent transition-colors flex items-center text-right"
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-5 w-5" />
                      ) : (
                        <ChevronRight className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>
                
                <div className={`transition-transform duration-300 ease-in-out overflow-hidden ${
                  isExpanded ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'
                }`}>
                  <div className="px-3 pb-3 border-t border-accent/10">
                    <p className="text-sm text-muted-foreground leading-relaxed mt-2">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
      </div>
    </div>
  )
}

function CreatureInstancesSection({ 
  monster, 
  instances, 
  onCreatureHpChange, 
  onCreatureStressChange, 
  onCreatureToggleDefeated, 
  onAddCreatureInstance, 
  onRemoveCreatureInstance,
  isEditingStats,
  statsInput,
  onStatsInputChange,
  onStatsKeyDown,
  onStatsSave
}: any) {
  return (
    <div className="space-y-3 border-t border-border/50 pt-4">
      {isEditingStats && (
        <div className="space-y-3 mb-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">MAX HP</label>
              <Input
                type="number"
                value={statsInput.hitpoints}
                onChange={(e) => onStatsInputChange((prev: any) => ({ ...prev, hitpoints: e.target.value }))}
                onKeyDown={onStatsKeyDown}
                className="h-8 text-center"
                min="1"
                max="999"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">MAX STRESS</label>
              <Input
                type="number"
                value={statsInput.stress}
                onChange={(e) => onStatsInputChange((prev: any) => ({ ...prev, stress: e.target.value }))}
                onKeyDown={onStatsKeyDown}
                className="h-8 text-center"
                min="0"
                max="99"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">DIFFICULTY</label>
              <Input
                type="number"
                value={statsInput.difficulty}
                onChange={(e) => onStatsInputChange((prev: any) => ({ ...prev, difficulty: e.target.value }))}
                onKeyDown={onStatsKeyDown}
                className="h-8 text-center"
                min="1"
                max="50"
              />
            </div>
          </div>
          
          {/* Save/Cancel buttons */}
          <div className="flex gap-2 justify-end pt-2 border-t border-border/50">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onStatsInputChange({
                  difficulty: monster.stats.difficulty.toString(),
                  hitpoints: monster.stats.hitpoints.toString(),
                  stress: monster.stats.stress.toString(),
                  attack: monster.stats.attack,
                  damage: monster.stats.damage,
                  threshold: monster.stats.threshold
                })
              }}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={onStatsSave}
              className="text-xs"
            >
              Save Stats
            </Button>
          </div>
        </div>
      )}

      {/* Individual Creature Instances */}
      {instances.map((creature: CreatureInstance, creatureIndex: number) => (
        <div key={creature.id} className="space-y-2 bg-background/30 rounded-lg p-3 border border-border/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-medium">
                #{creature.instanceNumber} {monster.name}
              </h4>
              {creature.isDefeated && (
                <Badge variant="destructive" className="text-xs">
                  💀 Defeated
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Status Effects:</span>
              {creature.statusEffects.map((effect: StatusEffectInstance, i: number) => (
                <Badge key={i} variant="secondary" className="text-xs">
                  {effect.type} {effect.duration && `(${effect.duration})`}
                </Badge>
              ))}
              <Button variant="ghost" size="icon" className="h-6 w-6">
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          </div>
          
          <div className="flex gap-6">
            <HealthCircle
              current={creature.currentHp}
              max={monster.stats.hitpoints}
              type="hp"
              onChange={(newHp) => onCreatureHpChange?.(monster.id, creature.id, newHp)}
            />
            <HealthCircle
              current={creature.currentStress}
              max={monster.stats.stress}
              type="stress"
              onChange={(newStress) => onCreatureStressChange?.(monster.id, creature.id, newStress)}
            />
          </div>

          {/* Quick Actions for Individual Creature */}
          <div className="flex gap-2">
            <Button
              variant={creature.isDefeated ? "default" : "destructive"}
              onClick={() => onCreatureToggleDefeated?.(monster.id, creature.id)}
              className="flex-1 h-8 text-xs"
            >
              {creature.isDefeated ? "💚 Revive" : "💀 Mark Defeated"}
            </Button>
            {instances.length > 1 && (
              <Button
                variant="outline"
                onClick={() => onRemoveCreatureInstance?.(monster.id, creature.id)}
                className="h-8 text-xs hover:bg-destructive hover:text-destructive-foreground"
              >
                <X className="w-3 h-3" />
              </Button>
            )}
          </div>
        </div>
      ))}

      {/* Add Instance Button */}
      <Button
        variant="outline"
        onClick={() => onAddCreatureInstance?.(monster.id)}
        className="w-full h-8 text-xs border-dashed btn-mobile"
      >
        <Plus className="w-3 h-3 mr-1" />
        Add Instance
      </Button>
    </div>
  )
}

// Export the main component with React.memo for performance
export default memo(MonsterStatBlock) 
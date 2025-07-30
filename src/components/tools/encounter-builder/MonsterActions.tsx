'use client'

import { memo, useCallback, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { MonsterInstance } from '@/types/encounter'
import { useDiceRollHistory } from '@/hooks/useDiceRollHistory'
import { rollDiceExpression } from '@/lib/dice-utils'
import { Sword, Shield, Zap, Dice6 } from 'lucide-react'

interface MonsterActionsProps {
  /** Monster instance data */
  monster: MonsterInstance
  /** Compact mode for smaller displays */
  compact?: boolean
}

interface DiceAction {
  /** Action identifier */
  id: string
  /** Display name */
  name: string
  /** Dice expression */
  dice: string
  /** Action type */
  type: 'attack' | 'damage' | 'save' | 'ability' | 'custom'
  /** Description */
  description?: string
  /** Icon component */
  icon?: React.ComponentType<{ className?: string }>
  /** Custom color class */
  colorClass?: string
}

const MonsterActions = memo(({ monster, compact = false }: MonsterActionsProps) => {
  const { addRoll } = useDiceRollHistory()

  // Parse monster stats to create dice actions
  const diceActions = useMemo((): DiceAction[] => {
    const actions: DiceAction[] = []
    
    // Attack action
    if (monster.stats.attack && monster.stats.attack.trim() !== '') {
      actions.push({
        id: 'attack',
        name: 'Attack',
        dice: monster.stats.attack,
        type: 'attack',
        description: 'Roll to hit',
        icon: Sword,
        colorClass: 'text-red-600 border-red-300 hover:bg-red-50'
      })
    }
    
    // Damage action
    if (monster.stats.damage && monster.stats.damage.trim() !== '') {
      actions.push({
        id: 'damage',
        name: 'Damage',
        dice: monster.stats.damage,
        type: 'damage',
        description: 'Roll damage',
        icon: Shield,
        colorClass: 'text-orange-600 border-orange-300 hover:bg-orange-50'
      })
    }
    
    // Parse abilities for dice expressions
    monster.stats.abilities.forEach((ability, index) => {
      // Look for dice expressions like "2d6", "1d8+2", etc.
      const diceMatches = ability.match(/(\d+d\d+(?:[+\-]\d+)?)/gi)
      if (diceMatches) {
        diceMatches.forEach((dice, diceIndex) => {
          // Extract ability name (first few words before the dice)
          const abilityName = ability.split(/\d+d\d+/)[0].trim().slice(0, 15) || `Ability ${index + 1}`
          
          actions.push({
            id: `ability-${index}-${diceIndex}`,
            name: abilityName,
            dice: dice,
            type: 'ability',
            description: ability,
            icon: Zap,
            colorClass: 'text-purple-600 border-purple-300 hover:bg-purple-50'
          })
        })
      }
    })
    
    // Parse features for dice expressions
    monster.stats.features.forEach((feature, index) => {
      const diceMatches = feature.match(/(\d+d\d+(?:[+\-]\d+)?)/gi)
      if (diceMatches) {
        diceMatches.forEach((dice, diceIndex) => {
          const featureName = feature.split(/\d+d\d+/)[0].trim().slice(0, 15) || `Feature ${index + 1}`
          
          actions.push({
            id: `feature-${index}-${diceIndex}`,
            name: featureName,
            dice: dice,
            type: 'custom',
            description: feature,
            icon: Dice6,
            colorClass: 'text-blue-600 border-blue-300 hover:bg-blue-50'
          })
        })
      }
    })
    
    return actions
  }, [monster.stats])

  const handleDiceRoll = useCallback((action: DiceAction) => {
    try {
      const rollData = rollDiceExpression(action.dice)
      
      // Add roll to history with context
      addRoll(rollData, `${monster.stats.name} ${action.name}`)
      
      // Optional: Log the roll for debugging
      console.log(`${monster.stats.name} rolled ${action.name}: ${action.dice}`, rollData)
    } catch (error) {
      console.error('Failed to roll dice:', error)
    }
  }, [addRoll, monster.stats.name])

  if (diceActions.length === 0) {
    return null
  }

  return (
    <Card className="bg-muted/20 border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <Dice6 className="w-4 h-4" />
          Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        
        {/* Primary Actions (Attack/Damage) */}
        {diceActions.filter(action => ['attack', 'damage'].includes(action.type)).length > 0 && (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              {diceActions
                .filter(action => ['attack', 'damage'].includes(action.type))
                .map(action => (
                  <Button
                    key={action.id}
                    variant="outline"
                    onClick={() => handleDiceRoll(action)}
                    className={`h-12 font-mono text-sm ${action.colorClass} transition-colors`}
                    title={action.description}
                  >
                    <div className="text-center">
                      <div className="flex items-center gap-1 justify-center mb-1">
                        {action.icon && <action.icon className="w-3 h-3" />}
                        <span className="text-xs font-medium uppercase tracking-wide">
                          {action.name}
                        </span>
                      </div>
                      <div className="font-bold">
                        {action.dice}
                      </div>
                    </div>
                  </Button>
                ))}
            </div>
          </div>
        )}

        {/* Separator if there are both primary and secondary actions */}
        {diceActions.filter(action => ['attack', 'damage'].includes(action.type)).length > 0 && 
         diceActions.filter(action => !['attack', 'damage'].includes(action.type)).length > 0 && (
          <Separator />
        )}

        {/* Secondary Actions (Abilities/Features) */}
        {diceActions.filter(action => !['attack', 'damage'].includes(action.type)).length > 0 && (
          <div className="space-y-2">
            {!compact && (
              <div className="text-xs text-muted-foreground font-medium">
                Special Actions
              </div>
            )}
            <div className="grid grid-cols-1 gap-2">
              {diceActions
                .filter(action => !['attack', 'damage'].includes(action.type))
                .map(action => (
                  <Button
                    key={action.id}
                    variant="outline"
                    onClick={() => handleDiceRoll(action)}
                    className={`h-10 justify-start font-mono text-sm ${action.colorClass} transition-colors`}
                    title={action.description}
                  >
                    <div className="flex items-center gap-3 w-full">
                      <div className="flex items-center gap-1.5">
                        {action.icon && <action.icon className="w-3 h-3" />}
                        <span className="text-xs font-medium">
                          {action.name}
                        </span>
                      </div>
                      <div className="ml-auto">
                        <Badge 
                          variant="outline" 
                          className="font-mono text-xs px-2 py-0.5"
                        >
                          {action.dice}
                        </Badge>
                      </div>
                    </div>
                  </Button>
                ))}
            </div>
          </div>
        )}

        {/* Quick Roll All Actions */}
        {diceActions.length > 2 && !compact && (
          <>
            <Separator />
            <div className="flex justify-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  diceActions.forEach((action, index) => {
                    setTimeout(() => handleDiceRoll(action), index * 200)
                  })
                }}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Roll All Actions
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
})

export default MonsterActions 
'use client'

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useEncounterState } from '@/hooks/useEncounterState'
import { useBattlePoints } from '@/hooks/useBattlePoints'
import { Minus, Plus, Timer, Users, Skull, Swords } from 'lucide-react'

interface EncounterHeaderProps {}

export default function EncounterHeader({}: EncounterHeaderProps) {
  const { state, dispatch } = useEncounterState()
  const { availablePoints, usedPoints, isOverBudget, basePoints, adjustmentTotal } = useBattlePoints()
  
  // Countdown timer state (manual stepper)
  const [countdownValue, setCountdownValue] = useState(state.encounter.countdownTimer || 0)
  const [countdownInput, setCountdownInput] = useState(countdownValue.toString())

  // Update countdown in encounter state
  const updateCountdown = useCallback((value: number) => {
    setCountdownValue(value)
    dispatch({ type: 'SET_COUNTDOWN_TIMER', payload: value })
    setCountdownInput(value.toString())
  }, [dispatch])

  const handleCountdownInputChange = (value: string) => {
    if (/^\d{0,4}$/.test(value)) {
      setCountdownInput(value)
    }
  }

  const commitCountdownValue = () => {
    const numValue = parseInt(countdownInput) || 0
    const finalValue = Math.max(0, Math.min(9999, numValue))
    updateCountdown(finalValue)
  }

  const incrementCountdown = () => {
    const newValue = Math.min(9999, countdownValue + 1)
    updateCountdown(newValue)
  }

  const decrementCountdown = () => {
    const newValue = Math.max(0, countdownValue - 1)
    updateCountdown(newValue)
  }

  // Fear management functions
  const handleIncrementFear = () => {
    dispatch({ type: 'INCREMENT_FEAR' })
  }

  const handleDecrementFear = () => {
    dispatch({ type: 'DECREMENT_FEAR' })
  }

  // Fear shake animation
  const [isShaking, setIsShaking] = useState(false)
  const triggerShake = useCallback(() => {
    setIsShaking(true)
    setTimeout(() => setIsShaking(false), 300)
  }, [])

  const handleIncrementFearWithShake = () => {
    handleIncrementFear()
    triggerShake()
  }

  return (
    <Card className="fantasy border-accent/30 bg-card/95 backdrop-blur-sm">
      <CardContent className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          
          {/* Battle Points Section */}
          <div className="flex w-full sm:w-1/3 flex-row sm:flex-col items-center justify-between sm:justify-center gap-3">
            <div className="flex items-center gap-2">
              <Swords className="w-5 h-5 text-accent" />
              <span className="font-semibold text-foreground">Battle Points</span>
            </div>
            <div className="flex items-center gap-2 pr-8 sm:pr-0">
              <Badge 
                variant={isOverBudget ? "destructive" : "secondary"}
                className={`px-3 text-lg sm:text-xl text-accent font-mono ${
                  isOverBudget ? 'animate-pulse' : ''
                }`}
              >
                {usedPoints}/{availablePoints}
              </Badge>
              {isOverBudget && (
                <span className="text-xs text-red-500 font-medium">
                  Over Budget
                </span>
              )}
            </div>
          </div>

          <Separator orientation="vertical" className="hidden md:block h-12 mx-auto" />

          {/* Fear Tracker Section */}
          <div className="flex w-full sm:w-1/3 flex-row sm:flex-col items-center justify-between sm:justify-center gap-2">
            <div className="flex items-center gap-2">
                <Skull className="w-5 h-5 text-accent" />
                <span className="font-semibold text-foreground">Fear</span>
            </div>
            <div className={`flex items-center ${
               isShaking ? 'animate-pulse' : ''
             }`}>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleDecrementFear}
                disabled={state.encounter.fearLevel === 0}
                className="h-8 w-8 rounded-md border-1 bg-background/25"
              >
                <Minus className="h-4 w-4" />
              </Button>
              
              <div className="h-11 sm:h-8 px-5 flex items-center justify-center text-center font-mono min-w-[60px]">
                <span className="text-purple-700 text-lg sm:text-xl font-semibold">
                  {state.encounter.fearLevel}/12
                </span>
              </div>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={handleIncrementFearWithShake}
                className="h-8 w-8 roundedmd rounded-1 bg-background/25"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
          

          <Separator orientation="vertical" className="hidden md:block h-12 mx-auto" />

          {/* Countdown Timer Section */}
          <div className="flex flex-row sm:flex-col w-full sm:w-1/3 items-center justify-between sm:justify-end gap-5 sm:gap-3">
            <div className="flex items-center gap-2">
            <Timer className="w-5 h-5 text-accent" />
            <span className="font-semibold text-foreground">Countdown</span>
            </div>
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="icon"
                onClick={decrementCountdown}
                disabled={countdownValue === 0}
                className="h-8 w-8 rounded-md border-1 bg-background/25"
              >
                <Minus className="h-4 w-4" />
              </Button>
              
              <Input
                type="number"
                value={countdownInput}
                onChange={(e) => handleCountdownInputChange(e.target.value)}
                onBlur={commitCountdownValue}
                onKeyDown={(e) => { if (e.key === 'Enter') commitCountdownValue() }}
                className="h-8 w-16 border-0 bg-transparent text-center font-mono text-lg sm:text-xl focus-visible:ring-0 focus-visible:ring-offset-0 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield]"
                min="0"
                max="9999"
              />
              
              <Button
                variant="ghost"
                size="icon"
                onClick={incrementCountdown}
                className="h-8 w-8 rounded-md border-1 bg-background/25"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

        </div>

        {/* Mobile-only section with encounter info */}
        <div className="md:hidden mt-4 pt-4 border-t border-border/50">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>{state.encounter.playerCount} Players</span>
            </div>
            <div className="flex items-center gap-2">
              <span>Tier {state.encounter.tier}</span>
            </div>
            <div className="text-xs">
              {state.encounter.name || 'New Encounter'}
            </div>
          </div>
        </div>

      </CardContent>
    </Card>
  )
} 
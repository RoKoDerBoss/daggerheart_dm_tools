'use client'

import { useState, memo, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useEncounter } from '@/contexts/EncounterContext'
import { useBattlePoints } from '@/hooks/useBattlePoints'
import { ADVERSARY_TYPES, getAdversariesByCategory } from '@/data/combat/adversaries'
import { BATTLE_ADJUSTMENTS, getAdjustmentsByCategory } from '@/data/combat/battle-points'
import { EncounterTier } from '@/types/encounter'
import { Plus, Minus, Users, Settings, Sword, X, Info } from 'lucide-react'
import { Label } from '@/components/ui/label'

interface EncounterSidebarProps {}

function EncounterSidebar({}: EncounterSidebarProps) {
  const { state, dispatch, actions } = useEncounter()
  const { } = useBattlePoints()
  
  // Local state for encounter name input
  const [nameInput, setNameInput] = useState(state.encounter.name)
  
  // Local state for tooltip visibility (for mobile click support)
  const [openTooltips, setOpenTooltips] = useState<Set<string>>(new Set())

  const toggleTooltip = useCallback((adjustmentId: string) => {
    setOpenTooltips(prev => {
      const newSet = new Set(prev)
      if (newSet.has(adjustmentId)) {
        newSet.delete(adjustmentId)
      } else {
        newSet.add(adjustmentId)
      }
      return newSet
    })
  }, [])

  const handleNameChange = useCallback((value: string) => {
    setNameInput(value)
    dispatch({ type: 'SET_ENCOUNTER_NAME', payload: value })
  }, [dispatch])

  const handleTierChange = useCallback((value: string) => {
    const tier = parseInt(value) as EncounterTier
    dispatch({ type: 'SET_TIER', payload: tier })
  }, [dispatch])

  const handlePlayerCountChange = useCallback((value: string) => {
    const count = parseInt(value) || 4
    const clampedCount = Math.max(1, Math.min(12, count))
    dispatch({ type: 'SET_PLAYER_COUNT', payload: clampedCount })
  }, [dispatch])

  const handleAddAdversary = useCallback((adversaryId: string) => {
    if (adversaryId && ADVERSARY_TYPES[adversaryId]) {
      const adversaryType = ADVERSARY_TYPES[adversaryId]
      
      // Dispatch action to add selected adversary (this will update battle points)
      dispatch({ 
        type: 'ADD_SELECTED_ADVERSARY', 
        payload: { 
          adversaryTypeId: adversaryId, 
          quantity: 1 
        } 
      })
    }
  }, [dispatch])

  const handleQuantityChange = useCallback((adversaryId: string, change: number) => {
    // Find the selected adversary in the encounter state
    const selectedAdversary = state.encounter.selectedAdversaries?.find(
      (adv: any) => adv.adversaryTypeId === adversaryId
    )
    
    if (selectedAdversary) {
      const newQuantity = selectedAdversary.quantity + change
      if (newQuantity <= 0) {
        dispatch({ type: 'REMOVE_SELECTED_ADVERSARY', payload: selectedAdversary.id })
      } else {
        dispatch({ 
          type: 'UPDATE_SELECTED_ADVERSARY_QUANTITY', 
          payload: { id: selectedAdversary.id, quantity: newQuantity } 
        })
      }
    }
  }, [state.encounter.selectedAdversaries, dispatch])

  const handleRemoveAdversary = useCallback((adversaryId: string) => {
    // Find the selected adversary in the encounter state
    const selectedAdversary = state.encounter.selectedAdversaries?.find(
      (adv: any) => adv.adversaryTypeId === adversaryId
    )
    
    if (selectedAdversary) {
      dispatch({ type: 'REMOVE_SELECTED_ADVERSARY', payload: selectedAdversary.id })
    }
  }, [state.encounter.selectedAdversaries, dispatch])

  const handleActivateAdversary = useCallback((adversaryId: string) => {
    // Find the selected adversary in the encounter state
    const selectedAdversary = state.encounter.selectedAdversaries?.find(
      (adv: any) => adv.adversaryTypeId === adversaryId
    )
    
    if (selectedAdversary && !selectedAdversary.isActive) {
      dispatch({ type: 'ACTIVATE_ADVERSARY', payload: selectedAdversary.id })
    }
  }, [state.encounter.selectedAdversaries, dispatch])

  const handleAdjustmentToggle = useCallback((adjustmentId: string, checked: boolean) => {
    const adjustment = BATTLE_ADJUSTMENTS[adjustmentId]
    if (adjustment) {
      if (checked) {
        actions.addBattleAdjustment({
          name: adjustment.name,
          modifier: adjustment.modifier,
          isActive: true,
          description: adjustment.description
        })
      } else {
        // Find and remove the adjustment
        const index = state.encounter.battleAdjustments.findIndex((adj) => adj.name === adjustment.name)
        if (index >= 0) {
          actions.removeBattleAdjustment(index)
        }
      }
    }
  }, [actions, state.encounter.battleAdjustments])

  // Get all adversaries for dropdown
  const allAdversaries = Object.values(ADVERSARY_TYPES)
  
  const easierAdjustments = getAdjustmentsByCategory('easier')
  const harderAdjustments = getAdjustmentsByCategory('harder')

  return (
    <div className="space-y-6">
      
      {/* Encounter Setup */}
      <Card className="fantasy-card bg-background/50 border-2 border-accent/30">
        <CardContent className="p-4 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-accent" />
            <span className="text-lg font-semibold">Setup</span>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Encounter Name
            </label>
            <Input
              value={nameInput}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="New Encounter"
              className="mobile-input placeholder:text-muted-foreground/50"
            />
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
            <div className="flex flex-col w-full sm:w-1/2 space-y-2">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Tier
              </label>
              <Select
                value={state.encounter.tier.toString()}
                onValueChange={handleTierChange}
              >
                <SelectTrigger className="mobile-input border-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Tier 1</SelectItem>
                  <SelectItem value="2">Tier 2</SelectItem>
                  <SelectItem value="3">Tier 3</SelectItem>
                  <SelectItem value="4">Tier 4</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex flex-col w-full sm:w-1/2 space-y-2">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-1">
                Players
              </label>
              <Input
                value={state.encounter.playerCount}
                onChange={(e) => handlePlayerCountChange(e.target.value)}
                min="1"
                max="12"
                className="mobile-input"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Adversaries */}
      <Card className="fantasy-card bg-background/50 border-2 border-accent/30">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <Sword className="w-5 h-5 text-accent" />
            Adversaries
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 space-y-6">
          
          {/* Adversary Selection */}
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Add Adversaries
              </label>
              <Select value="" onValueChange={handleAddAdversary}>
                <SelectTrigger className="mobile-input">
                  <SelectValue placeholder="Select a monster type..." />
                </SelectTrigger>
                <SelectContent>
                  {allAdversaries.map((adversary) => (
                    <SelectItem key={adversary.id} value={adversary.id} className="group">
                      <div className="flex w-full items-center justify-between space-x-2">
                        <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs text-muted-foreground group-hover:text-background transition-none">
                                {adversary.cost} pts
                            </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                            <span>{adversary.icon}</span>
                            <span>{adversary.name}</span>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Selected Adversaries Tags */}
            {state.encounter.selectedAdversaries && state.encounter.selectedAdversaries.length > 0 && (
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none text-muted-foreground">
                  Selected Monsters
                </label>
                <div className="flex flex-wrap gap-2">
                  {state.encounter.selectedAdversaries.map((selectedAdversary: any) => {
                    const adversaryType = ADVERSARY_TYPES[selectedAdversary.adversaryTypeId]
                    if (!adversaryType) return null
                    
                    return (
                      <div
                        key={selectedAdversary.id}
                        className="flex w-full items-center justify-between gap-1 px-3 py-2 rounded-lg border bg-card"
                      >
                        <div className="flex flex-1 items-center gap-2">
                             <span className="text-sm">{adversaryType.icon}</span>
                             <span className="text-sm font-medium">{adversaryType.name}</span>
                             {selectedAdversary.isActive && (
                               <Badge variant="secondary" className="text-xs">Active</Badge>
                             )}
                         </div>
                         <div className="flex items-center gap-1 ml-2">
                           <Button
                             variant="ghost"
                             size="icon"
                             onClick={() => handleQuantityChange(selectedAdversary.adversaryTypeId, -1)}
                             className="h-6 w-6 hover:bg-accent"
                           >
                             <Minus className="h-3 w-3" />
                           </Button>
                           <span className="text-sm font-medium w-8 text-center">
                             {selectedAdversary.quantity}
                           </span>
                           <Button
                             variant="ghost"
                             size="icon"
                             onClick={() => handleQuantityChange(selectedAdversary.adversaryTypeId, 1)}
                             className="h-6 w-6 hover:bg-accent"
                           >
                             <Plus className="h-3 w-3" />
                           </Button>
                         </div>
                         <Button
                           variant="ghost"
                           size="icon"
                           onClick={() => !selectedAdversary.isActive ? handleActivateAdversary(selectedAdversary.adversaryTypeId) : undefined}
                           className="h-6 w-6 hover:bg-accent ml-1"
                           disabled={selectedAdversary.isActive}
                         >
                           {selectedAdversary.isActive ? '✓' : '▶'}
                         </Button>
                         <Button
                           variant="ghost"
                           size="icon"
                           onClick={() => handleRemoveAdversary(selectedAdversary.adversaryTypeId)}
                           className="h-6 w-6 hover:bg-destructive hover:text-destructive-foreground ml-1"
                         >
                           <X className="h-3 w-3" />
                         </Button>
                       </div>
                     )
                   })}
                 </div>
               </div>
             )}
           </div>
        </CardContent>
      </Card>

      {/* Battle Adjustments */}
      <Card className="fantasy-card bg-background/50 border-2 border-accent/30">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <Settings className="w-5 h-5 text-accent" />
            Adjustments
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 space-y-6">
          
          {/* Easier Adjustments */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-green-600 dark:text-green-400">
              Easier
            </h4>
            <div className="space-y-4">
              {easierAdjustments.map((adjustment) => {
                const isActive = state.encounter.battleAdjustments.some((adj) => adj.name === adjustment.name)
                return (
                  <TooltipProvider key={adjustment.id}>
                    <div className="flex flex-row w-full items-center justify-between">
                      <div className="flex space-x-2 items-center">
                        {/* Checkbox */}
                        <div className="mobile-checkbox-wrapper">
                          <Checkbox
                            id={adjustment.id}
                            checked={isActive}
                            onCheckedChange={(checked) => handleAdjustmentToggle(adjustment.id, checked as boolean)}
                            className="mobile-checkbox"
                          />
                        </div>
                        {/* Badge */}
                        <div className="flex items-center">
                          <Badge variant="outline" className="text-xs px-2 py-0.5 bg-green-50 text-green-800 shadow-sm">
                            {adjustment.modifier > 0 ? '+' : ''}{adjustment.modifier}
                          </Badge>
                        </div>
                        {/* Label */}
                        <div className="flex flex-wrap items-center justify-start">
                          <Label
                            htmlFor={adjustment.id}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex items-center gap-2"
                          >
                            {adjustment.name}
                          </Label>
                        </div>
                      </div>  
                      {/* Tooltip */}
                      <div className="flex items-center">
                        <Tooltip 
                            open={openTooltips.has(adjustment.id)}
                            onOpenChange={(open) => {
                              if (open) {
                                setOpenTooltips(prev => new Set(prev).add(adjustment.id))
                              } else {
                                setOpenTooltips(prev => {
                                  const newSet = new Set(prev)
                                  newSet.delete(adjustment.id)
                                  return newSet
                                })
                              }
                            }}
                          >
                            <TooltipTrigger asChild>
                              <Info 
                                className="!h-3 !w-3 text-muted-foreground/90 hover:text-foreground" 
                                onClick={() => toggleTooltip(adjustment.id)}
                              />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="text-xs leading-relaxed">{adjustment.description}</p>
                            </TooltipContent>
                          </Tooltip>
                      </div>
                    </div>
                  </TooltipProvider>
                )
              })}
            </div>
          </div>

          <Separator />

          {/* Harder Adjustments */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-red-600 dark:text-red-400">
              Harder
            </h4>
            <div className="space-y-4">
              {harderAdjustments.map((adjustment) => {
                const isActive = state.encounter.battleAdjustments.some((adj) => adj.name === adjustment.name)
                return (
                  <TooltipProvider key={adjustment.id}>
                    <div className="flex flex-row w-full items-center justify-between">
                      <div className="flex space-x-2 items-center">
                        {/* Checkbox */}
                        <div className="mobile-checkbox-wrapper">
                          <Checkbox
                            id={adjustment.id}
                            checked={isActive}
                            onCheckedChange={(checked) => handleAdjustmentToggle(adjustment.id, checked as boolean)}
                            className="mobile-checkbox"
                          />
                        </div>
                        {/* Badge */}
                        <div className="flex items-center">
                          <Badge variant="outline" className="text-xs px-2 py-0.5 bg-red-50 text-red-800 shadow-sm">
                            {adjustment.modifier > 0 ? '+' : ''}{adjustment.modifier}
                          </Badge>
                        </div>
                        {/* Label */}
                        <div className="flex flex-wrap items-center justify-start">
                          <Label
                            htmlFor={adjustment.id}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex items-center gap-2"
                          >
                            {adjustment.name}
                          </Label>
                        </div>
                      </div>  
                      {/* Tooltip */}
                      <div className="flex items-center">
                        <Tooltip 
                            open={openTooltips.has(adjustment.id)}
                            onOpenChange={(open) => {
                              if (open) {
                                setOpenTooltips(prev => new Set(prev).add(adjustment.id))
                              } else {
                                setOpenTooltips(prev => {
                                  const newSet = new Set(prev)
                                  newSet.delete(adjustment.id)
                                  return newSet
                                })
                              }
                            }}
                          >
                            <TooltipTrigger asChild>
                              <Info 
                                className="!h-3 !w-3 text-muted-foreground/90 hover:text-foreground" 
                                onClick={() => toggleTooltip(adjustment.id)}
                              />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="text-xs leading-relaxed">{adjustment.description}</p>
                            </TooltipContent>
                          </Tooltip>
                      </div>
                    </div>
                  </TooltipProvider>
                )
              })}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Memoize component for performance optimization
export default memo(EncounterSidebar)
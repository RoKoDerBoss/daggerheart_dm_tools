'use client'

import { memo, useCallback, useState } from 'react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Badge } from '@/components/ui/badge'
import { Heart, Zap, AlertTriangle } from 'lucide-react'

interface MonsterHealthTrackerProps {
  /** Monster ID for tracking */
  monsterId: string
  /** Monster name for display */
  monsterName: string
  /** Current HP */
  currentHp: number
  /** Maximum HP */
  maxHp: number
  /** Current Stress */
  currentStress: number
  /** Maximum Stress */
  maxStress: number
  /** Whether monster is defeated */
  isDefeated?: boolean
  /** Callback when HP changes */
  onHpChange: (newHp: number) => void
  /** Callback when Stress changes */
  onStressChange: (newStress: number) => void
  /** Compact mode for smaller displays */
  compact?: boolean
}

interface HealthCircleProps {
  /** Type of health being tracked */
  type: 'hp' | 'stress'
  /** Current value */
  current: number
  /** Maximum value */
  max: number
  /** Callback when value changes */
  onChange: (value: number) => void
  /** Whether to show in compact mode */
  compact?: boolean
  /** Whether this monster is defeated */
  isDefeated?: boolean
}

const HealthCircle = memo(({ type, current, max, onChange, compact = false, isDefeated = false }: HealthCircleProps) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  
  // Calculate health percentage for color coding
  const percentage = max > 0 ? (current / max) * 100 : 0
  
  // Determine status and colors
  const getHealthStatus = () => {
    if (isDefeated || current === 0) return 'defeated'
    if (percentage <= 25) return 'critical'
    if (percentage <= 50) return 'warning'
    return 'healthy'
  }
  
  const healthStatus = getHealthStatus()
  
  const getHealthColors = () => {
    if (type === 'hp') {
      switch (healthStatus) {
        case 'defeated': return { fill: 'bg-gray-400', border: 'border-gray-500', hover: 'hover:bg-gray-500' }
        case 'critical': return { fill: 'bg-red-600', border: 'border-red-700', hover: 'hover:bg-red-700' }
        case 'warning': return { fill: 'bg-orange-500', border: 'border-orange-600', hover: 'hover:bg-orange-600' }
        case 'healthy': return { fill: 'bg-red-500', border: 'border-red-600', hover: 'hover:bg-red-600' }
      }
    } else { // stress
      switch (healthStatus) {
        case 'defeated': return { fill: 'bg-gray-400', border: 'border-gray-500', hover: 'hover:bg-gray-500' }
        case 'critical': return { fill: 'bg-purple-600', border: 'border-purple-700', hover: 'hover:bg-purple-700' }
        case 'warning': return { fill: 'bg-purple-500', border: 'border-purple-600', hover: 'hover:bg-purple-600' }
        case 'healthy': return { fill: 'bg-purple-400', border: 'border-purple-500', hover: 'hover:bg-purple-500' }
      }
    }
  }
  
  const colors = getHealthColors()
  const circleSize = compact ? 'w-4 h-4' : 'w-6 h-6'
  
  // Create circles array
  const circles = Array.from({ length: max }, (_, i) => {
    const isFilled = i < current
    const isHovered = hoveredIndex !== null && i <= hoveredIndex
    const isPreview = hoveredIndex !== null && !isFilled && isHovered
    
    return (
      <TooltipProvider key={i}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={() => {
                const newValue = isFilled ? current - 1 : current + 1
                onChange(Math.max(0, Math.min(max, newValue)))
              }}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
              disabled={isDefeated}
              className={`
                ${circleSize} rounded-full border-2 transition-all duration-200 transform
                ${isFilled 
                  ? `${colors.fill} ${colors.border}` 
                  : `bg-transparent border-gray-400 hover:border-gray-600`
                }
                ${isPreview ? `${colors.fill} opacity-50` : ''}
                ${!isDefeated ? `${colors.hover} hover:scale-110 active:scale-95` : 'cursor-not-allowed opacity-50'}
                focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-1
              `}
              title={`${type.toUpperCase()}: Set to ${i + 1}/${max}`}
            />
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-xs">
              {isFilled ? `Remove ${type}` : `Add ${type}`} (Set to {i + 1}/{max})
            </p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
  })

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1">
          {type === 'hp' ? (
            <Heart className={`${compact ? 'w-3 h-3' : 'w-4 h-4'} text-red-500`} />
          ) : (
            <Zap className={`${compact ? 'w-3 h-3' : 'w-4 h-4'} text-purple-500`} />
          )}
          <span className={`${compact ? 'text-xs' : 'text-sm'} font-medium text-muted-foreground uppercase`}>
            {type}
          </span>
        </div>
        
        {/* Status indicator */}
        {healthStatus === 'critical' && (
          <AlertTriangle className="w-3 h-3 text-red-500 animate-pulse" />
        )}
        
        {/* Current/Max display */}
        <Badge 
          variant="outline" 
          className={`text-xs font-mono ${
            healthStatus === 'critical' ? 'border-red-500 text-red-700' :
            healthStatus === 'warning' ? 'border-orange-500 text-orange-700' :
            'border-gray-300'
          }`}
        >
          {current}/{max}
        </Badge>
      </div>
      
      {/* Circles */}
      <div className={`flex gap-1 flex-wrap ${compact ? 'max-w-[120px]' : 'max-w-[200px]'}`}>
        {circles}
      </div>
      
      {/* Health status text */}
      {!compact && healthStatus !== 'healthy' && (
        <div className={`text-xs font-medium ${
          healthStatus === 'defeated' ? 'text-gray-500' :
          healthStatus === 'critical' ? 'text-red-600' :
          'text-orange-600'
        }`}>
          {healthStatus === 'defeated' ? 'Defeated' :
           healthStatus === 'critical' ? 'Critical!' :
           'Low'}
        </div>
      )}
    </div>
  )
})

function MonsterHealthTracker({
  monsterId,
  monsterName,
  currentHp,
  maxHp,
  currentStress,
  maxStress,
  isDefeated = false,
  onHpChange,
  onStressChange,
  compact = false
}: MonsterHealthTrackerProps) {
  
  const handleHpChange = useCallback((newHp: number) => {
    onHpChange(newHp)
  }, [onHpChange])

  const handleStressChange = useCallback((newStress: number) => {
    onStressChange(newStress)
  }, [onStressChange])

  return (
    <div className={`space-y-4 ${isDefeated ? 'opacity-60' : ''}`}>
      {!compact && (
        <div className="flex items-center gap-2">
          <h4 className="text-sm font-medium text-foreground">{monsterName} Health</h4>
          {isDefeated && (
            <Badge variant="destructive" className="text-xs">
              Defeated
            </Badge>
          )}
        </div>
      )}
      
      <div className={`grid ${compact ? 'grid-cols-1 gap-3' : 'grid-cols-1 md:grid-cols-2 gap-6'}`}>
        {/* HP Tracker */}
        <HealthCircle
          type="hp"
          current={currentHp}
          max={maxHp}
          onChange={handleHpChange}
          compact={compact}
          isDefeated={isDefeated}
        />
        
        {/* Stress Tracker */}
        <HealthCircle
          type="stress"
          current={currentStress}
          max={maxStress}
          onChange={handleStressChange}
          compact={compact}
          isDefeated={isDefeated}
        />
      </div>
      
      {/* Quick Actions */}
      {!compact && !isDefeated && (
        <div className="flex gap-2 pt-2 border-t border-border/50">
          <button
            onClick={() => handleHpChange(0)}
            className="text-xs text-red-600 hover:text-red-700 hover:underline transition-colors"
          >
            Mark Defeated
          </button>
          <span className="text-xs text-muted-foreground">•</span>
          <button
            onClick={() => {
              handleHpChange(maxHp)
              handleStressChange(0)
            }}
            className="text-xs text-green-600 hover:text-green-700 hover:underline transition-colors"
          >
            Full Heal
          </button>
        </div>
      )}
    </div>
  )
}

// Memoize for performance
export default memo(MonsterHealthTracker) 
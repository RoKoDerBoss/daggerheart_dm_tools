/**
 * Custom hook for battle points calculation
 * Provides optimized battle points calculations with <100ms update time
 */

import { useMemo, useCallback } from 'react';
import { useEncounter } from '@/contexts/EncounterContext';
import { 
  BattleAdjustment, 
  MonsterStats, 
  UseBattlePointsReturn 
} from '@/types/encounter';
import { 
  calculateMonsterBattlePoints, 
  calculateUsedBattlePoints, 
  calculateSelectedAdversaryBattlePoints,
  calculateAvailableBattlePoints 
} from '@/lib/encounter-utils';
import { BATTLE_ADJUSTMENTS, calculateBasePoints } from '@/data/combat/battle-points';

/**
 * Hook for managing battle points calculation
 */
export function useBattlePoints(): UseBattlePointsReturn {
  const { state, actions } = useEncounter();

  // Memoized battle points calculation for performance
  const battlePointsData = useMemo(() => {
    const used = calculateSelectedAdversaryBattlePoints(state.encounter.selectedAdversaries || []);
    const available = calculateAvailableBattlePoints(
      state.encounter.playerCount, 
      state.encounter.battleAdjustments
    );
    const remaining = available - used;
    const isOverBudget = used > available;

    return {
      used,
      available,
      remaining,
      isOverBudget,
      basePoints: calculateBasePoints(state.encounter.playerCount),
      adjustmentTotal: state.encounter.battleAdjustments.reduce((total, adj) => 
        adj.isActive ? total + adj.modifier : total, 0
      )
    };
  }, [
    state.encounter.selectedAdversaries, 
    state.encounter.playerCount, 
    state.encounter.battleAdjustments
  ]);

  // Memoized functions for performance
  const calculateMonsterPoints = useCallback((monster: MonsterStats): number => {
    return calculateMonsterBattlePoints(monster);
  }, []);

  const addAdjustment = useCallback((adjustment: BattleAdjustment) => {
    actions.addBattleAdjustment(adjustment);
  }, [actions]);

  const removeAdjustment = useCallback((index: number) => {
    actions.removeBattleAdjustment(index);
  }, [actions]);

  const toggleAdjustment = useCallback((index: number) => {
    actions.toggleBattleAdjustment(index);
  }, [actions]);

  // Quick adjustment presets
  const addQuickAdjustment = useCallback((adjustmentId: keyof typeof BATTLE_ADJUSTMENTS) => {
    const adjustment = BATTLE_ADJUSTMENTS[adjustmentId];
    if (adjustment) {
      const battleAdjustment: BattleAdjustment = {
        name: adjustment.name,
        modifier: adjustment.modifier,
        isActive: true,
        description: adjustment.description
      };
      addAdjustment(battleAdjustment);
    }
  }, [addAdjustment]);

  // Battle points analysis
  const getBattlePointsAnalysis = useCallback(() => {
    const { used, available, remaining, isOverBudget } = battlePointsData;
    const percentUsed = available > 0 ? (used / available) * 100 : 0;
    
    let status: 'under' | 'balanced' | 'over' | 'way-over' = 'under';
    
    if (isOverBudget) {
      status = remaining < -2 ? 'way-over' : 'over';
    } else if (percentUsed >= 80) {
      status = 'balanced';
    } else {
      status = 'under';
    }

    return {
      status,
      percentUsed,
      recommendation: getRecommendation(status, remaining),
      color: getStatusColor(status)
    };
  }, [battlePointsData]);

  // Get monsters grouped by battle point cost
  const getMonstersByPointCost = useCallback(() => {
    const monsters = state.encounter.activeMonsters || [];
    const grouped = monsters.reduce((acc, monster) => {
      const cost = calculateMonsterBattlePoints(monster.stats);
      if (!acc[cost]) {
        acc[cost] = [];
      }
      acc[cost].push(monster);
      return acc;
    }, {} as Record<number, typeof monsters>);

    return Object.entries(grouped)
      .map(([cost, monsters]) => ({
        cost: parseInt(cost),
        count: monsters.length,
        monsters,
        totalCost: parseInt(cost) * monsters.length
      }))
      .sort((a, b) => b.cost - a.cost);
  }, [state.encounter.activeMonsters]);

  return {
    availablePoints: battlePointsData.available,
    usedPoints: battlePointsData.used,
    remainingPoints: battlePointsData.remaining,
    isOverBudget: battlePointsData.isOverBudget,
    adjustments: state.encounter.battleAdjustments,
    calculateMonsterPoints,
    addAdjustment,
    removeAdjustment,
    toggleAdjustment,
    addQuickAdjustment,
    getBattlePointsAnalysis,
    getMonstersByPointCost,
    basePoints: battlePointsData.basePoints,
    adjustmentTotal: battlePointsData.adjustmentTotal
  };
}

/**
 * Get recommendation based on battle points status
 */
function getRecommendation(status: string, remaining: number): string {
  switch (status) {
    case 'under':
      return remaining > 2 
        ? 'Consider adding more monsters or increasing difficulty'
        : 'Room for a few more monsters or adjustments';
    case 'balanced':
      return 'Well-balanced encounter';
    case 'over':
      return 'Slightly over budget - consider removing a monster or adding easier adjustments';
    case 'way-over':
      return 'Significantly over budget - remove monsters or add multiple easier adjustments';
    default:
      return 'Encounter analysis available';
  }
}

/**
 * Get color for battle points status
 */
function getStatusColor(status: string): string {
  switch (status) {
    case 'under':
      return 'text-blue-600';
    case 'balanced':
      return 'text-green-600';
    case 'over':
      return 'text-yellow-600';
    case 'way-over':
      return 'text-red-600';
    default:
      return 'text-gray-600';
  }
}

/**
 * Hook for battle points optimization suggestions
 */
export function useBattlePointsOptimization() {
  const { state } = useEncounter();
  const { 
    availablePoints, 
    usedPoints, 
    remainingPoints, 
    getMonstersByPointCost 
  } = useBattlePoints();

  const optimizationSuggestions = useMemo(() => {
    const suggestions: string[] = [];
    const monsters = state.encounter.activeMonsters || [];
    const monsterGroups = getMonstersByPointCost();
    
    if (remainingPoints > 0) {
      // Suggest additions
      if (remainingPoints >= 4) {
        suggestions.push('Add a Solo adversary (4+ points)');
      } else if (remainingPoints >= 2) {
        suggestions.push('Add a Bruiser or Standard adversary (2-3 points)');
      } else if (remainingPoints >= 1) {
        suggestions.push('Add a Minion or Horde adversary (1 point)');
      }
    } else if (remainingPoints < 0) {
      // Suggest removals or adjustments
      const overage = Math.abs(remainingPoints);
      
      // Find monsters that could be removed to balance
      const removableMonsters = monsterGroups.filter((group: { cost: number; count: number; monsters: any[]; totalCost: number }) => 
        group.cost <= overage
      );
      
      if (removableMonsters.length > 0) {
        const suggestion = removableMonsters[0];
        suggestions.push(`Remove a ${suggestion.cost}-point monster to balance`);
      }
      
      // Suggest adjustments
      if (overage <= 2) {
        suggestions.push('Add "Easier/Shorter Fight" adjustment (-1 point)');
      }
      if (overage <= 4) {
        suggestions.push('Add "Using 2+ Solo Adversaries" adjustment (-2 points)');
      }
    }
    
    // Suggest composition improvements
    const soloCount = monsters.filter(m => m.stats.type === 'Solo').length;
    if (soloCount >= 2) {
      suggestions.push('Consider "Using 2+ Solo Adversaries" adjustment');
    }
    
    const hasOnlyStandard = monsters.every(m => m.stats.type === 'Standard');
    if (hasOnlyStandard && monsters.length > 1) {
      suggestions.push('Consider "No Bruisers, Hordes, Leaders, Solos" adjustment');
    }
    
    return suggestions;
  }, [state.encounter.activeMonsters, remainingPoints, getMonstersByPointCost]);

  return {
    suggestions: optimizationSuggestions,
    canOptimize: optimizationSuggestions.length > 0,
    isOptimal: Math.abs(remainingPoints) <= 1 && optimizationSuggestions.length === 0
  };
}

/**
 * Hook for battle points presets and quick actions
 */
export function useBattlePointsPresets() {
  const { addQuickAdjustment, adjustments } = useBattlePoints();

  const presets = useMemo(() => ({
    easier: [
      { id: 'easier', name: 'Easier Fight', modifier: -1 },
      { id: 'twoSolos', name: 'Multiple Solos', modifier: -2 },
      { id: 'bonusDamage', name: 'Bonus Damage', modifier: -2 }
    ],
    harder: [
      { id: 'lowerTier', name: 'Lower Tier', modifier: 1 },
      { id: 'noBruisersEtc', name: 'Only Standard', modifier: 1 },
      { id: 'harder', name: 'Harder Fight', modifier: 2 }
    ]
  }), []);

  const getAvailablePresets = useCallback(() => {
    const activeAdjustmentNames = adjustments
      .filter(adj => adj.isActive)
      .map(adj => adj.name);
    
    return {
      easier: presets.easier.filter(preset => 
        !activeAdjustmentNames.includes(BATTLE_ADJUSTMENTS[preset.id as keyof typeof BATTLE_ADJUSTMENTS]?.name)
      ),
      harder: presets.harder.filter(preset => 
        !activeAdjustmentNames.includes(BATTLE_ADJUSTMENTS[preset.id as keyof typeof BATTLE_ADJUSTMENTS]?.name)
      )
    };
  }, [adjustments, presets]);

  return {
    presets,
    getAvailablePresets,
    addQuickAdjustment,
    hasActiveAdjustments: adjustments.some(adj => adj.isActive)
  };
} 
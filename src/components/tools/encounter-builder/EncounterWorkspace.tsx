'use client';

import React, { memo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useEncounter } from '@/contexts/EncounterContext';
import { MonsterInstance } from '@/types/encounter';
import MonsterStatBlock from '@/components/MonsterStatBlock'; // Use unified component
import { RotateCcw, RotateCw, Plus } from 'lucide-react';

/**
 * EncounterWorkspace - Main workspace for displaying and managing monster statblocks
 * Optimized for 5-8 monster instances with React.memo
 */
function EncounterWorkspace() {
  const { state, actions } = useEncounter();
  const activeMonsters = state.encounter.activeMonsters || [];
  const canUndo = state.undoStack.length > 0;
  const canRedo = state.redoStack.length > 0;

  return (
    <Card className="fantasy-card bg-background/50 border-2 border-accent/30 min-h-[500px]">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <CardTitle className="flex items-center gap-2">
            <span className="text-2xl">🏛️</span>
            Monster Statblocks
            {activeMonsters.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {activeMonsters.length} Active
              </Badge>
            )}
          </CardTitle>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={actions.undo}
              disabled={!canUndo}
              className="btn-mobile flex items-center gap-1"
            >
              <RotateCcw className="h-3 w-3" />
              Undo
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={actions.redo}
              disabled={!canRedo}
              className="btn-mobile flex items-center gap-1"
            >
              <RotateCw className="h-3 w-3" />
              Redo
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 space-y-6">
        {activeMonsters.length === 0 ? (
          <EmptyWorkspaceState />
        ) : (
          <MonsterStatblockList monsters={activeMonsters} />
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Empty state when no monsters are active
 */
const EmptyWorkspaceState = memo(function EmptyWorkspaceState() {
  return (
    <div className="space-y-6">
      {/* Empty State */}
      <div className="text-center py-12 border-2 border-dashed border-border rounded-lg">
        <div className="space-y-4">
          <div className="text-6xl opacity-20">🐲</div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">No active monsters yet</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Add monsters from the sidebar and activate them to see their statblocks here
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <Button variant="outline" size="sm" disabled className="flex items-center gap-1">
              <Plus className="h-3 w-3" />
              Add Monster
            </Button>
          </div>
        </div>
      </div>
      
      {/* Feature Description */}
      <Alert className="bg-muted/30 border-muted">
        <AlertDescription>
          <div className="space-y-2">
            <h4 className="font-semibold text-sm">Workspace Features</h4>
            <ul className="text-xs text-muted-foreground space-y-1 pl-4">
              <li>• Individual monster statblocks with HP/Stress tracking</li>
              <li>• Clickable circular health indicators with hover feedback</li>
              <li>• Status effect management with color-coded badges</li>
              <li>• Dice rolling integration for monster actions</li>
              <li>• Monster reordering with up/down arrow controls</li>
              <li>• Multiple instances per monster type (#1, #2, etc.)</li>
              <li>• Real-time battle points calculation updates</li>
            </ul>
          </div>
        </AlertDescription>
      </Alert>
    </div>
  );
});

/**
 * Optimized list of monster statblocks with performance considerations
 */
const MonsterStatblockList = memo(function MonsterStatblockList({ 
  monsters 
}: { 
  monsters: MonsterInstance[] 
}) {
  const { actions } = useEncounter();

  // Memoized callbacks for performance
  const handleNameChange = useCallback((monsterId: string, newName: string) => {
    // For now, we don't have a specific action for name changes in encounter context
    // This could be extended if needed
    console.log('Name change not implemented:', monsterId, newName);
  }, []);

  const handleStatsChange = useCallback((monsterId: string, stats: any) => {
    actions.updateMonsterStats(monsterId, stats);
  }, [actions]);

  const handleFeatureChange = useCallback((monsterId: string, featureIndex: number, newFeature: any) => {
    // Feature changes not implemented in encounter context yet
    console.log('Feature change not implemented:', monsterId, featureIndex, newFeature);
  }, []);

  const handleRemove = useCallback((monsterId: string) => {
    actions.removeMonster(monsterId);
  }, [actions]);

  const handleReorder = useCallback((fromIndex: number, toIndex: number) => {
    actions.reorderMonsters(fromIndex, toIndex);
  }, [actions]);

  const handleCreatureHpChange = useCallback((monsterId: string, creatureId: string, newHp: number) => {
    actions.updateCreatureHp(monsterId, creatureId, newHp);
  }, [actions]);

  const handleCreatureStressChange = useCallback((monsterId: string, creatureId: string, newStress: number) => {
    actions.updateCreatureStress(monsterId, creatureId, newStress);
  }, [actions]);

  const handleCreatureToggleDefeated = useCallback((monsterId: string, creatureId: string) => {
    actions.toggleCreatureDefeated(monsterId, creatureId);
  }, [actions]);

  const handleCreatureStatusEffectChange = useCallback((monsterId: string, creatureId: string, effects: any) => {
    // Status effect changes would need to be implemented with specific add/remove actions
    console.log('Status effect change not fully implemented:', monsterId, creatureId, effects);
  }, []);

  const handleAddCreatureInstance = useCallback((monsterId: string) => {
    actions.addCreatureInstance(monsterId);
  }, [actions]);

  const handleRemoveCreatureInstance = useCallback((monsterId: string, creatureId: string) => {
    actions.removeCreatureInstance(monsterId, creatureId);
  }, [actions]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {monsters.map((monster, index) => (
        <MonsterStatBlock 
          key={monster.id}
          monster={monster}
          variant="encounter"
          index={index}
          instances={monster.instances}
          onNameChange={handleNameChange}
          onStatsChange={handleStatsChange}
          onFeatureChange={handleFeatureChange}
          onRemove={handleRemove}
          onReorder={handleReorder}
          onCreatureHpChange={handleCreatureHpChange}
          onCreatureStressChange={handleCreatureStressChange}
          onCreatureToggleDefeated={handleCreatureToggleDefeated}
          onCreatureStatusEffectChange={handleCreatureStatusEffectChange}
          onAddCreatureInstance={handleAddCreatureInstance}
          onRemoveCreatureInstance={handleRemoveCreatureInstance}
        />
      ))}
    </div>
  );
});

// Export with React.memo for performance optimization
export default memo(EncounterWorkspace); 
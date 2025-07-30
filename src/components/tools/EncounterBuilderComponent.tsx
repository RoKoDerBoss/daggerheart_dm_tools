/**
 * EncounterBuilderComponent - Main orchestrator for encounter management
 * Provides the primary interface for building and managing encounters
 */

'use client';

import React, { useState } from 'react';
import { EncounterProvider } from '@/contexts/EncounterContext';
import EncounterHeader from './encounter-builder/EncounterHeader';
import EncounterSidebar from './encounter-builder/EncounterSidebar';
import EncounterWorkspace from './encounter-builder/EncounterWorkspace';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Sword, 
  Settings, 
  StickyNote, 
  Save,
  Menu,
  X
} from 'lucide-react';

// Mobile tab types
type MobileTab = 'monsters' | 'setup' | 'notes';

/**
 * Main encounter builder component wrapper
 */
export default function EncounterBuilderComponent() {
  return (
    <EncounterProvider>
      <EncounterBuilderLayout />
    </EncounterProvider>
  );
}

/**
 * Main layout component for the encounter builder
 */
function EncounterBuilderLayout() {
  const [activeMobileTab, setActiveMobileTab] = useState<MobileTab>('monsters');
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  return (
    <div className="min-h-screen fantasy-bg">
      <div className="px-4 sm:px-6 py-8 pb-20 lg:pb-8">
        <div className="max-w-8xl mx-auto">
          {/* Header Section */}
          <div className="mb-6 lg:mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 lg:mb-6">
              <div>
                <h1 className="text-3xl lg:text-5xl font-cormorant font-bold text-foreground">
                  Encounter <span className="text-accent">Builder</span>
                </h1>
                <p className="text-base lg:text-lg text-muted-foreground mt-1 lg:mt-2">
                  Build and manage encounters with real-time battle point tracking
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="bg-accent/20 text-accent border-accent/30">
                  Beta
                </Badge>
                {/* Mobile Menu Button */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowMobileSidebar(!showMobileSidebar)}
                  className="lg:hidden h-10 w-10 p-0"
                >
                  {showMobileSidebar ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            
            {/* Quick Status Alert */}
            <Alert className="bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-800">
              <AlertDescription className="text-blue-800 dark:text-blue-200 text-sm">
                <strong>🚧 Development Status:</strong> Mobile-responsive layout with tab navigation implemented. 
                Core components are being developed according to wireframes and PRD specifications.
              </AlertDescription>
            </Alert>
          </div>

          {/* Desktop Layout */}
          <div className="hidden lg:grid lg:grid-cols-4 gap-6">
            {/* Desktop Sidebar */}
            <div className="lg:col-span-1">
              <EncounterSidebar />
            </div>

            {/* Desktop Main Content */}
            <div className="lg:col-span-3 space-y-6">
              <EncounterHeader />
              <EncounterWorkspace />
            </div>
          </div>

          {/* Mobile Layout with Tabs */}
          <div className="lg:hidden">
            <Tabs value={activeMobileTab} onValueChange={(value) => setActiveMobileTab(value as MobileTab)}>
              {/* Mobile Header Controls - Always visible */}
              <div className="mb-4">
                <EncounterHeader />
              </div>

              {/* Mobile Tab Content */}
              <TabsContent value="monsters" className="space-y-4 mt-0">
                <EncounterWorkspace />
              </TabsContent>

              <TabsContent value="setup" className="space-y-4 mt-0">
                <EncounterSidebar />
              </TabsContent>

              <TabsContent value="notes" className="space-y-4 mt-0">
                <MobileNotesSection />
              </TabsContent>
            </Tabs>
          </div>

          {/* Mobile Overlay Sidebar */}
          {showMobileSidebar && (
            <div className="lg:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setShowMobileSidebar(false)}>
              <div 
                className="fixed left-0 top-0 h-full w-80 max-w-[85vw] bg-background border-r border-border p-4 overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">Quick Setup</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowMobileSidebar(false)}
                    className="h-8 w-8 p-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <EncounterSidebar />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Bottom Tab Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-sm border-t border-border">
        <MobileTabNavigation 
          activeTab={activeMobileTab} 
          onTabChange={setActiveMobileTab} 
        />
      </div>
    </div>
  );
}

/**
 * Mobile tab navigation component with touch-optimized buttons
 */
function MobileTabNavigation({ 
  activeTab, 
  onTabChange 
}: { 
  activeTab: MobileTab; 
  onTabChange: (tab: MobileTab) => void; 
}) {
  const tabs = [
    { id: 'monsters' as MobileTab, label: 'Monsters', icon: Sword },
    { id: 'setup' as MobileTab, label: 'Setup', icon: Settings },
    { id: 'notes' as MobileTab, label: 'Notes', icon: StickyNote },
  ];

  return (
    <div className="grid grid-cols-4 gap-1 p-2">
      {tabs.map(({ id, label, icon: Icon }) => (
        <Button
          key={id}
          variant={activeTab === id ? "default" : "ghost"}
          size="sm"
          onClick={() => onTabChange(id)}
          className="flex-col gap-1 h-12 min-h-[44px] text-xs"
        >
          <Icon className="h-4 w-4" />
          <span>{label}</span>
        </Button>
      ))}
      
      {/* Save Button */}
      <Button
        variant="ghost"
        size="sm"
        className="flex-col gap-1 h-12 min-h-[44px] text-xs"
        disabled
      >
        <Save className="h-4 w-4" />
        <span>Save</span>
      </Button>
    </div>
  );
}

/**
 * Mobile notes section placeholder
 */
function MobileNotesSection() {
  return (
    <Card className="fantasy">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <StickyNote className="w-5 h-5 text-accent" />
          Encounter Notes
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">General Notes</label>
          <div className="min-h-[120px] p-3 border-2 border-dashed border-border rounded-lg bg-muted/30">
            <p className="text-sm text-muted-foreground">
              Encounter notes and reminders will be available here.
            </p>
          </div>
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium">Environmental Effects</label>
          <div className="min-h-[80px] p-3 border-2 border-dashed border-border rounded-lg bg-muted/30">
            <p className="text-sm text-muted-foreground">
              Environmental effects and conditions will be managed here.
            </p>
          </div>
        </div>

        <Alert className="bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-800">
          <AlertDescription className="text-blue-800 dark:text-blue-200 text-xs">
            <strong>Coming Soon:</strong> Rich text editing, environmental effects management, 
            and encounter-specific notes with auto-save functionality.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
} 
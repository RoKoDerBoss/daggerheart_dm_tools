'use client'

import { useState, useRef } from 'react'
import { ChevronDown, ChevronRight, Upload } from 'lucide-react'
import { 
  generateMonster, 
  generateMultipleMonsters,
  getAvailableFeatures,
  exportMonsterAsFile,
  exportMultipleMonstersAsFile,
  MONSTER_TYPES, 
  TIERS,
  type GeneratedMonster,
  type MonsterType,
  type Tier,
  type MonsterFeature
} from '@/lib/monster-utils'
import ToolInfo from '@/components/ToolInfo'
import { HelpPopover, InfoPopover } from '@/components/FantasyPopover'
import { QuestionTooltip, TooltipProvider } from '@/components/FantasyTooltip'
import { FantasyCard, FantasyCardContent } from "@/components/FantasyCard"
import { Checkbox } from "@/components/ui/checkbox"
import { DiceRoller } from '../DiceRoller'
import MonsterStatBlock from '../MonsterStatBlock'

export default function MonsterBuilderComponent() {
  const [selectedTier, setSelectedTier] = useState<Tier>(1)
  const [selectedType, setSelectedType] = useState<MonsterType>('Standard')
  const [currentMonster, setCurrentMonster] = useState<GeneratedMonster | null>(null)
  const [generatedMonsters, setGeneratedMonsters] = useState<GeneratedMonster[]>([])
  const [bulkCount, setBulkCount] = useState(2)
  const [isBulkMode, setIsBulkMode] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)


  const [showResetConfirmation, setShowResetConfirmation] = useState(false)
  
  const monsterDisplayRef = useRef<HTMLDivElement>(null)

  const handleGenerate = () => {
    setIsGenerating(true)
    try {
      if (isBulkMode) {
        const monsters = generateMultipleMonsters(selectedType, selectedTier, bulkCount)
        setGeneratedMonsters(monsters)
        setCurrentMonster(null)
      } else {
        const monster = generateMonster(selectedType, selectedTier)
        setCurrentMonster(monster)
        setGeneratedMonsters([])
      }
      
      // Scroll to monster display after generation with smooth animation
      setTimeout(() => {
        if (monsterDisplayRef.current) {
          // Add smooth scrolling to html element temporarily if not set
          const htmlElement = document.documentElement
          const originalScrollBehavior = htmlElement.style.scrollBehavior
          htmlElement.style.scrollBehavior = 'smooth'
          
          monsterDisplayRef.current.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start',
            inline: 'nearest'
          })
          
          // Restore original scroll behavior after scroll completes
          setTimeout(() => {
            if (originalScrollBehavior) {
              htmlElement.style.scrollBehavior = originalScrollBehavior
            } else {
              htmlElement.style.removeProperty('scroll-behavior')
            }
          }, 1000)
        }
      }, 300) // Slight delay to ensure content is rendered
    } catch (error) {
      console.error('Error generating monster(s):', error)
    } finally {
      setTimeout(() => setIsGenerating(false), 500) // Brief delay for better UX
    }
  }

  const handleReset = () => {
    setCurrentMonster(null)
    setGeneratedMonsters([])
    setShowResetConfirmation(false)
  }

  const handleCopyStats = (monster: GeneratedMonster) => {
    const thresholdText = monster.stats.threshold === "N/A" ? "No Threshold" : monster.stats.threshold
    const statsText = `${monster.name || 'Unnamed Monster'} | ${monster.type}, Tier ${monster.tier}
Difficulty: ${monster.stats.difficulty} | Threshold: ${thresholdText}
Attack: ${monster.stats.attack} | Damage: ${monster.stats.damage}
HP: ${monster.stats.hitpoints} | Stress: ${monster.stats.stress}`
    
    navigator.clipboard.writeText(statsText).then(() => {
      // Could add a toast notification here
    }).catch(err => {
      console.error('Failed to copy stats:', err)
    })
  }



  const getFeatureType = (featureName: string): string => {
    if (featureName.toLowerCase().includes('passive') || featureName.includes('(X)')) return 'Passive'
    if (featureName.toLowerCase().includes('reaction')) return 'Reaction'
    return 'Action'
  }

  const handleMonsterNameChange = (monsterId: string, newName: string) => {
    if (currentMonster && currentMonster.id === monsterId) {
      setCurrentMonster({ ...currentMonster, name: newName })
    } else {
      setGeneratedMonsters(prev => 
        prev.map(monster => 
          monster.id === monsterId 
            ? { ...monster, name: newName }
            : monster
        )
      )
    }
  }

  const handleFeatureChange = (monsterId: string, featureIndex: number, newFeature: MonsterFeature) => {
    if (currentMonster && currentMonster.id === monsterId) {
      const updatedFeatures = [...currentMonster.selectedFeatures]
      updatedFeatures[featureIndex] = newFeature
      setCurrentMonster({ ...currentMonster, selectedFeatures: updatedFeatures })
    } else {
      setGeneratedMonsters(prev => 
        prev.map(monster => {
          if (monster.id === monsterId) {
            const updatedFeatures = [...monster.selectedFeatures]
            updatedFeatures[featureIndex] = newFeature
            return { ...monster, selectedFeatures: updatedFeatures }
          }
          return monster
        })
      )
    }
  }

  const handleExportSingle = (monster: GeneratedMonster) => {
    exportMonsterAsFile(monster)
  }

  const handleExportMultiple = () => {
    exportMultipleMonstersAsFile(generatedMonsters)
  }

  const adjustBulkCount = (delta: number) => {
    const newCount = Math.max(2, Math.min(4, bulkCount + delta))
    setBulkCount(newCount)
  }

  const renderMonsterCard = (monster: GeneratedMonster, index?: number) => {
    return (
      <MonsterStatBlock
        key={monster.id}
        monster={monster}
        variant="builder"
        onNameChange={handleMonsterNameChange}
        onFeatureChange={handleFeatureChange}
        onExport={handleExportSingle}
        onRegenerate={handleGenerate}
        className="w-full max-w-[calc(100vw-2rem)] sm:max-w-md"
      />
    )
  }

  return (
    <TooltipProvider>
      {/* Header */}
      <div className="text-center mb-8">
        <p className="text-lg text-muted-foreground italic leading-relaxed max-w-2xl mx-auto">
          Generate custom monsters for your Daggerheart campaigns with randomized features and stats
        </p>
      </div>
      
      <FantasyCard variant="default" className="p-0 sm:p-6 max-w-[65vw] mx-auto">
        <FantasyCardContent>
          {/* Generation Controls - Redesigned */}
          <div className="bg-muted/20 p-6 rounded-lg mb-2 relative" role="region" aria-labelledby="generation-controls-heading">
            <h2 id="generation-controls-heading" className="sr-only">Monster Generation Controls</h2>
            
            {/* Reset Button - Top Right */}
            <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
              <button
                onClick={() => setShowResetConfirmation(true)}
                disabled={isGenerating || (!currentMonster && generatedMonsters.length === 0)}
                className="text-muted-foreground hover:text-accent disabled:text-muted-foreground/50 transition-colors text-sm flex items-center gap-1 disabled:cursor-not-allowed"
                aria-label="Clear all generated monsters"
                aria-describedby="clear-monsters-help"
              >
                Clear
              </button>
              <div id="clear-monsters-help" className="sr-only">
                Remove all generated monsters and reset the tool
              </div>
            </div>

            {/* Main Controls */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="flex-1">
                <label htmlFor="monster-tier-select" className="block text-md font-semibold text-foreground mb-2">
                  <div className="flex items-center gap-2">
                    Tier
                    <HelpPopover title="Monster Tier">
                                         Determines the monster&apos;s power level and challenge rating. Higher tiers have better stats, more health, and stronger abilities. Should match your party&apos;s level.
                    </HelpPopover>
                  </div>
                </label>
                <select
                  id="monster-tier-select"
                  value={selectedTier}
                  onChange={(e) => setSelectedTier(Number(e.target.value) as Tier)}
                  disabled={isGenerating}
                  className="w-full bg-background border border-accent/30 rounded px-3 py-2 text-foreground focus:border-accent focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-describedby="tier-help"
                >
                  {TIERS.map(tier => (
                    <option key={tier} value={tier}>Tier {tier}</option>
                  ))}
                </select>
                <div id="tier-help" className="sr-only">
                                     Select the monster&apos;s power level from 1 to 4. Higher tiers create stronger monsters.
                  </div>
              </div>

              <div className="flex-1">
                <label htmlFor="monster-type-select" className="block text-md font-semibold text-foreground mb-2">
                  <div className="flex items-center gap-2">
                    Type
                    <HelpPopover title="Monster Type">
                                         Defines the monster&apos;s combat role and available features. Standard monsters are balanced, Bruisers are tanky, Skulks are stealthy, etc. Each type gets unique abilities.
                    </HelpPopover>
                  </div>
                </label>
                <select
                  id="monster-type-select"
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value as MonsterType)}
                  disabled={isGenerating}
                  className="w-full bg-background border border-accent/30 rounded px-3 py-2 text-foreground focus:border-accent focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-describedby="type-help"
                >
                  {MONSTER_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                <div id="type-help" className="sr-only">
                                     Choose the monster&apos;s combat role and abilities. Each type has unique features and characteristics.
                  </div>
              </div>
            </div>

            {/* Bulk Generation Controls */}
            <div className="flex flex-col items-center gap-3 sm:gap-4 mb-6" role="group" aria-labelledby="bulk-generation-heading">
              <h3 id="bulk-generation-heading" className="sr-only">Bulk Generation Options</h3>
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  id="bulk-mode-checkbox"
                  checked={isBulkMode}
                  onCheckedChange={(checked) => setIsBulkMode(checked as boolean)}
                  disabled={isGenerating}
                  variant="foreground"
                  aria-describedby="bulk-mode-help"
                />
                <span className="text-sm font-semibold text-foreground">Bulk Generation</span>
                <HelpPopover title="Bulk Generation">
                  Generate 2-4 monsters of the same type and tier at once. Perfect for creating encounters with multiple similar adversaries.
                </HelpPopover>
              </label>
              <div id="bulk-mode-help" className="sr-only">
                Enable to generate multiple monsters at once, between 2 and 4 monsters of the same type and tier
              </div>

              {/* Animated Bulk Stepper */}
              <div className={`transition-all duration-300 overflow-hidden ${isBulkMode ? 'max-h-20 opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="flex flex-col sm:flex-row items-center gap-2" role="group" aria-labelledby="bulk-count-label">
                  <span id="bulk-count-label" className="text-sm text-muted-foreground">Generate</span>
                  <div className="flex items-center border border-accent/30 rounded bg-background" role="spinbutton" aria-valuenow={bulkCount} aria-valuemin={2} aria-valuemax={4} aria-labelledby="bulk-count-label">
                    <button
                      onClick={() => adjustBulkCount(-1)}
                      disabled={isGenerating || bulkCount <= 2}
                      className="px-4 py-2 sm:px-3 sm:py-1 text-accent hover:bg-accent/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-accent min-h-[44px] sm:min-h-0 text-lg sm:text-base"
                      aria-label="Decrease monster count"
                      tabIndex={isBulkMode ? 0 : -1}
                    >
                      −
                    </button>
                    <span className="px-4 py-2 sm:px-3 sm:py-1 text-foreground font-semibold min-w-[3rem] sm:min-w-[2rem] text-center" aria-live="polite">
                      {bulkCount}
                    </span>
                    <button
                      onClick={() => adjustBulkCount(1)}
                      disabled={isGenerating || bulkCount >= 4}
                      className="px-4 py-2 sm:px-3 sm:py-1 text-accent hover:bg-accent/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-accent min-h-[44px] sm:min-h-0 text-lg sm:text-base"
                      aria-label="Increase monster count"
                      tabIndex={isBulkMode ? 0 : -1}
                    >
                      +
                    </button>
                  </div>
                  <span className="text-sm text-muted-foreground">monsters</span>
                </div>
              </div>
            </div>

            {/* Unified Generate Button */}
            <div className="flex justify-center">
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="bg-accent hover:bg-accent/80 disabled:bg-accent/50 text-background font-semibold py-3 px-6 sm:px-8 rounded-xl transition-all duration-200 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-base sm:text-lg min-h-[48px] w-full sm:w-auto max-w-xs"
                aria-describedby="generate-button-help"
                aria-live="polite"
                aria-label={isGenerating ? "Generating monsters, please wait" : `Generate ${isBulkMode ? `${bulkCount} monsters` : 'one monster'} with selected tier and type`}
              >
                {isGenerating ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-background border-t-transparent" aria-hidden="true"></div>
                    <span className="text-sm sm:text-base">Generating...</span>
                  </>
                ) : (
                  <>
                    <span className="text-sm sm:text-base text-center">Generate {isBulkMode ? `${bulkCount} Monsters` : 'Monster'}</span>
                  </>
                )}
              </button>
              <div id="generate-button-help" className="sr-only">
                Creates new monsters based on your selected tier and type. {isBulkMode ? `Will generate ${bulkCount} monsters at once.` : 'Will generate one monster.'}
              </div>
            </div>
          </div>

          {/* Reset Confirmation Dialog */}
          {showResetConfirmation && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-background border border-accent/30 rounded-lg p-6 max-w-sm mx-4">
                <h3 className="text-lg font-bold text-foreground mb-2">Clear All Monsters?</h3>
                <p className="text-muted-foreground mb-4">
                  This will remove all generated monsters and reset the tool.
                </p>
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setShowResetConfirmation(false)}
                    className="px-4 py-2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleReset}
                    className="px-4 py-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded transition-colors"
                  >
                    Clear All
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Monster Display Area */}
          <div ref={monsterDisplayRef} role="region" aria-labelledby="monsters-display-heading">
            <h2 id="monsters-display-heading" className="sr-only">Generated Monsters</h2>
            
            {/* Single Monster Display */}
            {currentMonster && (
              <div role="region" aria-labelledby="single-monster-heading">
                <h3 id="single-monster-heading" className="text-xl font-bold text-foreground mb-4">Generated Monster</h3>
                <div className="flex justify-center">
                  {renderMonsterCard(currentMonster)}
                </div>
              </div>
            )}

            {/* Multiple Monsters Display */}
            {generatedMonsters.length > 0 && (
              <div role="region" aria-labelledby="multiple-monsters-heading">
                <div className="flex items-center justify-between mb-4">
                  <h3 id="multiple-monsters-heading" className="text-base sm:text-xl font-bold text-foreground">
                    Generated Monsters ({generatedMonsters.length})
                  </h3>
                  <button
                    onClick={handleExportMultiple}
                    className="bg-accent hover:bg-accent/80 text-background text-sm font-semibold py-2 px-4 rounded transition-colors"
                    aria-label={`Export all ${generatedMonsters.length} generated monsters`}
                    aria-describedby="export-all-help"
                  >
                  <div className="flex items-center gap-2">
                    <Upload className="h-4 w-4" />
                    <span className="hidden sm:inline">Export All</span>
                  </div>
                  </button>
                  <div id="export-all-help" className="sr-only">
                    Downloads a text file containing all {generatedMonsters.length} generated monsters
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 justify-items-center" role="list" aria-label="List of generated monsters">
                  {generatedMonsters.map((monster, index) => (
                    <div key={monster.id} role="listitem" className="w-full max-w-[calc(100vw-2rem)] sm:max-w-md">
                      {renderMonsterCard(monster, index)}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* No Content State */}
          {!currentMonster && generatedMonsters.length === 0 && (
            <div className="text-center py-12 bg-muted/10 rounded-lg">
              <div className="text-6xl mb-4">🎲</div>
              <h3 className="text-lg font-bold text-foreground mb-2">
                Ready to Create Monsters
              </h3>
              <p className="text-muted-foreground">
                Select your desired tier and type, then click generate to create your custom monster
              </p>
            </div>
          )}

          {/* Tool Information */}
          <ToolInfo title="About Monster Builder">
            <h3>How It Works</h3>
            <p>
              The Monster Builder generates custom monsters for your Daggerheart campaigns using official adversary tables and features. 
              Each monster is created with appropriate stats for its tier and type, plus randomized features that match its role.
            </p>
            
            <h3>Key Features</h3>
            <div className="feature-grid">
              <div className="feature-card">
                <h4>Tier-Based Generation</h4>
                <p>Generate monsters for tiers 1-4 with appropriate difficulty scaling and stat progression</p>
              </div>
              <div className="feature-card">
                <h4>Type-Specific Features</h4>
                <p>Each monster type gets features that match its role (Bruiser, Skulk, Support, etc.) plus general features</p>
              </div>
              <div className="feature-card">
                <h4>Customizable Features</h4>
                <p>Edit any feature after generation using dropdown menus with all available options</p>
              </div>
            </div>

            <h3>Monster Types</h3>
            <ul className="list-none p-0 my-4 text-muted-foreground">
              <li className="flex items-start gap-3 mb-3 leading-normal before:content-['✦'] before:text-accent before:mt-0.5 before:flex-shrink-0">
                <strong>Standard:</strong> Balanced adversaries suitable for most encounters
              </li>
              <li className="flex items-start gap-3 mb-3 leading-normal before:content-['✦'] before:text-accent before:mt-0.5 before:flex-shrink-0">
                <strong>Bruiser:</strong> High damage, high health tanks that control space
              </li>
              <li className="flex items-start gap-3 mb-3 leading-normal before:content-['✦'] before:text-accent before:mt-0.5 before:flex-shrink-0">
                <strong>Horde:</strong> Weaker individually but dangerous in groups
              </li>
              <li className="flex items-start gap-3 mb-3 leading-normal before:content-['✦'] before:text-accent before:mt-0.5 before:flex-shrink-0">
                <strong>Minion:</strong> Very weak enemies that die in one hit
              </li>
              <li className="flex items-start gap-3 mb-3 leading-normal before:content-['✦'] before:text-accent before:mt-0.5 before:flex-shrink-0">
                <strong>Solo:</strong> Powerful single adversaries designed to fight alone
              </li>
              <li className="flex items-start gap-3 mb-3 leading-normal before:content-['✦'] before:text-accent before:mt-0.5 before:flex-shrink-0">
                <strong>Leader:</strong> Commanders that enhance other adversaries
              </li>
              <li className="flex items-start gap-3 mb-3 leading-normal before:content-['✦'] before:text-accent before:mt-0.5 before:flex-shrink-0">
                <strong>Ranged:</strong> Long-distance attackers with positioning advantages
              </li>
              <li className="flex items-start gap-3 mb-3 leading-normal before:content-['✦'] before:text-accent before:mt-0.5 before:flex-shrink-0">
                <strong>Skulk:</strong> Stealthy adversaries with mobility and surprise
              </li>
              <li className="flex items-start gap-3 mb-3 leading-normal before:content-['✦'] before:text-accent before:mt-0.5 before:flex-shrink-0">
                <strong>Support:</strong> Utility-focused enemies that aid allies
              </li>
              <li className="flex items-start gap-3 mb-3 leading-normal before:content-['✦'] before:text-accent before:mt-0.5 before:flex-shrink-0">
                <strong>Social:</strong> Non-combat adversaries for social encounters
              </li>
            </ul>

            <h3>Usage Tips</h3>
            <ul className="list-none p-0 my-4 text-muted-foreground">
              <li className="flex items-start gap-3 mb-3 leading-normal before:content-['✦'] before:text-accent before:mt-0.5 before:flex-shrink-0">
                Use bulk generation to quickly create multiple variants of the same type
              </li>
              <li className="flex items-start gap-3 mb-3 leading-normal before:content-['✦'] before:text-accent before:mt-0.5 before:flex-shrink-0">
                Edit features after generation to fine-tune monsters for specific encounters
              </li>
              <li className="flex items-start gap-3 mb-3 leading-normal before:content-['✦'] before:text-accent before:mt-0.5 before:flex-shrink-0">
                Export monsters as text files for easy reference during gameplay
              </li>
              <li className="flex items-start gap-3 mb-3 leading-normal before:content-['✦'] before:text-accent before:mt-0.5 before:flex-shrink-0">
                Mix different types and tiers to create varied, interesting encounters
              </li>
            </ul>
          </ToolInfo>
        </FantasyCardContent>
      </FantasyCard>
    </TooltipProvider>
  )
} 
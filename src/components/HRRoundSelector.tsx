import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Users, 
  UserCheck, 
  Brain, 
  DollarSign, 
  Crown,
  Clock,
  Star,
  CheckCircle,
  ArrowRight,
  Info
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface HRRound {
  id: string;
  name: string;
  description: string;
  duration: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  icon: React.ReactNode;
  color: string;
  focusAreas: string[];
  purpose: string;
}

interface HRRoundSelectorProps {
  onRoundsSelected: (selectedRounds: string[]) => void;
  onContinue: () => void;
  className?: string;
}

const hrRounds: HRRound[] = [
  {
    id: 'initial_screening',
    name: 'Initial HR Screening',
    description: 'Resume verification and basic assessment',
    duration: '15-30 mins',
    difficulty: 'Easy',
    icon: <UserCheck className="w-6 h-6" />,
    color: 'bg-blue-500',
    focusAreas: ['Resume verification', 'Basic communication', 'Motivation check', 'Availability'],
    purpose: 'Verify resume details and assess basic communication skills'
  },
  {
    id: 'personal_hr',
    name: 'Personal HR Round',
    description: 'Personality and culture fit assessment',
    duration: '30-45 mins',
    difficulty: 'Medium',
    icon: <Users className="w-6 h-6" />,
    color: 'bg-green-500',
    focusAreas: ['Personality assessment', 'Cultural fit', 'Professional attitude', 'Confidence'],
    purpose: 'Evaluate personality traits and cultural alignment'
  },
  {
    id: 'behavioral_hr',
    name: 'Behavioral HR Round',
    description: 'STAR method behavioral assessment',
    duration: '45-60 mins',
    difficulty: 'Hard',
    icon: <Brain className="w-6 h-6" />,
    color: 'bg-purple-500',
    focusAreas: ['Leadership', 'Teamwork', 'Problem-solving', 'Communication'],
    purpose: 'Assess behavioral competencies using STAR method'
  },
  {
    id: 'negotiation',
    name: 'Negotiation Round',
    description: 'Salary, benefits, and offer finalization',
    duration: '30-45 mins',
    difficulty: 'Medium',
    icon: <DollarSign className="w-6 h-6" />,
    color: 'bg-yellow-500',
    focusAreas: ['Salary negotiation', 'Benefits discussion', 'Timeline', 'Career growth'],
    purpose: 'Discuss compensation, benefits, and career expectations'
  },
  {
    id: 'final_leadership',
    name: 'Final HR/Leadership Round',
    description: 'Cultural alignment and leadership assessment',
    duration: '45-60 mins',
    difficulty: 'Hard',
    icon: <Crown className="w-6 h-6" />,
    color: 'bg-red-500',
    focusAreas: ['Strategic leadership', 'Cultural leadership', 'People leadership', 'Business impact'],
    purpose: 'Evaluate leadership potential and strategic thinking (Senior roles only)'
  }
];

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case 'Easy':
      return 'bg-green-500/20 text-green-300 border-green-500/30';
    case 'Medium':
      return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
    case 'Hard':
      return 'bg-red-500/20 text-red-300 border-red-500/30';
    default:
      return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
  }
};

export const HRRoundSelector = ({ onRoundsSelected, onContinue, className }: HRRoundSelectorProps) => {
  const [selectedRounds, setSelectedRounds] = useState<string[]>([]);
  const [hoveredRound, setHoveredRound] = useState<string | null>(null);

  const handleRoundToggle = (roundId: string) => {
    setSelectedRounds(prev => 
      prev.includes(roundId) 
        ? prev.filter(id => id !== roundId)
        : [...prev, roundId]
    );
  };

  const handleSelectAll = () => {
    if (selectedRounds.length === hrRounds.length) {
      setSelectedRounds([]);
    } else {
      setSelectedRounds(hrRounds.map(round => round.id));
    }
  };

  const handleContinue = () => {
    onRoundsSelected(selectedRounds);
    onContinue();
  };

  const getTotalDuration = () => {
    const totalMinutes = selectedRounds.reduce((total, roundId) => {
      const round = hrRounds.find(r => r.id === roundId);
      if (!round) return total;
      
      const duration = round.duration.split('-')[1]?.split(' ')[0] || '30';
      return total + parseInt(duration);
    }, 0);
    
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  useEffect(() => {
    onRoundsSelected(selectedRounds);
  }, [selectedRounds, onRoundsSelected]);

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Users className="w-8 h-8 text-orange-400" />
          <h2 className="text-2xl font-bold text-white">Choose HR Rounds for Preparation</h2>
        </div>
        <p className="text-orange-300 max-w-2xl mx-auto">
          Select the HR rounds you want to practice. You can choose multiple rounds to get mixed questions 
          that cover different aspects of the interview process.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="flex justify-center gap-4">
        <Button
          variant="outline"
          onClick={handleSelectAll}
          className="bg-gray-800/50 border-gray-700 text-gray-300 hover:bg-gray-700/50 hover:border-orange-500/30"
        >
          {selectedRounds.length === hrRounds.length ? 'Deselect All' : 'Select All'}
        </Button>
        
        {selectedRounds.length > 0 && (
          <Badge variant="outline" className="bg-orange-500/20 text-orange-300 border-orange-500/30">
            {selectedRounds.length} rounds selected • {getTotalDuration()}
          </Badge>
        )}
      </div>

      {/* HR Rounds Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {hrRounds.map((round) => {
          const isSelected = selectedRounds.includes(round.id);
          const isHovered = hoveredRound === round.id;
          
          return (
            <Card
              key={round.id}
              className={cn(
                "relative group cursor-pointer transition-all duration-200 border-2",
                isSelected 
                  ? "bg-orange-500/20 border-orange-500/50 shadow-lg shadow-orange-500/20" 
                  : "bg-gray-800/50 border-gray-700 hover:bg-gray-700/50 hover:border-orange-500/30",
                isHovered && "scale-105"
              )}
              onClick={() => handleRoundToggle(round.id)}
              onMouseEnter={() => setHoveredRound(round.id)}
              onMouseLeave={() => setHoveredRound(null)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "p-2 rounded-full",
                      isSelected ? "bg-orange-500/30" : round.color + "/20"
                    )}>
                      <div className={cn(
                        "text-white",
                        isSelected ? "text-orange-200" : round.color.replace('bg-', 'text-')
                      )}>
                        {round.icon}
                      </div>
                    </div>
                    <div>
                      <CardTitle className="text-lg text-white">{round.name}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="w-3 h-3 text-gray-400" />
                        <span className="text-sm text-gray-400">{round.duration}</span>
                        <Badge 
                          variant="outline" 
                          className={cn("text-xs", getDifficultyColor(round.difficulty))}
                        >
                          {round.difficulty}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <Checkbox
                    checked={isSelected}
                    onChange={() => handleRoundToggle(round.id)}
                    className="data-[state=checked]:bg-orange-500 data-[state=checked]:border-orange-500"
                  />
                </div>
              </CardHeader>

              <CardContent className="pt-0">
                <CardDescription className="text-gray-300 mb-3">
                  {round.description}
                </CardDescription>

                <div className="space-y-3">
                  <div>
                    <div className="flex items-center gap-1 mb-2">
                      <Info className="w-3 h-3 text-orange-400" />
                      <span className="text-xs font-medium text-orange-300">Purpose</span>
                    </div>
                    <p className="text-xs text-gray-400">{round.purpose}</p>
                  </div>

                  <div>
                    <div className="flex items-center gap-1 mb-2">
                      <Star className="w-3 h-3 text-orange-400" />
                      <span className="text-xs font-medium text-orange-300">Focus Areas</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {round.focusAreas.slice(0, 3).map((area, index) => (
                        <Badge 
                          key={index}
                          variant="outline" 
                          className="text-xs bg-gray-700/50 border-gray-600 text-gray-300"
                        >
                          {area}
                        </Badge>
                      ))}
                      {round.focusAreas.length > 3 && (
                        <Badge 
                          variant="outline" 
                          className="text-xs bg-gray-700/50 border-gray-600 text-gray-300"
                        >
                          +{round.focusAreas.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>

              {/* Selection Indicator */}
              {isSelected && (
                <div className="absolute top-2 right-2">
                  <CheckCircle className="w-5 h-5 text-orange-400" />
                </div>
              )}

              {/* Hover Overlay */}
              {isHovered && !isSelected && (
                <div className="absolute inset-0 bg-orange-500/5 rounded-lg pointer-events-none" />
              )}
            </Card>
          );
        })}
      </div>

      {/* Continue Button */}
      <div className="flex justify-center pt-6">
        <Button
          onClick={handleContinue}
          disabled={selectedRounds.length === 0}
          className={cn(
            "px-8 py-3 bg-orange-500 hover:bg-orange-600 text-white disabled:bg-gray-600",
            "transition-all duration-200 transform hover:scale-105"
          )}
        >
          <span>Continue with {selectedRounds.length} Round{selectedRounds.length !== 1 ? 's' : ''}</span>
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>

      {/* Info Panel */}
      {selectedRounds.length > 0 && (
        <Card className="bg-orange-500/10 border-orange-500/30">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-orange-400 mt-0.5" />
              <div>
                <h4 className="text-orange-300 font-medium mb-2">Mixed Questions Mode</h4>
                <p className="text-sm text-orange-200">
                  You've selected {selectedRounds.length} round{selectedRounds.length !== 1 ? 's' : ''}. 
                  The AI will generate mixed questions covering all selected rounds, giving you comprehensive 
                  practice across different interview aspects. Questions will be randomly selected from your 
                  chosen rounds to simulate a real interview experience.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

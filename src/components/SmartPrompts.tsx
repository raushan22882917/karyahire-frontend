import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Lightbulb, 
  MessageCircle, 
  Users, 
  Target, 
  TrendingUp, 
  DollarSign,
  Clock,
  Star,
  CheckCircle,
  ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SmartPrompt {
  id: string;
  text: string;
  icon: React.ReactNode;
  category: 'general' | 'behavioral' | 'technical' | 'salary' | 'company' | 'situational';
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedTime: string;
}

interface SmartPromptsProps {
  companyName: string;
  position: string;
  onPromptSelect: (prompt: string) => void;
  selectedPrompts?: string[];
  className?: string;
}

const getPromptIcon = (category: SmartPrompt['category']) => {
  switch (category) {
    case 'general':
      return <MessageCircle className="w-4 h-4" />;
    case 'behavioral':
      return <Users className="w-4 h-4" />;
    case 'technical':
      return <Target className="w-4 h-4" />;
    case 'salary':
      return <DollarSign className="w-4 h-4" />;
    case 'company':
      return <TrendingUp className="w-4 h-4" />;
    case 'situational':
      return <Lightbulb className="w-4 h-4" />;
    default:
      return <MessageCircle className="w-4 h-4" />;
  }
};

const getDifficultyColor = (difficulty: SmartPrompt['difficulty']) => {
  switch (difficulty) {
    case 'easy':
      return 'bg-green-500/20 text-green-300 border-green-500/30';
    case 'medium':
      return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
    case 'hard':
      return 'bg-red-500/20 text-red-300 border-red-500/30';
    default:
      return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
  }
};

export const SmartPrompts = ({ 
  companyName, 
  position, 
  onPromptSelect, 
  selectedPrompts = [],
  className 
}: SmartPromptsProps) => {
  const [hoveredPrompt, setHoveredPrompt] = useState<string | null>(null);

  const generatePrompts = (): SmartPrompt[] => [
    {
      id: 'general-1',
      text: `Tell me about yourself and your background`,
      icon: getPromptIcon('general'),
      category: 'general',
      difficulty: 'easy',
      estimatedTime: '2-3 min',
    },
    {
      id: 'company-1',
      text: `Why do you want to work at ${companyName}?`,
      icon: getPromptIcon('company'),
      category: 'company',
      difficulty: 'medium',
      estimatedTime: '3-4 min',
    },
    {
      id: 'general-2',
      text: `What are your greatest strengths and weaknesses?`,
      icon: getPromptIcon('general'),
      category: 'general',
      difficulty: 'medium',
      estimatedTime: '3-5 min',
    },
    {
      id: 'behavioral-1',
      text: `Tell me about a time you had to work with a difficult team member`,
      icon: getPromptIcon('behavioral'),
      category: 'behavioral',
      difficulty: 'hard',
      estimatedTime: '5-7 min',
    },
    {
      id: 'technical-1',
      text: `What experience do you have with ${position}?`,
      icon: getPromptIcon('technical'),
      category: 'technical',
      difficulty: 'medium',
      estimatedTime: '4-6 min',
    },
    {
      id: 'situational-1',
      text: `How would you handle a situation where you disagree with your manager?`,
      icon: getPromptIcon('situational'),
      category: 'situational',
      difficulty: 'hard',
      estimatedTime: '4-6 min',
    },
    {
      id: 'general-3',
      text: `Where do you see yourself in 5 years?`,
      icon: getPromptIcon('general'),
      category: 'general',
      difficulty: 'medium',
      estimatedTime: '3-4 min',
    },
    {
      id: 'salary-1',
      text: `What are your salary expectations for this role?`,
      icon: getPromptIcon('salary'),
      category: 'salary',
      difficulty: 'medium',
      estimatedTime: '2-3 min',
    },
    {
      id: 'behavioral-2',
      text: `Describe a project where you had to meet a tight deadline`,
      icon: getPromptIcon('behavioral'),
      category: 'behavioral',
      difficulty: 'medium',
      estimatedTime: '4-6 min',
    },
    {
      id: 'company-2',
      text: `What do you know about ${companyName}'s company culture?`,
      icon: getPromptIcon('company'),
      category: 'company',
      difficulty: 'medium',
      estimatedTime: '3-4 min',
    },
    {
      id: 'general-4',
      text: `Why should we hire you for this position?`,
      icon: getPromptIcon('general'),
      category: 'general',
      difficulty: 'medium',
      estimatedTime: '3-5 min',
    },
    {
      id: 'behavioral-3',
      text: `Tell me about a time you failed and what you learned from it`,
      icon: getPromptIcon('behavioral'),
      category: 'behavioral',
      difficulty: 'hard',
      estimatedTime: '5-7 min',
    },
  ];

  const prompts = generatePrompts();
  const selectedCount = selectedPrompts.length;

  return (
    <div className={cn("space-y-4", className)}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb className="w-5 h-5 text-orange-400" />
        <h3 className="text-lg font-semibold text-white">Smart Interview Prompts</h3>
        {selectedCount > 0 && (
          <div className="flex items-center gap-1 px-2 py-1 bg-orange-500/20 text-orange-300 rounded-full text-sm">
            <Star className="w-3 h-3" />
            {selectedCount} selected
          </div>
        )}
      </div>

      {/* Prompts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {prompts.map((prompt) => {
          const isSelected = selectedPrompts.includes(prompt.text);
          const isHovered = hoveredPrompt === prompt.id;
          
          return (
            <Card
              key={prompt.id}
              className={cn(
                "relative group cursor-pointer transition-all duration-200 border",
                isSelected 
                  ? "bg-orange-500/20 border-orange-500/50 text-orange-100" 
                  : "bg-gray-800/50 border-gray-700 text-gray-300 hover:bg-gray-700/50 hover:border-orange-500/30",
                isHovered && "scale-105 shadow-lg"
              )}
              onClick={() => onPromptSelect(prompt.text)}
              onMouseEnter={() => setHoveredPrompt(prompt.id)}
              onMouseLeave={() => setHoveredPrompt(null)}
            >
              <div className="p-4">
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      "p-1.5 rounded-full",
                      isSelected ? "bg-orange-500/30 text-orange-200" : "bg-gray-700 text-gray-400"
                    )}>
                      {prompt.icon}
                    </div>
                    <span className={cn(
                      "text-xs font-medium px-2 py-1 rounded-full border",
                      getDifficultyColor(prompt.difficulty)
                    )}>
                      {prompt.difficulty}
                    </span>
                  </div>
                  
                  {isSelected && (
                    <CheckCircle className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  )}
                </div>

                {/* Prompt Text */}
                <p className="text-sm leading-relaxed mb-3 line-clamp-3">
                  {prompt.text}
                </p>

                {/* Footer */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Clock className="w-3 h-3" />
                    {prompt.estimatedTime}
                  </div>
                  
                  <ArrowRight className={cn(
                    "w-3 h-3 transition-transform duration-200",
                    isHovered ? "translate-x-1" : "translate-x-0",
                    isSelected ? "text-orange-400" : "text-gray-500"
                  )} />
                </div>
              </div>

              {/* Hover Overlay */}
              {isHovered && !isSelected && (
                <div className="absolute inset-0 bg-orange-500/5 rounded-lg pointer-events-none" />
              )}
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2 mt-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const behavioralPrompts = prompts.filter(p => p.category === 'behavioral');
            behavioralPrompts.forEach(p => onPromptSelect(p.text));
          }}
          className="text-xs bg-gray-800/50 border-gray-700 text-gray-300 hover:bg-gray-700/50 hover:border-orange-500/30"
        >
          <Users className="w-3 h-3 mr-1" />
          All Behavioral
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const companyPrompts = prompts.filter(p => p.category === 'company');
            companyPrompts.forEach(p => onPromptSelect(p.text));
          }}
          className="text-xs bg-gray-800/50 border-gray-700 text-gray-300 hover:bg-gray-700/50 hover:border-orange-500/30"
        >
          <TrendingUp className="w-3 h-3 mr-1" />
          All Company
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const easyPrompts = prompts.filter(p => p.difficulty === 'easy');
            easyPrompts.forEach(p => onPromptSelect(p.text));
          }}
          className="text-xs bg-gray-800/50 border-gray-700 text-gray-300 hover:bg-gray-700/50 hover:border-orange-500/30"
        >
          <Star className="w-3 h-3 mr-1" />
          Easy Questions
        </Button>
      </div>
    </div>
  );
};

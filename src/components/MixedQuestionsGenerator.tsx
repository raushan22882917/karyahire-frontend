import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Shuffle, 
  RefreshCw, 
  Clock, 
  Star, 
  Brain,
  Users,
  DollarSign,
  Crown,
  UserCheck,
  Loader2,
  CheckCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useHRRoundAPI } from '@/hooks/useHRRoundAPI';

interface MixedQuestionsGeneratorProps {
  selectedRounds: string[];
  companyName: string;
  position: string;
  roleLevel: string;
  onQuestionsGenerated: (questions: any[]) => void;
  className?: string;
}

const roundIcons: Record<string, React.ReactNode> = {
  initial_screening: <UserCheck className="w-4 h-4" />,
  personal_hr: <Users className="w-4 h-4" />,
  behavioral_hr: <Brain className="w-4 h-4" />,
  negotiation: <DollarSign className="w-4 h-4" />,
  final_leadership: <Crown className="w-4 h-4" />,
};

const roundNames: Record<string, string> = {
  initial_screening: 'Initial Screening',
  personal_hr: 'Personal HR',
  behavioral_hr: 'Behavioral HR',
  negotiation: 'Negotiation',
  final_leadership: 'Leadership',
};

const getDifficultyColor = (difficulty: string) => {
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

export const MixedQuestionsGenerator = ({
  selectedRounds,
  companyName,
  position,
  roleLevel,
  onQuestionsGenerated,
  className
}: MixedQuestionsGeneratorProps) => {
  const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentRound, setCurrentRound] = useState<string>('');
  const { getRoundQuestions, isLoading } = useHRRoundAPI();

  // Generate mixed questions from selected rounds
  const generateMixedQuestions = async () => {
    if (selectedRounds.length === 0) return;

    setIsGenerating(true);
    setGeneratedQuestions([]);
    
    const allQuestions: any[] = [];
    const questionsPerRound = Math.max(1, Math.floor(10 / selectedRounds.length)); // Distribute questions evenly

    try {
      for (const roundId of selectedRounds) {
        setCurrentRound(roundId);
        
        const response = await getRoundQuestions(
          roundId,
          position,
          companyName,
          roleLevel
        );

        if (response.success && response.data?.questions) {
          const questions = response.data.questions.slice(0, questionsPerRound);
          allQuestions.push(...questions.map((q: any) => ({
            ...q,
            sourceRound: roundId,
            sourceRoundName: roundNames[roundId],
          })));
        }

        // Add a small delay between requests
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Shuffle questions to mix them up
      const shuffledQuestions = allQuestions.sort(() => Math.random() - 0.5);
      setGeneratedQuestions(shuffledQuestions);
      onQuestionsGenerated(shuffledQuestions);

    } catch (error) {
      console.error('Error generating mixed questions:', error);
    } finally {
      setIsGenerating(false);
      setCurrentRound('');
    }
  };

  // Auto-generate questions when component mounts or rounds change
  useEffect(() => {
    if (selectedRounds.length > 0 && companyName && position) {
      generateMixedQuestions();
    }
  }, [selectedRounds, companyName, position, roleLevel]);

  const getRoundIcon = (roundId: string) => {
    return roundIcons[roundId] || <Users className="w-4 h-4" />;
  };

  const getRoundColor = (roundId: string) => {
    const colors: Record<string, string> = {
      initial_screening: 'bg-blue-500',
      personal_hr: 'bg-green-500',
      behavioral_hr: 'bg-purple-500',
      negotiation: 'bg-yellow-500',
      final_leadership: 'bg-red-500',
    };
    return colors[roundId] || 'bg-gray-500';
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Shuffle className="w-6 h-6 text-orange-400" />
          <h3 className="text-xl font-bold text-white">Mixed Questions Generator</h3>
        </div>
        <p className="text-orange-300">
          Questions from {selectedRounds.length} selected round{selectedRounds.length !== 1 ? 's' : ''} 
          mixed together for comprehensive practice
        </p>
      </div>

      {/* Selected Rounds */}
      <div className="flex flex-wrap justify-center gap-2">
        {selectedRounds.map((roundId) => (
          <Badge
            key={roundId}
            variant="outline"
            className={cn(
              "flex items-center gap-1 px-3 py-1",
              getRoundColor(roundId) + "/20",
              "border-" + getRoundColor(roundId).split('-')[1] + "-500/30",
              "text-" + getRoundColor(roundId).split('-')[1] + "-300"
            )}
          >
            {getRoundIcon(roundId)}
            {roundNames[roundId]}
          </Badge>
        ))}
      </div>

      {/* Generate Button */}
      <div className="flex justify-center">
        <Button
          onClick={generateMixedQuestions}
          disabled={isGenerating || selectedRounds.length === 0}
          className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating Questions...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4 mr-2" />
              Regenerate Mixed Questions
            </>
          )}
        </Button>
      </div>

      {/* Generation Progress */}
      {isGenerating && currentRound && (
        <Card className="bg-orange-500/10 border-orange-500/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Loader2 className="w-5 h-5 text-orange-400 animate-spin" />
              <div>
                <p className="text-orange-300 font-medium">
                  Generating questions from {roundNames[currentRound]}...
                </p>
                <p className="text-sm text-orange-200">
                  Please wait while we create mixed questions from all selected rounds
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Generated Questions */}
      {generatedQuestions.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-semibold text-white">
              Generated Questions ({generatedQuestions.length})
            </h4>
            <Badge variant="outline" className="bg-green-500/20 text-green-300 border-green-500/30">
              <CheckCircle className="w-3 h-3 mr-1" />
              Ready to Practice
            </Badge>
          </div>

          <div className="grid gap-4">
            {generatedQuestions.map((question, index) => (
              <Card
                key={question.question_id || index}
                className="bg-gray-800/50 border-gray-700 hover:border-orange-500/30 transition-colors"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "p-2 rounded-full",
                        getRoundColor(question.sourceRound) + "/20"
                      )}>
                        <div className={cn(
                          "text-white",
                          getRoundColor(question.sourceRound).replace('bg-', 'text-')
                        )}>
                          {getRoundIcon(question.sourceRound)}
                        </div>
                      </div>
                      <div>
                        <CardTitle className="text-base text-white">
                          Question {index + 1}
                        </CardTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge 
                            variant="outline" 
                            className={cn("text-xs", getDifficultyColor(question.difficulty_level))}
                          >
                            {question.difficulty_level}
                          </Badge>
                          <Badge 
                            variant="outline" 
                            className="text-xs bg-gray-700/50 border-gray-600 text-gray-300"
                          >
                            {question.sourceRoundName}
                          </Badge>
                          <div className="flex items-center gap-1 text-xs text-gray-400">
                            <Clock className="w-3 h-3" />
                            {question.time_allotted || 5} min
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  <CardDescription className="text-gray-300 text-base leading-relaxed">
                    {question.question_text}
                  </CardDescription>

                  {question.follow_up_questions && question.follow_up_questions.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-700">
                      <p className="text-xs text-orange-300 font-medium mb-2">Follow-up Questions:</p>
                      <div className="space-y-1">
                        {question.follow_up_questions.slice(0, 2).map((followUp: string, idx: number) => (
                          <p key={idx} className="text-xs text-gray-400">• {followUp}</p>
                        ))}
                        {question.follow_up_questions.length > 2 && (
                          <p className="text-xs text-gray-400">
                            +{question.follow_up_questions.length - 2} more follow-up questions
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isGenerating && generatedQuestions.length === 0 && selectedRounds.length > 0 && (
        <Card className="bg-gray-800/50 border-gray-700">
          <CardContent className="p-8 text-center">
            <div className="space-y-4">
              <div className="bg-orange-500/10 p-4 rounded-full w-fit mx-auto">
                <Brain className="w-8 h-8 text-orange-400" />
              </div>
              <div>
                <h4 className="text-lg font-medium text-white mb-2">Ready to Generate Questions</h4>
                <p className="text-gray-300">
                  Click the button above to generate mixed questions from your selected HR rounds.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

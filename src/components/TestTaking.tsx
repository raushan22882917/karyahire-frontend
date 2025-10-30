
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { TestQuestion } from '@/hooks/useTestQuestions';
import { useTestAttempts, TestAnswer } from '@/hooks/useTestAttempts';
import { useToast } from '@/hooks/use-toast';

interface TestTakingProps {
  test: {
    id: string;
    title: string;
    description?: string;
    test_type: string;
    questions: TestQuestion[];
    duration_minutes: number;
    passing_score: number;
  };
  attemptId: string;
  onComplete: () => void;
}

const TestTaking: React.FC<TestTakingProps> = ({ test, attemptId, onComplete }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<TestAnswer[]>([]);
  const [timeRemaining, setTimeRemaining] = useState(test.duration_minutes * 60); // in seconds
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { submitAnswer, completeTest, isCompleting } = useTestAttempts();
  const { toast } = useToast();

  const currentQuestion = test.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / test.questions.length) * 100;

  // Initialize answers array
  useEffect(() => {
    const initialAnswers: TestAnswer[] = test.questions.map((question, index) => ({
      attempt_id: attemptId,
      question_index: index,
      question_text: question.question,
      correct_answer: question.correct_answer.toString(),
      candidate_answer: '',
      points_possible: question.points || 1,
    }));
    setAnswers(initialAnswers);
  }, [test.questions, attemptId]);

  // Timer effect
  useEffect(() => {
    if (timeRemaining <= 0) {
      handleCompleteTest();
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerChange = (value: string) => {
    const updatedAnswers = [...answers];
    updatedAnswers[currentQuestionIndex].candidate_answer = value;
    setAnswers(updatedAnswers);

    // Auto-save answer
    submitAnswer(updatedAnswers[currentQuestionIndex]);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < test.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleCompleteTest = async () => {
    if (isCompleting) return;
    
    try {
      await completeTest({ attemptId, answers });
      onComplete();
    } catch (error) {
      console.error('Failed to complete test:', error);
    }
  };

  const isAnswered = (index: number) => {
    return answers[index]?.candidate_answer && answers[index]?.candidate_answer !== '';
  };

  const allAnswered = answers.every(answer => answer.candidate_answer && answer.candidate_answer !== '');

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-2xl font-bold">{test.title}</h1>
            <p className="text-gray-600">Question {currentQuestionIndex + 1} of {test.questions.length}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Clock className={`h-5 w-5 ${timeRemaining < 300 ? 'text-red-500' : 'text-blue-500'}`} />
              <span className={`font-mono text-lg ${timeRemaining < 300 ? 'text-red-500' : 'text-blue-500'}`}>
                {formatTime(timeRemaining)}
              </span>
            </div>
          </div>
        </div>
        
        <Progress value={progress} className="h-2" />
      </div>

      {/* Question */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Question {currentQuestionIndex + 1}
            {isAnswered(currentQuestionIndex) && (
              <CheckCircle2 className="h-5 w-5 text-green-500" />
            )}
            <span className="text-sm font-normal text-gray-500">
              ({currentQuestion.points || 1} point{(currentQuestion.points || 1) > 1 ? 's' : ''})
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-lg">{currentQuestion.question}</p>

          {test.test_type === 'mcq' && currentQuestion.options ? (
            <RadioGroup
              value={answers[currentQuestionIndex]?.candidate_answer || ''}
              onValueChange={handleAnswerChange}
            >
              {currentQuestion.options.map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="cursor-pointer flex-1">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          ) : (
            <Textarea
              value={answers[currentQuestionIndex]?.candidate_answer || ''}
              onChange={(e) => handleAnswerChange(e.target.value)}
              placeholder="Type your answer here..."
              rows={4}
            />
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <Button
          variant="outline"
          onClick={handlePreviousQuestion}
          disabled={currentQuestionIndex === 0}
        >
          Previous
        </Button>

        <div className="flex gap-2">
          {/* Question indicators */}
          {test.questions.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentQuestionIndex(index)}
              className={`w-8 h-8 rounded-full text-sm font-medium transition-colors ${
                index === currentQuestionIndex
                  ? 'bg-blue-500 text-white'
                  : isAnswered(index)
                  ? 'bg-green-100 text-green-700 border border-green-300'
                  : 'bg-gray-100 text-gray-500 border border-gray-300'
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>

        {currentQuestionIndex === test.questions.length - 1 ? (
          <Button
            onClick={handleCompleteTest}
            disabled={isCompleting}
            className={`${allAnswered ? 'bg-green-600 hover:bg-green-700' : ''}`}
          >
            {isCompleting ? 'Submitting...' : 'Complete Test'}
          </Button>
        ) : (
          <Button onClick={handleNextQuestion}>
            Next
          </Button>
        )}
      </div>

      {/* Warning for unanswered questions */}
      {!allAnswered && (
        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-yellow-600" />
          <span className="text-yellow-800">
            You have {answers.filter(a => !a.candidate_answer || a.candidate_answer === '').length} unanswered questions.
          </span>
        </div>
      )}
    </div>
  );
};

export default TestTaking;

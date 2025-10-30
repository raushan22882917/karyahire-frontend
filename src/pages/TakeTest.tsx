
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Clock, AlertCircle, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import Navigation from "@/components/Navigation";

interface TestQuestion {
  question: string;
  options: string[];
  correct_answer: string;
  points: number;
}

interface TestData {
  id: string;
  title: string;
  description?: string;
  test_type: string;
  questions: TestQuestion[];
  duration_minutes: number;
  passing_score: number;
}

const TakeTest = () => {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [test, setTest] = useState<TestData | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [attemptId, setAttemptId] = useState<string | null>(null);

  useEffect(() => {
    if (testId && user) {
      fetchTestData();
    }
  }, [testId, user]);

  useEffect(() => {
    if (timeRemaining > 0 && !isSubmitted) {
      const timer = setTimeout(() => {
        setTimeRemaining(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeRemaining === 0 && !isSubmitted) {
      handleSubmit();
    }
  }, [timeRemaining, isSubmitted]);

  const fetchTestData = async () => {
    try {
      const { data, error } = await supabase
        .from('recruiter_test_questions')
        .select('*')
        .eq('id', testId)
        .single();

      if (error) throw error;

      // Parse questions and ensure they conform to TestQuestion interface
      let parsedQuestions: TestQuestion[] = [];
      try {
        const questionsData = typeof data.questions === 'string' 
          ? JSON.parse(data.questions) 
          : data.questions;
        
        if (Array.isArray(questionsData)) {
          parsedQuestions = questionsData.map((q: any) => ({
            question: q.question || '',
            options: Array.isArray(q.options) ? q.options : [],
            correct_answer: q.correct_answer || '',
            points: q.points || 1
          }));
        }
      } catch (parseError) {
        console.error('Error parsing questions:', parseError);
        throw new Error('Invalid question format');
      }

      const testData: TestData = {
        id: data.id,
        title: data.title,
        description: data.description || undefined,
        test_type: data.test_type,
        questions: parsedQuestions,
        duration_minutes: data.duration_minutes,
        passing_score: data.passing_score
      };

      setTest(testData);
      setTimeRemaining(data.duration_minutes * 60);

      // Create test attempt
      const { data: attemptData, error: attemptError } = await supabase
        .from('test_attempts')
        .insert({
          test_id: testId,
          candidate_id: user.id,
          status: 'in_progress'
        })
        .select()
        .single();

      if (attemptError) throw attemptError;
      setAttemptId(attemptData.id);

    } catch (error) {
      console.error('Error fetching test:', error);
      toast({
        title: "Error",
        description: "Failed to load test data.",
        variant: "destructive",
      });
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionIndex: number, answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionIndex]: answer
    }));
  };

  const handleSubmit = async () => {
    if (!test || !attemptId) return;

    setIsSubmitted(true);

    try {
      // Calculate score
      let correctAnswers = 0;
      let totalPoints = 0;
      let earnedPoints = 0;

      const answerPromises = test.questions.map(async (question, index) => {
        const isCorrect = answers[index] === question.correct_answer;
        if (isCorrect) {
          correctAnswers++;
          earnedPoints += question.points;
        }
        totalPoints += question.points;

        // Insert answer record
        return supabase
          .from('test_answers')
          .insert({
            attempt_id: attemptId,
            question_index: index,
            question_text: question.question,
            candidate_answer: answers[index] || null,
            correct_answer: question.correct_answer,
            is_correct: isCorrect,
            points_earned: isCorrect ? question.points : 0,
            points_possible: question.points
          });
      });

      await Promise.all(answerPromises);

      const score = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0;

      // Update attempt with final results
      await supabase
        .from('test_attempts')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
          score: score,
          earned_points: earnedPoints,
          total_points: totalPoints,
          time_taken_minutes: test.duration_minutes - Math.floor(timeRemaining / 60)
        })
        .eq('id', attemptId);

      toast({
        title: "Test Submitted",
        description: `Your test has been submitted successfully. Score: ${score.toFixed(1)}%`,
      });

      navigate(`/test-results/${attemptId}`);

    } catch (error) {
      console.error('Error submitting test:', error);
      toast({
        title: "Error",
        description: "Failed to submit test. Please try again.",
        variant: "destructive",
      });
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading test...</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!test) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="p-8 text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Test Not Found</h2>
              <p className="text-gray-600 mb-4">The requested test could not be found.</p>
              <Button onClick={() => navigate('/dashboard')}>
                Return to Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const currentQ = test.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / test.questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Test Header */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl">{test.title}</CardTitle>
                <CardDescription className="mt-2">{test.description}</CardDescription>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-red-600">
                  <Clock className="h-5 w-5" />
                  <span className="font-mono text-lg">{formatTime(timeRemaining)}</span>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Progress */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">
                Question {currentQuestion + 1} of {test.questions.length}
              </span>
              <span className="text-sm text-gray-600">
                {Math.round(progress)}% Complete
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </CardContent>
        </Card>

        {/* Question */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">
              {currentQ.question}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={answers[currentQuestion] || ''}
              onValueChange={(value) => handleAnswerChange(currentQuestion, value)}
            >
              {currentQ.options.map((option, index) => (
                <div key={index} className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-50">
                  <RadioGroupItem value={option} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Navigation */}
        <Card>
          <CardContent className="p-4">
            <div className="flex justify-between items-center">
              <Button
                variant="outline"
                onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
                disabled={currentQuestion === 0}
              >
                Previous
              </Button>
              
              <div className="flex gap-2">
                {currentQuestion === test.questions.length - 1 ? (
                  <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700">
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Submit Test
                  </Button>
                ) : (
                  <Button
                    onClick={() => setCurrentQuestion(prev => Math.min(test.questions.length - 1, prev + 1))}
                  >
                    Next
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TakeTest;

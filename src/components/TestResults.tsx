
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, Clock, Target, User } from 'lucide-react';

interface TestResultsProps {
  attempt: {
    id: string;
    score: number;
    total_points: number;
    earned_points: number;
    time_taken_minutes: number;
    completed_at: string;
    status: string;
    recruiter_test_questions: {
      title: string;
      test_type: string;
      passing_score: number;
    };
  };
  answers?: Array<{
    question_text: string;
    candidate_answer: string;
    correct_answer: string;
    is_correct: boolean;
    points_earned: number;
    points_possible: number;
  }>;
}

const TestResults: React.FC<TestResultsProps> = ({ attempt, answers = [] }) => {
  const passed = attempt.score >= attempt.recruiter_test_questions.passing_score;
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl">{attempt.recruiter_test_questions.title}</CardTitle>
              <p className="text-gray-600 mt-1">Test Results</p>
            </div>
            <Badge className={passed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
              {passed ? 'PASSED' : 'FAILED'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Target className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{attempt.score.toFixed(1)}%</div>
                <div className="text-sm text-gray-500">Final Score</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{attempt.earned_points}/{attempt.total_points}</div>
                <div className="text-sm text-gray-500">Points Earned</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Clock className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{attempt.time_taken_minutes}</div>
                <div className="text-sm text-gray-500">Minutes</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <User className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{attempt.recruiter_test_questions.passing_score}%</div>
                <div className="text-sm text-gray-500">Required</div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-gray-600">
              Completed on {formatDate(attempt.completed_at)}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Question by Question Results */}
      {answers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Question by Question Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {answers.map((answer, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <h4 className="font-medium">Question {index + 1}</h4>
                  <div className="flex items-center gap-2">
                    {answer.is_correct ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                    <Badge variant={answer.is_correct ? 'default' : 'destructive'}>
                      {answer.points_earned}/{answer.points_possible} pts
                    </Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="font-medium text-gray-900">{answer.question_text}</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Your Answer:</p>
                      <p className={`p-2 rounded ${
                        answer.is_correct 
                          ? 'bg-green-50 text-green-800 border border-green-200' 
                          : 'bg-red-50 text-red-800 border border-red-200'
                      }`}>
                        {answer.candidate_answer || 'No answer provided'}
                      </p>
                    </div>

                    {!answer.is_correct && (
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">Correct Answer:</p>
                        <p className="p-2 rounded bg-green-50 text-green-800 border border-green-200">
                          {answer.correct_answer}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Performance Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span>Overall Performance:</span>
              <Badge className={passed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                {passed ? 'Above Passing Grade' : 'Below Passing Grade'}
              </Badge>
            </div>
            
            {answers.length > 0 && (
              <>
                <div className="flex justify-between items-center">
                  <span>Correct Answers:</span>
                  <span className="font-medium">
                    {answers.filter(a => a.is_correct).length} out of {answers.length}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span>Accuracy Rate:</span>
                  <span className="font-medium">
                    {((answers.filter(a => a.is_correct).length / answers.length) * 100).toFixed(1)}%
                  </span>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TestResults;


import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Users, Target, BookOpen, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface TestQuestion {
  question: string;
  options?: string[];
  correct_answer: string | number;
  points: number;
  explanation?: string;
}

const AvailableTests = () => {
  const navigate = useNavigate();
  
  const { data: tests = [], isLoading } = useQuery({
    queryKey: ['available-tests'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('recruiter_test_questions')
        .select('*')
        .eq('is_active', true)
        .lte('start_date', new Date().toISOString())
        .gte('end_date', new Date().toISOString());

      if (error) throw error;
      return data;
    },
  });

  const handleTakeTest = (testId: string) => {
    navigate(`/take-test/${testId}`);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getTestTypeColor = (type: string) => {
    switch (type) {
      case 'aptitude': return 'bg-blue-100 text-blue-800';
      case 'mcq': return 'bg-green-100 text-green-800';
      case 'technical': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const parseQuestions = (questions: any): TestQuestion[] => {
    if (Array.isArray(questions)) {
      return questions;
    }
    if (typeof questions === 'string') {
      try {
        return JSON.parse(questions);
      } catch {
        return [];
      }
    }
    return [];
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Available Tests
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center items-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (tests.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Available Tests
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tests available</h3>
            <p className="text-gray-600">Check back later for new assessment opportunities.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          Available Tests
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {tests.map((test) => {
          const questions = parseQuestions(test.questions);
          return (
            <div key={test.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1">{test.title}</h3>
                  {test.description && (
                    <p className="text-gray-600 text-sm mb-2">{test.description}</p>
                  )}
                  <div className="flex items-center gap-2">
                    <Badge className={getTestTypeColor(test.test_type)}>
                      {test.test_type.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-gray-500" />
                  <div>
                    <div className="font-medium">{test.duration_minutes} min</div>
                    <div className="text-gray-500">Duration</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gray-500" />
                  <div>
                    <div className="font-medium">{questions.length}</div>
                    <div className="text-gray-500">Questions</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-gray-500" />
                  <div>
                    <div className="font-medium">{test.passing_score}%</div>
                    <div className="text-gray-500">Pass Score</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 bg-blue-500 rounded-full"></div>
                  <div>
                    <div className="font-medium">{test.max_attempts}</div>
                    <div className="text-gray-500">Max Attempts</div>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-500">
                  Available until: {formatDate(test.end_date)}
                </div>
                <Button onClick={() => handleTakeTest(test.id)} size="sm">
                  Take Test
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default AvailableTests;

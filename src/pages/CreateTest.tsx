import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTestQuestions } from '@/hooks/useTestQuestions';
import AIQuestionGenerator from '@/components/AIQuestionGenerator';
import { SidebarProvider } from '@/components/ui/sidebar';
import { RecruiterSidebar } from '@/components/RecruiterSidebar';
import { useAllJobs } from '@/hooks/useAllJobs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const CreateTest = () => {
  const { createTest, isCreating } = useTestQuestions();
  const navigate = useNavigate();
  const { data: jobs = [], isLoading: jobsLoading } = useAllJobs();
  const [selectedJobId, setSelectedJobId] = React.useState<string>('');
  const [assignmentDetails, setAssignmentDetails] = React.useState({
    title: '',
    description: '',
    type: '',
    startDate: '',
    endDate: '',
    duration: 60,
    maxAttempts: 1,
    passingScore: 60
  });
  const [generatedQuestions, setGeneratedQuestions] = React.useState<any[]>([]);

  const handleCreateTest = (data: any) => {
    // Combine assignment details with generated questions
    const testData = {
      job_id: selectedJobId,
      title: assignmentDetails.title,
      description: assignmentDetails.description,
      test_type: assignmentDetails.type || 'mcq',
      questions: generatedQuestions,
      start_date: assignmentDetails.startDate,
      end_date: assignmentDetails.endDate,
      duration_minutes: assignmentDetails.duration,
      max_attempts: assignmentDetails.maxAttempts,
      passing_score: assignmentDetails.passingScore,
      is_active: true
    };
    createTest(testData);
    navigate('/test-questions');
  };

  const handleAssignmentChange = (field: string, value: string | number) => {
    setAssignmentDetails(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleQuestionsGenerated = (questions: any[]) => {
    setGeneratedQuestions(questions);
  };

  const renderQuestionPreview = (question: any, index: number) => {
    if (question.options) {
      // MCQ Question
      return (
        <div key={index} className="bg-gray-600 rounded-lg p-4 mb-4">
          <h4 className="font-semibold text-white mb-3">
            Question {index + 1}: {question.question}
          </h4>
          <div className="space-y-2">
            {question.options.map((option: string, optIndex: number) => (
              <div key={optIndex} className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded-full border-2 ${
                  optIndex === question.correct_answer 
                    ? 'border-green-400 bg-green-400' 
                    : 'border-gray-400'
                }`}></div>
                <span className={`text-sm ${
                  optIndex === question.correct_answer ? 'text-green-300' : 'text-gray-300'
                }`}>
                  {option}
                </span>
                {optIndex === question.correct_answer && (
                  <span className="text-green-400 text-xs font-medium">(Correct Answer)</span>
                )}
              </div>
            ))}
          </div>
          <div className="mt-3 text-xs text-gray-400">
            Points: {question.points} | Type: MCQ
          </div>
        </div>
      );
    } else if (question.sample_input) {
      // Coding Question
      return (
        <div key={index} className="bg-gray-600 rounded-lg p-4 mb-4">
          <h4 className="font-semibold text-white mb-3">
            Question {index + 1}: {question.question}
          </h4>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-gray-400">Sample Input:</span>
              <div className="bg-gray-700 p-2 rounded mt-1 font-mono text-gray-300">
                {question.sample_input}
              </div>
            </div>
            <div>
              <span className="text-gray-400">Sample Output:</span>
              <div className="bg-gray-700 p-2 rounded mt-1 font-mono text-gray-300">
                {question.sample_output}
              </div>
            </div>
            {question.starter_code && (
              <div>
                <span className="text-gray-400">Starter Code:</span>
                <div className="bg-gray-700 p-2 rounded mt-1 font-mono text-gray-300 text-xs">
                  {question.starter_code}
                </div>
              </div>
            )}
          </div>
          <div className="mt-3 text-xs text-gray-400">
            Points: {question.points} | Type: Coding
          </div>
        </div>
      );
    } else {
      // Text/Short Answer Question
      return (
        <div key={index} className="bg-gray-600 rounded-lg p-4 mb-4">
          <h4 className="font-semibold text-white mb-3">
            Question {index + 1}: {question.question}
          </h4>
          <div className="text-sm text-gray-300">
            <span className="text-gray-400">Expected Answer:</span> {question.correct_answer}
          </div>
          <div className="mt-3 text-xs text-gray-400">
            Points: {question.points} | Type: Text
          </div>
        </div>
      );
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gray-900">
        <RecruiterSidebar />
        <div className="flex-1 p-6">
          <div className="w-full">
            <div className="bg-gray-800 rounded-xl border border-gray-700 p-8 text-white shadow-2xl">
              {/* Header with Logo and Title */}
              <div className="flex items-center gap-4 mb-8">
                <img src="/ai.png" alt="Custom Logo" className="h-12 w-12 object-contain" />
                <div>
                  <h1 className="text-4xl font-bold text-white">Create New Test</h1>
                  <p className="text-gray-300 text-lg">Select a job post and create a test for candidates</p>
                </div>
              </div>

              {/* Job Selection Section - Top */}
              <div className="mb-8 p-6 bg-gray-700 rounded-lg border border-gray-600">
                <Label htmlFor="job_id" className="text-white font-semibold text-xl mb-4 block">
                  Select Job Post
                </Label>
                <Select
                  value={selectedJobId}
                  onValueChange={setSelectedJobId}
                  disabled={jobsLoading}
                >
                  <SelectTrigger className="bg-gray-600 border-gray-500 text-white h-14 rounded-lg text-base">
                    <SelectValue placeholder="Choose a job post to create test for" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-700 border-gray-600 text-white">
                    {jobs.map((job: any) => (
                      <SelectItem key={job.id} value={job.id} className="hover:bg-gray-600 text-white">
                        {job.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Main Content - Left and Right Sections */}
              {selectedJobId && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                  {/* Left Side - Assignment Details */}
                  <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-white mb-4">Assignment Details</h2>
                    <div className="bg-gray-700 rounded-lg p-6 space-y-4">
                      <div>
                        <Label htmlFor="title" className="text-white font-medium mb-2 block">
                          Assignment Title
                        </Label>
                        <Input
                          id="title"
                          placeholder="Enter assignment title"
                          value={assignmentDetails.title}
                          onChange={(e) => handleAssignmentChange('title', e.target.value)}
                          className="bg-gray-600 border-gray-500 text-white"
                        />
                      </div>

                      <div>
                        <Label htmlFor="description" className="text-white font-medium mb-2 block">
                          Description (Optional)
                        </Label>
                        <Textarea
                          id="description"
                          placeholder="Enter assignment description (optional)"
                          value={assignmentDetails.description}
                          onChange={(e) => handleAssignmentChange('description', e.target.value)}
                          className="bg-gray-600 border-gray-500 text-white min-h-[80px]"
                        />
                      </div>

                      <div>
                        <Label htmlFor="type" className="text-white font-medium mb-2 block">
                          Assignment Type
                        </Label>
                        <Select value={assignmentDetails.type} onValueChange={(value) => handleAssignmentChange('type', value)}>
                          <SelectTrigger className="bg-gray-600 border-gray-500 text-white">
                            <SelectValue placeholder="Select assignment type" />
                          </SelectTrigger>
                          <SelectContent className="bg-gray-700 border-gray-600 text-white">
                            <SelectItem value="technical" className="hover:bg-gray-600 text-white">Technical Test</SelectItem>
                            <SelectItem value="aptitude" className="hover:bg-gray-600 text-white">Aptitude Test</SelectItem>
                            <SelectItem value="mcq" className="hover:bg-gray-600 text-white">MCQ Test</SelectItem>
                            <SelectItem value="coding" className="hover:bg-gray-600 text-white">Coding Challenge</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="startDate" className="text-white font-medium mb-2 block">
                            Start Date
                          </Label>
                          <Input
                            id="startDate"
                            type="datetime-local"
                            value={assignmentDetails.startDate}
                            onChange={(e) => handleAssignmentChange('startDate', e.target.value)}
                            className="bg-gray-600 border-gray-500 text-white"
                          />
                        </div>
                        <div>
                          <Label htmlFor="endDate" className="text-white font-medium mb-2 block">
                            End Date
                          </Label>
                          <Input
                            id="endDate"
                            type="datetime-local"
                            value={assignmentDetails.endDate}
                            onChange={(e) => handleAssignmentChange('endDate', e.target.value)}
                            className="bg-gray-600 border-gray-500 text-white"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="duration" className="text-white font-medium mb-2 block">
                            Duration (minutes)
                          </Label>
                          <Input
                            id="duration"
                            type="number"
                            value={assignmentDetails.duration}
                            onChange={(e) => handleAssignmentChange('duration', parseInt(e.target.value))}
                            className="bg-gray-600 border-gray-500 text-white"
                          />
                        </div>
                        <div>
                          <Label htmlFor="maxAttempts" className="text-white font-medium mb-2 block">
                            Max Attempts
                          </Label>
                          <Input
                            id="maxAttempts"
                            type="number"
                            value={assignmentDetails.maxAttempts}
                            onChange={(e) => handleAssignmentChange('maxAttempts', parseInt(e.target.value))}
                            className="bg-gray-600 border-gray-500 text-white"
                          />
                        </div>
                        <div>
                          <Label htmlFor="passingScore" className="text-white font-medium mb-2 block">
                            Passing Score (%)
                          </Label>
                          <Input
                            id="passingScore"
                            type="number"
                            value={assignmentDetails.passingScore}
                            onChange={(e) => handleAssignmentChange('passingScore', parseInt(e.target.value))}
                            className="bg-gray-600 border-gray-500 text-white"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Side - AI Question Generator */}
                  <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-white mb-4">AI Question Generator</h2>
                    <div className="bg-gray-700 rounded-lg p-6">
                      <AIQuestionGenerator 
                        onQuestionsGenerated={handleQuestionsGenerated}
                        testType={assignmentDetails.type as any || 'mcq'}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Generated Questions Preview */}
              {generatedQuestions.length > 0 && (
                <div className="mb-8">
                  <Card className="bg-gray-700 border-gray-600">
                    <CardHeader>
                      <CardTitle className="text-white text-xl">
                        Generated Questions Preview ({generatedQuestions.length} questions)
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {generatedQuestions.map((question, index) => 
                        renderQuestionPreview(question, index)
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Submit Button */}
              {selectedJobId && generatedQuestions.length > 0 && (
                <div className="pt-6 border-t border-gray-600">
                  <Button 
                    onClick={handleCreateTest}
                    disabled={isCreating}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 text-lg"
                  >
                    {isCreating ? 'Creating Test...' : 'Create Test'}
                  </Button>
                </div>
              )}

              {/* Placeholder when no job is selected */}
              {!selectedJobId && (
                <div className="text-center py-12">
                  <p className="text-gray-400 text-lg">Please select a job post above to continue</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default CreateTest; 
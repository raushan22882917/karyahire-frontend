import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Edit, Trash2, Save, X, File, Calendar, Building, Briefcase, Tag, Award, Clock, Star } from "lucide-react";
import { useUserCompanyQuestions, useUpdateCompanyQuestion, useDeleteCompanyQuestion, CompanyQuestion } from "@/hooks/useCompanyQuestions";
import { useAuth } from "@/contexts/AuthContext";

const MyQuestionsTab: React.FC = () => {
  const { user } = useAuth();
  const { data: userQuestions = [], isLoading } = useUserCompanyQuestions();
  const updateQuestion = useUpdateCompanyQuestion();
  const deleteQuestion = useDeleteCompanyQuestion();
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<CompanyQuestion>>({});

  const handleEdit = (question: CompanyQuestion) => {
    setEditingId(question.id);
    setEditForm({
      company_name: question.company_name,
      position: question.position,
      question_text: question.question_text,
      question_type: question.question_type,
      difficulty_level: question.difficulty_level,
      interview_round: question.interview_round,
      tags: question.tags || [],
    });
  };

  const handleSave = async (id: string) => {
    try {
      await updateQuestion.mutateAsync({ id, updates: editForm });
      setEditingId(null);
      setEditForm({});
    } catch (error) {
      console.error('Failed to update question:', error);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this question? This action cannot be undone.')) {
      try {
        await deleteQuestion.mutateAsync(id);
      } catch (error) {
        console.error('Failed to delete question:', error);
      }
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'hard': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'technical': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'behavioral': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'case': return 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30';
      case 'coding': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg border border-orange-500/30">
          <File className="h-10 w-10 text-orange-400" />
        </div>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto mb-4"></div>
        <p className="text-gray-400 text-lg font-medium">Loading your questions...</p>
        <p className="text-gray-500 text-sm">Please wait while we fetch your contributions</p>
      </div>
    );
  }

  if (userQuestions.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="w-24 h-24 bg-gray-800/60 rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg border border-gray-700/50">
          <File className="h-12 w-12 text-gray-300" />
        </div>
        <h3 className="text-2xl font-bold text-white mb-4">No Questions Yet</h3>
        <p className="text-gray-300 text-lg mb-6 max-w-md mx-auto">
          You haven't contributed any questions yet. Start sharing your interview experiences to help the community!
        </p>
        <div className="inline-flex items-center gap-2 bg-orange-500/20 border border-orange-500/40 rounded-full px-6 py-3">
          <Star className="h-5 w-5 text-orange-400" />
          <span className="text-orange-300 font-medium">Be the first to contribute!</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Enhanced Header */}
      <div className="text-center mb-12">
        <div className="w-20 h-20 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg border border-orange-500/30">
          <Award className="h-10 w-10 text-orange-400" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-4">
          My Contributed Questions
        </h2>
        <p className="text-gray-300 text-lg mb-6 max-w-2xl mx-auto">
          Manage and edit your interview question contributions. Your insights are helping others prepare for their dream jobs.
        </p>
        <div className="inline-flex items-center gap-3 bg-orange-500/20 border border-orange-500/40 rounded-full px-6 py-3 shadow-lg">
          <div className="w-3 h-3 bg-orange-400 rounded-full animate-pulse"></div>
          <span className="text-orange-300 font-semibold text-lg">
            Total Contributions: {userQuestions.length}
          </span>
        </div>
      </div>

      {/* Enhanced Questions List */}
      <div className="space-y-6">
        {userQuestions.map((question, index) => (
          <Card 
            key={question.id} 
            className="group bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 hover:border-orange-500/40 transition-all duration-300 hover:shadow-lg hover:shadow-orange-500/20 rounded-2xl overflow-hidden"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <CardHeader className="p-8">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {editingId === question.id ? (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor={`company-${question.id}`} className="text-white font-medium">Company Name</Label>
                          <Input
                            id={`company-${question.id}`}
                            value={editForm.company_name || ''}
                            onChange={(e) => setEditForm(prev => ({ ...prev, company_name: e.target.value }))}
                            className="mt-1 bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-orange-500 focus:ring-orange-500/20"
                            placeholder="Enter company name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor={`position-${question.id}`} className="text-white font-medium">Position</Label>
                          <Input
                            id={`position-${question.id}`}
                            value={editForm.position || ''}
                            onChange={(e) => setEditForm(prev => ({ ...prev, position: e.target.value }))}
                            className="mt-1 bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-orange-500 focus:ring-orange-500/20"
                            placeholder="Enter position title"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor={`type-${question.id}`} className="text-white font-medium">Question Type</Label>
                          <Select
                            value={editForm.question_type || 'technical'}
                            onValueChange={(value) => setEditForm(prev => ({ ...prev, question_type: value }))}
                          >
                            <SelectTrigger className="mt-1 bg-gray-700/50 border-gray-600 text-white focus:border-orange-500 focus:ring-orange-500/20">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-gray-800 border-gray-700">
                              <SelectItem value="technical">Technical</SelectItem>
                              <SelectItem value="behavioral">Behavioral</SelectItem>
                              <SelectItem value="case">Case Study</SelectItem>
                              <SelectItem value="coding">Coding</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor={`difficulty-${question.id}`} className="text-white font-medium">Difficulty</Label>
                          <Select
                            value={editForm.difficulty_level || 'medium'}
                            onValueChange={(value) => setEditForm(prev => ({ ...prev, difficulty_level: value }))}
                          >
                            <SelectTrigger className="mt-1 bg-gray-700/50 border-gray-600 text-white focus:border-orange-500 focus:ring-orange-500/20">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-gray-800 border-gray-700">
                              <SelectItem value="easy">Easy</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="hard">Hard</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor={`round-${question.id}`} className="text-white font-medium">Interview Round</Label>
                          <Input
                            id={`round-${question.id}`}
                            value={editForm.interview_round || ''}
                            onChange={(e) => setEditForm(prev => ({ ...prev, interview_round: e.target.value }))}
                            className="mt-1 bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-orange-500 focus:ring-orange-500/20"
                            placeholder="e.g., First Round"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`question-${question.id}`} className="text-white font-medium">Question Text</Label>
                        <Textarea
                          id={`question-${question.id}`}
                          value={editForm.question_text || ''}
                          onChange={(e) => setEditForm(prev => ({ ...prev, question_text: e.target.value }))}
                          className="mt-1 bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-orange-500 focus:ring-orange-500/20"
                          rows={4}
                          placeholder="Enter your question here..."
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Company and Position Header */}
                      <div className="flex items-center gap-3 mb-4">
                        <div className="flex items-center gap-2 bg-blue-500/20 px-4 py-2 rounded-full border border-blue-500/30">
                          <Building className="h-5 w-5 text-blue-400" />
                          <span className="font-semibold text-blue-300">{question.company_name}</span>
                        </div>
                        <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                        <div className="flex items-center gap-2 bg-green-500/20 px-4 py-2 rounded-full border border-green-500/30">
                          <Briefcase className="h-5 w-5 text-green-400" />
                          <span className="font-semibold text-green-300">{question.position}</span>
                        </div>
                      </div>

                      {/* Question Text */}
                      <div className="bg-gray-700/30 rounded-xl p-4 border border-gray-600/50">
                        <p className="text-gray-200 text-lg leading-relaxed">{question.question_text}</p>
                      </div>

                      {/* Tags and Metadata */}
                      <div className="flex flex-wrap gap-3 mb-4">
                        <Badge 
                          className={`${getTypeColor(question.question_type)} px-3 py-1 text-sm font-medium`}
                        >
                          {question.question_type}
                        </Badge>
                        <Badge 
                          className={`${getDifficultyColor(question.difficulty_level)} px-3 py-1 text-sm font-medium`}
                        >
                          {question.difficulty_level}
                        </Badge>
                        {question.interview_round && (
                          <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 px-3 py-1 text-sm font-medium">
                            {question.interview_round}
                          </Badge>
                        )}
                      </div>

                      {/* Tags */}
                      {question.tags && question.tags.length > 0 && (
                        <div className="flex items-center gap-2 mb-4">
                          <Tag className="h-5 w-5 text-gray-400" />
                          <div className="flex flex-wrap gap-2">
                            {question.tags.map((tag, index) => (
                              <Badge key={index} variant="outline" className="text-xs border-gray-600 text-gray-300 bg-gray-700/50">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* File Info */}
                      {question.file_name && (
                        <div className="flex items-center gap-3 bg-gray-700/30 rounded-lg p-3 border border-gray-600/50">
                          <File className="h-5 w-5 text-blue-400" />
                          <div className="flex-1">
                            <span className="text-blue-300 font-medium">{question.file_name}</span>
                            {question.file_size && (
                              <span className="text-gray-400 text-sm ml-2">
                                ({(question.file_size / 1024 / 1024).toFixed(2)} MB)
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Timestamps */}
                      <div className="flex items-center gap-4 text-sm text-gray-400 pt-2 border-t border-gray-700/50">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          <span>Created: {formatDate(question.created_at)}</span>
                        </div>
                        {question.updated_at !== question.created_at && (
                          <>
                            <div className="w-1 h-1 bg-gray-500 rounded-full"></div>
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4" />
                              <span>Updated: {formatDate(question.updated_at)}</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Action Buttons */}
                <div className="flex items-center gap-3 ml-6">
                  {editingId === question.id ? (
                    <>
                      <Button
                        size="sm"
                        onClick={() => handleSave(question.id)}
                        disabled={updateQuestion.isPending}
                        className="bg-orange-500 hover:bg-orange-600 text-white border-0 px-4 py-2 shadow-lg hover:shadow-orange-500/25 transition-all duration-300"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleCancel}
                        disabled={updateQuestion.isPending}
                        className="border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:border-gray-500 px-4 py-2 transition-all duration-300"
                      >
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(question)}
                        className="border-orange-500/50 text-orange-400 hover:bg-orange-500/20 hover:border-orange-400 px-4 py-2 transition-all duration-300 group-hover:border-orange-400"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(question.id)}
                        disabled={deleteQuestion.isPending}
                        className="border-red-500/50 text-red-400 hover:bg-red-500/20 hover:border-red-400 px-4 py-2 transition-all duration-300 group-hover:border-red-400"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default MyQuestionsTab;

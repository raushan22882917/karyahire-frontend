import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { X, Upload, File, Trash2, MessageSquare } from "lucide-react";
import { useAddCompanyQuestion, useUploadFile, NewCompanyQuestion } from "@/hooks/useCompanyQuestions";

export function CompanyQuestionForm() {
  const [formData, setFormData] = useState<NewCompanyQuestion>({
    company_name: "",
    position: "",
    question_text: "",
    question_type: "technical",
    difficulty_level: "medium",
    interview_round: "",
    tags: [],
  });
  const [tagInput, setTagInput] = useState("");
  const [uploadedFile, setUploadedFile] = useState<{
    file_url: string;
    file_name: string;
    file_size: number;
    file_type: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addQuestion = useAddCompanyQuestion();
  const uploadFile = useUploadFile();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!uploadedFile) {
      alert("Please upload a file before submitting.");
      return;
    }
    
    const submitData = {
      ...formData,
      question_text: uploadedFile.file_name, // Use filename as question identifier
      file_url: uploadedFile.file_url,
      file_name: uploadedFile.file_name,
      file_size: uploadedFile.file_size,
      file_type: uploadedFile.file_type,
    };
    
    addQuestion.mutate(submitData);
    
    // Reset form on success
    if (!addQuestion.isError) {
      setFormData({
        company_name: "",
        position: "",
        question_text: "",
        question_type: "technical",
        difficulty_level: "medium",
        interview_round: "",
        tags: [],
      });
      setTagInput("");
      setUploadedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...(prev.tags || []), tagInput.trim()]
      }));
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags?.filter(tag => tag !== tagToRemove) || []
    }));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert("File size must be less than 10MB");
      return;
    }

    try {
      const result = await uploadFile.mutateAsync(file);
      setUploadedFile(result);
    } catch (error) {
      console.error("File upload failed:", error);
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="max-w-4xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Company and Position */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <Label htmlFor="company_name" className="text-white font-medium text-base">
              Company Name *
            </Label>
            <Input
              id="company_name"
              value={formData.company_name}
              onChange={(e) => setFormData(prev => ({ ...prev, company_name: e.target.value }))}
              placeholder="e.g., Google, Microsoft, Amazon"
              required
              className="w-full bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-orange-500 focus:ring-orange-500/20 h-12 text-base"
            />
          </div>
          <div className="space-y-3">
            <Label htmlFor="position" className="text-white font-medium text-base">
              Position *
            </Label>
            <Input
              id="position"
              value={formData.position}
              onChange={(e) => setFormData(prev => ({ ...prev, position: e.target.value }))}
              placeholder="e.g., Software Engineer, Data Scientist"
              required
              className="w-full bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-orange-500 focus:ring-orange-500/20 h-12 text-base"
            />
          </div>
        </div>

        {/* Question Type, Difficulty, and Interview Round */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-3">
            <Label htmlFor="question_type" className="text-white font-medium text-base">
              Question Type
            </Label>
            <Select
              value={formData.question_type}
              onValueChange={(value) => setFormData(prev => ({ ...prev, question_type: value }))}
            >
              <SelectTrigger className="w-full bg-gray-700/50 border-gray-600 text-white focus:border-orange-500 focus:ring-orange-500/20 h-12">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700">
                <SelectItem value="technical">Technical</SelectItem>
                <SelectItem value="behavioral">Behavioral</SelectItem>
                <SelectItem value="case">Case Study</SelectItem>
                <SelectItem value="coding">Coding</SelectItem>
                <SelectItem value="system_design">System Design</SelectItem>
                <SelectItem value="aptitude">Aptitude</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label htmlFor="difficulty_level" className="text-white font-medium text-base">
              Difficulty Level
            </Label>
            <Select
              value={formData.difficulty_level}
              onValueChange={(value) => setFormData(prev => ({ ...prev, difficulty_level: value }))}
            >
              <SelectTrigger className="w-full bg-gray-700/50 border-gray-600 text-white focus:border-orange-500 focus:ring-orange-500/20 h-12">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700">
                <SelectItem value="easy">Easy</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="hard">Hard</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label htmlFor="interview_round" className="text-white font-medium text-base">
              Interview Round
            </Label>
            <Input
              id="interview_round"
              value={formData.interview_round}
              onChange={(e) => setFormData(prev => ({ ...prev, interview_round: e.target.value }))}
              placeholder="e.g., First Round, Final Round"
              className="w-full bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-orange-500 focus:ring-orange-500/20 h-12 text-base"
            />
          </div>
        </div>

        {/* Tags */}
        <div className="space-y-3">
          <Label className="text-white font-medium text-base">Tags</Label>
          <div className="space-y-3">
            <div className="flex gap-2">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Add tags (e.g., React, Python, Algorithms)"
                className="flex-1 bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-orange-500 focus:ring-orange-500/20 h-12 text-base"
              />
              <Button
                type="button"
                onClick={addTag}
                className="bg-orange-500 hover:bg-orange-600 text-white border-0 px-6 h-12 shadow-lg hover:shadow-orange-500/25 transition-all duration-300"
              >
                Add
              </Button>
            </div>
            {formData.tags && formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.tags.map((tag, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="bg-orange-500/20 text-orange-300 border border-orange-500/30 px-3 py-1 text-sm font-medium"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-2 hover:text-orange-100 transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* File Upload */}
        <div className="space-y-3">
          <Label className="text-white font-medium text-base">Upload Question File *</Label>
          <div className="space-y-4">
            {!uploadedFile ? (
              <div className="border-2 border-dashed border-gray-600 rounded-xl p-8 text-center hover:border-orange-500/60 transition-colors duration-300">
                <div className="w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-orange-500/30">
                  <Upload className="h-8 w-8 text-orange-400" />
                </div>
                <p className="text-gray-300 text-lg mb-2">Drop your file here or click to browse</p>
                <p className="text-gray-400 text-sm mb-4">Supports PDF, DOC, DOCX, TXT (Max 10MB)</p>
                <Button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-orange-500 hover:bg-orange-600 text-white border-0 px-6 py-2 shadow-lg hover:shadow-orange-500/25 transition-all duration-300"
                >
                  Choose File
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileUpload}
                  accept=".pdf,.doc,.docx,.txt"
                  className="hidden"
                />
              </div>
            ) : (
              <div className="bg-green-500/20 border border-green-500/30 rounded-xl p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center border border-green-500/30">
                      <File className="h-6 w-6 text-green-400" />
                    </div>
                    <div>
                      <p className="text-green-300 font-medium">{uploadedFile.file_name}</p>
                      <p className="text-green-400 text-sm">{formatFileSize(uploadedFile.file_size)}</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    onClick={removeFile}
                    variant="outline"
                    className="border-red-500/50 text-red-400 hover:bg-red-500/20 hover:border-red-400"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Remove
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-6">
          <Button
            type="submit"
            disabled={!uploadedFile || addQuestion.isPending}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white border-0 py-4 text-lg font-semibold shadow-lg hover:shadow-orange-500/25 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {addQuestion.isPending ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Sharing Question...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Share Question with Community
              </div>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
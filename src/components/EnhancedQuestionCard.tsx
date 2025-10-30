import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Building2, 
  User, 
  Calendar, 
  Download, 
  File, 
  ThumbsUp, 
  ThumbsDown,
  Share2,
  Bookmark,
  MessageCircle,
  Archive
} from "lucide-react";
import { CompanyQuestion } from "@/hooks/useCompanyQuestions";
import { useToggleLike } from "@/hooks/useCompanyQuestions";
import { useCompanyZipDownload } from "@/hooks/useCompanyZipDownload";
import { useAuth } from "@/contexts/AuthContext";
import { format } from "date-fns";

interface EnhancedQuestionCardProps {
  question: CompanyQuestion;
}

export function EnhancedQuestionCard({ question }: EnhancedQuestionCardProps) {
  const { user } = useAuth();
  const toggleLike = useToggleLike();
  const { downloadCompanyFiles, isDownloading } = useCompanyZipDownload();
  const [isLiking, setIsLiking] = useState(false);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "medium": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "hard": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "technical": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "behavioral": return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      case "coding": return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
      case "hr": return "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200";
      case "system_design": return "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200";
      case "aptitude": return "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  const handleLike = async (likeType: 'like' | 'dislike') => {
    if (!user) return;
    
    setIsLiking(true);
    try {
      await toggleLike.mutateAsync({ questionId: question.id, likeType });
    } finally {
      setIsLiking(false);
    }
  };

  const handleDownload = () => {
    if (question.file_url) {
      const link = document.createElement('a');
      link.href = question.file_url;
      link.download = question.file_name || 'question-file';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Interview Question from ${question.company_name}`,
          text: `${question.position} position at ${question.company_name}`,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(
        `Interview Question from ${question.company_name} - ${question.position}\n\n${window.location.href}`
      );
    }
  };

  const handleDownloadCompanyFiles = () => {
    downloadCompanyFiles(question.company_name);
  };

  return (
    <Card className="hover:shadow-xl transition-all duration-300 border-0 bg-white dark:bg-gray-800 shadow-lg max-w-full h-full">
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex-shrink-0">
              <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="min-w-0 flex-1">
              <CardTitle className="text-base font-bold text-gray-900 dark:text-white truncate">
                {question.company_name}
              </CardTitle>
              <p className="text-sm text-gray-600 dark:text-gray-300 font-medium truncate">
                {question.position}
              </p>
            </div>
          </div>
          
          <div className="flex gap-1.5 flex-wrap">
            <Badge className={`${getDifficultyColor(question.difficulty_level)} text-xs font-medium px-2 py-0.5`}>
              {question.difficulty_level}
            </Badge>
            <Badge className={`${getTypeColor(question.question_type)} text-xs font-medium px-2 py-0.5`}>
              {question.question_type}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">

        {/* File Attachment */}
        {question.file_url && question.file_name && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-blue-100 dark:bg-blue-800 rounded-lg flex-shrink-0">
                <File className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-gray-900 dark:text-white truncate text-sm">
                  {question.file_name}
                </p>
                {question.file_size && (
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {(question.file_size / 1024 / 1024).toFixed(2)} MB
                  </p>
                )}
              </div>
              <div className="flex gap-1">
                <Button
                  onClick={handleDownload}
                  variant="outline"
                  size="sm"
                  className="bg-white dark:bg-gray-800 hover:bg-blue-50 dark:hover:bg-blue-900/20 border-blue-200 dark:border-blue-700 flex-shrink-0 h-8 px-2"
                >
                  <Download className="h-3 w-3 mr-1" />
                  <span className="text-xs">File</span>
                </Button>
                <Button
                  onClick={handleDownloadCompanyFiles}
                  disabled={isDownloading}
                  variant="outline"
                  size="sm"
                  className="bg-white dark:bg-gray-800 hover:bg-green-50 dark:hover:bg-green-900/20 border-green-200 dark:border-green-700 flex-shrink-0 h-8 px-2"
                >
                  <Archive className="h-3 w-3 mr-1" />
                  <span className="text-xs">{isDownloading ? "..." : "ZIP"}</span>
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Tags */}
        {question.tags && question.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {question.tags.slice(0, 3).map((tag, index) => (
              <Badge 
                key={index} 
                variant="outline" 
                className="text-xs bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-2 py-0.5"
              >
                #{tag}
              </Badge>
            ))}
            {question.tags.length > 3 && (
              <Badge 
                variant="outline" 
                className="text-xs bg-gray-100 dark:bg-gray-600 border-gray-300 dark:border-gray-500 text-gray-600 dark:text-gray-300 px-2 py-0.5"
              >
                +{question.tags.length - 3} more
              </Badge>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-1.5">
            {/* Like Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleLike('like')}
              disabled={isLiking || !user}
              className={`flex items-center gap-1.5 px-2 py-1 rounded-full transition-all text-xs h-7 ${
                question.user_like === 'like' 
                  ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' 
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <ThumbsUp className={`h-3 w-3 ${question.user_like === 'like' ? 'fill-current' : ''}`} />
              <span className="font-medium">{question.like_count || 0}</span>
            </Button>

            {/* Dislike Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleLike('dislike')}
              disabled={isLiking || !user}
              className={`flex items-center gap-1.5 px-2 py-1 rounded-full transition-all text-xs h-7 ${
                question.user_like === 'dislike' 
                  ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' 
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <ThumbsDown className={`h-3 w-3 ${question.user_like === 'dislike' ? 'fill-current' : ''}`} />
              <span className="font-medium">{question.dislike_count || 0}</span>
            </Button>
          </div>

          <div className="flex items-center gap-1">
            {/* Bookmark Button */}
            <Button
              variant="ghost"
              size="sm"
              className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 h-7 w-7"
            >
              <Bookmark className="h-3 w-3" />
            </Button>

            {/* Share Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleShare}
              className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 h-7 w-7"
            >
              <Share2 className="h-3 w-3" />
            </Button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 text-xs text-gray-600 dark:text-gray-400 pt-3 border-t border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-xs">
              {question.profiles?.full_name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <span className="font-medium text-gray-900 dark:text-white truncate block text-xs">
                {question.profiles?.full_name || "Anonymous"}
              </span>
              {question.interview_round && (
                <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-1.5 py-0.5 rounded-full">
                  {question.interview_round.replace("_", " ")}
                </span>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400 flex-shrink-0">
            <Calendar className="h-3 w-3" />
            <span className="text-xs">{format(new Date(question.created_at), "MMM dd")}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

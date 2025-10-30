import { Badge } from '@/components/ui/badge';
import { Target } from 'lucide-react';

interface SkillMatchBadgeProps {
  matchPercentage: number;
}

const SkillMatchBadge = ({ matchPercentage }: SkillMatchBadgeProps) => {
  const getMatchColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-100 text-green-800 border-green-300';
    if (percentage >= 60) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    if (percentage >= 40) return 'bg-orange-100 text-orange-800 border-orange-300';
    if (percentage > 0) return 'bg-red-100 text-red-800 border-red-300';
    return 'bg-gray-100 text-gray-600 border-gray-300';
  };

  const getMatchText = (percentage: number) => {
    if (percentage >= 80) return 'Excellent Match';
    if (percentage >= 60) return 'Good Match';
    if (percentage >= 40) return 'Fair Match';
    if (percentage > 0) return 'Low Match';
    return 'No Match';
  };

  return (
    <Badge className={`${getMatchColor(matchPercentage)} font-medium`}>
      <Target className="h-3 w-3 mr-1" />
      {matchPercentage}% Match
    </Badge>
  );
};

export default SkillMatchBadge;

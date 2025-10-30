import React from "react";

interface CandidateInsightCardProps {
  name: string;
  title: string;
  avatarUrl?: string;
  jobRequirements: string;
  skills: string;
  strengths: string;
  gaps: string;
  onViewProfile?: () => void;
}

export const CandidateInsightCard: React.FC<CandidateInsightCardProps> = ({
  name,
  title,
  avatarUrl,
  jobRequirements,
  skills,
  strengths,
  gaps,
  onViewProfile,
}) => (
  <div className="bg-white rounded-2xl shadow-lg p-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center max-w-2xl">
    <div className="flex-shrink-0">
      {avatarUrl ? (
        <img src={avatarUrl} alt={name} className="w-24 h-24 rounded-xl object-cover" />
      ) : (
        <div className="w-24 h-24 rounded-xl bg-gray-200" />
      )}
    </div>
    <div className="flex-1 w-full">
      <div className="flex items-center justify-between mb-2">
        <div>
          <div className="font-bold text-lg text-gray-800">{name}</div>
          <div className="text-gray-500 text-sm">{title}</div>
        </div>
        <button
          className="px-4 py-1 bg-blue-600 text-white rounded-full hover:bg-blue-700 text-xs font-semibold shadow"
          onClick={onViewProfile}
        >
          View Profile
        </button>
      </div>
      <div className="divide-y divide-gray-200 mt-2">
        <div className="py-2 flex">
          <div className="w-40 text-gray-500 font-medium">Job Requirements</div>
          <div className="flex-1">{jobRequirements}</div>
        </div>
        <div className="py-2 flex">
          <div className="w-40 text-gray-500 font-medium">Candidate's Skills</div>
          <div className="flex-1">{skills}</div>
        </div>
        <div className="py-2 flex">
          <div className="w-40 text-gray-500 font-medium">Strengths</div>
          <div className="flex-1">{strengths}</div>
        </div>
        <div className="py-2 flex">
          <div className="w-40 text-gray-500 font-medium">Potential Gaps</div>
          <div className="flex-1">{gaps}</div>
        </div>
      </div>
    </div>
  </div>
); 
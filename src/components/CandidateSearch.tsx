import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCandidateMatching } from "@/hooks/useCandidateMatching";
import { Search, User, Mail, Phone, MapPin, Send, FileText, Briefcase, Target, Percent, CheckCircle, XCircle, Info } from "lucide-react";
import SkillMatchBadge from "@/components/SkillMatchBadge";

interface CandidateSearchProps {
  onSendOffer: (candidateId: string, candidateName: string, candidateEmail: string) => void;
  onSendAssignment?: (candidateId: string, candidateName: string, candidateEmail: string) => void;
}

const CandidateSearch = ({ onSendOffer, onSendAssignment }: CandidateSearchProps) => {
  const [searchCriteria, setSearchCriteria] = useState({
    minMatchPercentage: 50,
    requiredSkills: [] as string[],
    experienceLevel: '',
    location: '',
  });
  const [skillInput, setSkillInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<any>(null);

  const { data: candidates, isLoading, error } = useCandidateMatching(
    isSearching ? searchCriteria : null
  );

  const handleAddSkill = () => {
    if (skillInput.trim() && !searchCriteria.requiredSkills.includes(skillInput.trim())) {
      setSearchCriteria(prev => ({
        ...prev,
        requiredSkills: [...prev.requiredSkills, skillInput.trim()]
      }));
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSearchCriteria(prev => ({
      ...prev,
      requiredSkills: prev.requiredSkills.filter(skill => skill !== skillToRemove)
    }));
  };

  const handleSearch = () => {
    if (searchCriteria.requiredSkills.length === 0) {
      alert('Please add at least one required skill');
      return;
    }
    setIsSearching(true);
    setSelectedCandidate(null);
  };

  const handleClearSearch = () => {
    setIsSearching(false);
    setSelectedCandidate(null);
    setSearchCriteria({
      minMatchPercentage: 50,
      requiredSkills: [],
      experienceLevel: '',
      location: '',
    });
  };

  const getSkillMatchStatus = (candidateSkill: string, requiredSkills: string[]) => {
    const normalizeSkill = (skill: string) => skill.toLowerCase().trim();
    const normalizedCandidateSkill = normalizeSkill(candidateSkill);
    const normalizedRequiredSkills = requiredSkills.map(normalizeSkill);

    // Check for exact match
    if (normalizedRequiredSkills.includes(normalizedCandidateSkill)) {
      return { status: 'exact', matchedSkill: candidateSkill };
    }

    // Check for partial match
    for (const requiredSkill of normalizedRequiredSkills) {
      if (normalizedCandidateSkill.includes(requiredSkill) || requiredSkill.includes(normalizedCandidateSkill)) {
        return { status: 'partial', matchedSkill: requiredSkill };
      }
    }

    // Check for word-based match
    for (const requiredSkill of normalizedRequiredSkills) {
      const requiredWords = requiredSkill.split(/\s+/);
      for (const word of requiredWords) {
        if (word.length > 3 && normalizedCandidateSkill.includes(word)) {
          return { status: 'word', matchedSkill: word };
        }
      }
    }

    return { status: 'none', matchedSkill: null };
  };

  const getSkillBadgeVariant = (status: string) => {
    switch (status) {
      case 'exact': return 'default';
      case 'partial': return 'secondary';
      case 'word': return 'outline';
      default: return 'outline';
    }
  };

  const getSkillBadgeColor = (status: string) => {
    switch (status) {
      case 'exact': return 'bg-green-500 text-white';
      case 'partial': return 'bg-blue-100 text-blue-800';
      case 'word': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Find Matching Candidates from Resume Database
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Search Criteria */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="minMatch">Minimum Match Percentage</Label>
              <Select
                value={searchCriteria.minMatchPercentage.toString()}
                onValueChange={(value) => setSearchCriteria(prev => ({
                  ...prev,
                  minMatchPercentage: parseInt(value)
                }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30% or higher</SelectItem>
                  <SelectItem value="50">50% or higher</SelectItem>
                  <SelectItem value="70">70% or higher</SelectItem>
                  <SelectItem value="80">80% or higher</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="experience">Experience Level</Label>
              <Select
                value={searchCriteria.experienceLevel}
                onValueChange={(value) => setSearchCriteria(prev => ({
                  ...prev,
                  experienceLevel: value
                }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Any experience level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any experience level</SelectItem>
                  <SelectItem value="entry">Entry Level</SelectItem>
                  <SelectItem value="mid">Mid Level</SelectItem>
                  <SelectItem value="senior">Senior Level</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Skills Input */}
          <div className="space-y-2">
            <Label htmlFor="skills">Required Skills</Label>
            <div className="flex gap-2">
              <Input
                id="skills"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="Enter a skill (e.g., React, Python, etc.)"
                onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
              />
              <Button type="button" onClick={handleAddSkill} variant="outline">
                Add
              </Button>
            </div>
            
            {/* Skills Tags */}
            {searchCriteria.requiredSkills.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {searchCriteria.requiredSkills.map((skill) => (
                  <Badge
                    key={skill}
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() => handleRemoveSkill(skill)}
                  >
                    {skill} ×
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Search Actions */}
          <div className="flex gap-2">
            <Button onClick={handleSearch} disabled={isLoading}>
              <Search className="h-4 w-4 mr-2" />
              {isLoading ? 'Searching...' : 'Search Candidates'}
            </Button>
            {isSearching && (
              <Button variant="outline" onClick={handleClearSearch}>
                Clear Search
              </Button>
            )}
          </div>

          {/* Search Results */}
          {isSearching && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">
                  Search Results {candidates && `(${candidates.length} candidates found)`}
                </h3>
                {candidates && candidates.length > 0 && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Info className="h-4 w-4" />
                    <span>Click on a candidate to view detailed skill matching</span>
                  </div>
                )}
              </div>

              {error && (
                <div className="text-red-600 p-4 bg-red-50 rounded-lg">
                  Error searching candidates: {error.message}
                </div>
              )}

              {candidates && candidates.length === 0 && (
                <div className="text-gray-500 p-4 bg-gray-50 rounded-lg text-center">
                  No candidates found matching your criteria. Try adjusting the filters or minimum match percentage.
                </div>
              )}

              {candidates && candidates.length > 0 && (
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Candidate Details</TableHead>
                        <TableHead>Match Score</TableHead>
                        <TableHead>Experience</TableHead>
                        <TableHead>Matching Skills</TableHead>
                        <TableHead>Resume Summary</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {candidates.map((candidate) => (
                        <TableRow 
                          key={candidate.id}
                          className={`cursor-pointer hover:bg-gray-50 ${selectedCandidate?.id === candidate.id ? 'bg-blue-50' : ''}`}
                          onClick={() => setSelectedCandidate(selectedCandidate?.id === candidate.id ? null : candidate)}
                        >
                          <TableCell>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-gray-500" />
                                <span className="font-medium">{candidate.full_name}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-500">
                                <Mail className="h-3 w-3" />
                                {candidate.email}
                              </div>
                              {candidate.phone_number && (
                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                  <Phone className="h-3 w-3" />
                                  {candidate.phone_number}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <SkillMatchBadge matchPercentage={candidate.matchPercentage} />
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Briefcase className="h-3 w-3 text-gray-500" />
                              <span className="text-sm">{candidate.experience}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {candidate.matchingSkills.slice(0, 3).map((skill) => (
                                <Badge key={skill} variant="outline" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                              {candidate.matchingSkills.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{candidate.matchingSkills.length - 3} more
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="max-w-xs">
                              {candidate.resumeAnalysis.experience && candidate.resumeAnalysis.experience.length > 0 && (
                                <div className="text-xs text-gray-600">
                                  <p className="font-medium">Latest Experience:</p>
                                  <p>{candidate.resumeAnalysis.experience[0].title} at {candidate.resumeAnalysis.experience[0].organization}</p>
                                </div>
                              )}
                              {candidate.resumeAnalysis.education && candidate.resumeAnalysis.education.length > 0 && (
                                <div className="text-xs text-gray-500 mt-1">
                                  <p className="font-medium">Education:</p>
                                  <p>{candidate.resumeAnalysis.education[0].name}</p>
                                </div>
                              )}
                              {candidate.resumeAnalysis.skills && (
                                <div className="text-xs text-gray-500 mt-1">
                                  <p className="font-medium">Skills: {candidate.resumeAnalysis.skills.length}</p>
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSendOffer(candidate.id, candidate.full_name, candidate.email);
                              }}
                              className="bg-green-500 hover:bg-green-600 text-white"
                            >
                              <Send className="h-3 w-3 mr-1" />
                              Send Offer
                            </Button>
                            {/* Send Assignment Checkbox */}
                            {onSendAssignment && (
                              <div className="mt-2 flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  id={`send-assignment-${candidate.id}`}
                                  onChange={e => {
                                    if (e.target.checked) {
                                      onSendAssignment(candidate.id, candidate.full_name, candidate.email);
                                    }
                                  }}
                                />
                                <label htmlFor={`send-assignment-${candidate.id}`} className="text-xs cursor-pointer">Send Assignment</label>
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          )}

          {/* Detailed Skill Matching View */}
          {selectedCandidate && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-blue-500" />
                  Detailed Skill Matching for {selectedCandidate.full_name}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Match Summary */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{selectedCandidate.matchPercentage}%</div>
                    <div className="text-sm text-gray-600">Match Score</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{selectedCandidate.matchingSkills.length}</div>
                    <div className="text-sm text-gray-600">Matching Skills</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">{searchCriteria.requiredSkills.length}</div>
                    <div className="text-sm text-gray-600">Required Skills</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">
                      {selectedCandidate.resumeAnalysis.skills ? selectedCandidate.resumeAnalysis.skills.length : 0}
                    </div>
                    <div className="text-sm text-gray-600">Total Skills</div>
                  </div>
                </div>

                {/* Calculation Breakdown */}
                <div className="border-t pt-6">
                  <h4 className="font-semibold text-gray-900 mb-4">Match Calculation</h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Percent className="h-4 w-4 text-blue-500" />
                      <span className="font-medium">Formula: (Matching Skills / Required Skills) × 100</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      ({selectedCandidate.matchingSkills.length} / {searchCriteria.requiredSkills.length}) × 100 = {selectedCandidate.matchPercentage}%
                    </div>
                  </div>
                </div>

                {/* Skills Comparison */}
                <div className="border-t pt-6">
                  <h4 className="font-semibold text-gray-900 mb-4">Skills Comparison</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Required Skills */}
                    <div>
                      <h5 className="font-medium text-gray-900 mb-3">Required Skills ({searchCriteria.requiredSkills.length})</h5>
                      <div className="space-y-2">
                        {searchCriteria.requiredSkills.map((skill) => {
                          const isMatched = selectedCandidate.matchingSkills.some((matchSkill: string) => 
                            matchSkill.toLowerCase().includes(skill.toLowerCase()) || 
                            skill.toLowerCase().includes(matchSkill.toLowerCase())
                          );
                          return (
                            <div key={skill} className="flex items-center gap-2">
                              {isMatched ? (
                                <CheckCircle className="h-4 w-4 text-green-500" />
                              ) : (
                                <XCircle className="h-4 w-4 text-red-500" />
                              )}
                              <Badge variant="outline" className={isMatched ? "border-green-200 text-green-700" : ""}>
                                {skill}
                              </Badge>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Candidate Skills */}
                    <div>
                      <h5 className="font-medium text-gray-900 mb-3">Candidate Skills ({selectedCandidate.resumeAnalysis.skills ? selectedCandidate.resumeAnalysis.skills.length : 0})</h5>
                      <div className="space-y-2">
                        {selectedCandidate.resumeAnalysis.skills ? selectedCandidate.resumeAnalysis.skills.map((skill: string) => {
                          const matchStatus = getSkillMatchStatus(skill, searchCriteria.requiredSkills);
                          return (
                            <div key={skill} className="flex items-center gap-2">
                              {matchStatus.status !== 'none' ? (
                                <CheckCircle className="h-4 w-4 text-green-500" />
                              ) : (
                                <XCircle className="h-4 w-4 text-gray-400" />
                              )}
                              <Badge 
                                variant={getSkillBadgeVariant(matchStatus.status) as any}
                                className={getSkillBadgeColor(matchStatus.status)}
                              >
                                {skill}
                                {matchStatus.status !== 'none' && (
                                  <span className="ml-1 text-xs">
                                    → {matchStatus.matchedSkill}
                                  </span>
                                )}
                              </Badge>
                            </div>
                          );
                        }) : (
                          <div className="text-gray-500 text-sm">No skills data available</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Matching Skills Detail */}
                {selectedCandidate.matchingSkills.length > 0 && (
                  <div className="border-t pt-6">
                    <h4 className="font-semibold text-gray-900 mb-4">Matching Skills Detail</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {selectedCandidate.matchingSkills.map((skill: string) => (
                        <div key={skill} className="p-3 bg-green-50 rounded-lg border border-green-200">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <span className="font-medium text-green-800">{skill}</span>
                          </div>
                          <p className="text-xs text-green-600 mt-1">
                            Matches required skill
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CandidateSearch;

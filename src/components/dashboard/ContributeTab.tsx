import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CompanyQuestionForm } from "@/components/CompanyQuestionForm";
import MyQuestionsTab from "./MyQuestionsTab";
import { MessageSquare, Plus, FileText, Sparkles, Users, TrendingUp } from "lucide-react";
import { useUserCompanyQuestions } from "@/hooks/useCompanyQuestions";

const ContributeTab: React.FC = () => {
  const { data: userQuestions = [] } = useUserCompanyQuestions();
  const userContributionCount = userQuestions.length;

  return (
    <div className="space-y-8">
      {/* Enhanced Header Section */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-3 mb-6">
          <div className="w-16 h-16 bg-orange-500/20 rounded-2xl flex items-center justify-center shadow-lg border border-orange-500/30">
            <Sparkles className="h-8 w-8 text-orange-400" />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-white mb-4">
          Contribute to the Community
        </h1>
        <p className="text-gray-300 text-xl max-w-3xl mx-auto leading-relaxed">
          Share your interview experiences and help others prepare for their dream jobs. 
          Every question you contribute makes a difference.
        </p>
      </div>

      {/* Enhanced Tabs */}
      <Tabs defaultValue="share" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-10 bg-gray-800/60 p-2 rounded-2xl border border-gray-700/50 shadow-lg">
          <TabsTrigger 
            value="share" 
            className="data-[state=active]:bg-orange-500 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-xl transition-all duration-300 py-4 text-lg font-semibold"
          >
            <Plus className="h-5 w-5 mr-3" />
            Share Question
          </TabsTrigger>
          <TabsTrigger 
            value="my-questions" 
            className="data-[state=active]:bg-orange-500 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-xl transition-all duration-300 py-4 text-lg font-semibold"
          >
            <FileText className="h-5 w-5 mr-3" />
            My Questions ({userContributionCount})
          </TabsTrigger>
        </TabsList>

        {/* Share Question Tab */}
        <TabsContent value="share" className="mt-0">
          <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 shadow-lg hover:shadow-orange-500/20 transition-all duration-300 hover:border-orange-500/40 rounded-2xl overflow-hidden">
            <div className="p-10">
              <div className="text-center mb-10">
                <div className="w-20 h-20 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg border border-orange-500/30">
                  <Plus className="h-10 w-10 text-orange-400" />
                </div>
                <h2 className="text-3xl font-bold text-white mb-4">
                  Share Your Question
                </h2>
                <p className="text-gray-300 text-lg max-w-2xl mx-auto leading-relaxed">
                  Help the community by contributing interview questions from your experience. 
                  Your insights could be the key to someone's success.
                </p>
              </div>
              
              <CompanyQuestionForm />
            </div>
          </div>
        </TabsContent>

        {/* My Questions Tab */}
        <TabsContent value="my-questions" className="mt-0">
          <MyQuestionsTab />
        </TabsContent>
      </Tabs>

      {/* Enhanced Community Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="group bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-8 text-center hover:border-orange-500/40 hover:shadow-lg hover:shadow-orange-500/20 transition-all duration-300">
          <div className="w-16 h-16 bg-orange-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg border border-orange-500/30 group-hover:scale-110 transition-transform duration-300">
            <MessageSquare className="h-8 w-8 text-orange-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-3">Questions Shared</h3>
          <p className="text-4xl font-bold text-orange-400 mb-2">
            {userContributionCount}
          </p>
          <p className="text-orange-300 text-sm font-medium">Your contributions</p>
        </div>
        
        <div className="group bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-8 text-center hover:border-orange-500/40 hover:shadow-lg hover:shadow-orange-500/20 transition-all duration-300">
          <div className="w-16 h-16 bg-orange-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg border border-orange-500/30 group-hover:scale-110 transition-transform duration-300">
            <Users className="h-8 w-8 text-orange-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-3">Community Impact</h3>
          <p className="text-4xl font-bold text-orange-400 mb-2">
            100+
          </p>
          <p className="text-orange-300 text-sm font-medium">People helped</p>
        </div>
        
        <div className="group bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-8 text-center hover:border-orange-500/40 hover:shadow-lg hover:shadow-orange-500/20 transition-all duration-300">
          <div className="w-16 h-16 bg-orange-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg border border-orange-500/30 group-hover:scale-110 transition-transform duration-300">
            <TrendingUp className="h-8 w-8 text-orange-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-3">Keep Contributing</h3>
          <p className="text-4xl font-bold text-orange-400 mb-2">
            ∞
          </p>
          <p className="text-orange-300 text-sm font-medium">Your potential</p>
        </div>
      </div>
    </div>
  );
};

export default ContributeTab;

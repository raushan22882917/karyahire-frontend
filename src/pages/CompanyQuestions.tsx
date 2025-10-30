import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CompanyQuestionsList } from "@/components/CompanyQuestionsList";
import { MessageSquare } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useState } from "react";

export default function CompanyQuestions() {
  const [activeTab, setActiveTab] = useState("browse");

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8 max-w-7xl">
       

        {/* Questions List */}
        <div className="bg-card rounded-2xl shadow-xl border border-border overflow-hidden backdrop-blur-sm">
          <div className="p-8">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Browse Questions
              </h2>
              <p className="text-muted-foreground text-lg">
                Explore interview questions shared by our community
              </p>
            </div>
            
            <CompanyQuestionsList />
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}
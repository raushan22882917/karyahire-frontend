import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Search, HelpCircle, Users, Target, Shield, CreditCard, Rocket, MessageCircle, Send, CheckCircle } from 'lucide-react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

const FAQ = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);
  const [agentQuery, setAgentQuery] = useState('');
  const [agentEmail, setAgentEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const faqCategories = [
    {
      category: "🧑‍💼 For Job Seekers",
      icon: <Users className="h-5 w-5" />,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
      questions: [
        {
          id: 1,
          question: "How do I create an account?",
          answer: "Click Sign Up, enter your details, or sign in with Google/LinkedIn."
        },
        {
          id: 2,
          question: "Can I use my LinkedIn profile instead of filling details?",
          answer: "Yes! You can import your LinkedIn profile or upload your resume."
        },
        {
          id: 3,
          question: "How do I upload my resume?",
          answer: "Go to Profile → Upload Resume. Supported formats: PDF, DOCX."
        },
        {
          id: 4,
          question: "What if I don't have a resume?",
          answer: "No problem! You can fill your details manually, and we'll generate a resume for you."
        },
        {
          id: 5,
          question: "Can I update my resume later?",
          answer: "Yes, you can edit or replace your resume anytime."
        },
        {
          id: 6,
          question: "How do I search for jobs?",
          answer: "Go to Search Jobs, then filter by role, skills, company, or location."
        },
        {
          id: 7,
          question: "Can I look for remote jobs?",
          answer: "Yes! Use the filter Job Type → Remote."
        },
        {
          id: 8,
          question: "How do I save jobs I like?",
          answer: "Click the Save button, and the job will appear in your Saved Jobs tab."
        },
        {
          id: 9,
          question: "How do I apply for a job?",
          answer: "Click Apply Now on the job listing. If your profile is complete, it takes just one click."
        },
        {
          id: 10,
          question: "Can I track my applications?",
          answer: "Yes, go to My Applications to see status: Applied, Viewed, Shortlisted, or Rejected."
        },
        {
          id: 11,
          question: "Can I withdraw my application?",
          answer: "Yes, click Withdraw in the job application dashboard."
        },
        {
          id: 12,
          question: "How will I know if a recruiter views my profile?",
          answer: "You'll get a notification and email alert."
        },
        {
          id: 13,
          question: "Can I get job alerts?",
          answer: "Yes! Set your preferences in Job Alerts, and we'll send daily/weekly matches."
        }
      ]
    },
    {
      category: "🏢 For Recruiters",
      icon: <Target className="h-5 w-5" />,
      color: "text-orange-500",
      bgColor: "bg-orange-100",
      questions: [
        {
          id: 14,
          question: "How do I post a job?",
          answer: "Go to Post Job, fill role, skills, salary, and location, then click Publish."
        },
        {
          id: 15,
          question: "How many jobs can I post?",
          answer: "Free plan allows 3 jobs; upgrade to Premium for unlimited postings."
        },
        {
          id: 16,
          question: "Can I edit or delete a job posting?",
          answer: "Yes, from My Jobs → Edit/Delete."
        },
        {
          id: 17,
          question: "How do I view applicants?",
          answer: "Go to My Jobs → View Applicants for each posting."
        },
        {
          id: 18,
          question: "Can I shortlist or reject candidates?",
          answer: "Yes, click Shortlist or Reject under each profile."
        },
        {
          id: 19,
          question: "Can I contact candidates directly?",
          answer: "Yes, you can message them in Chat or schedule an interview."
        },
        {
          id: 20,
          question: "Do I need to pay to post jobs?",
          answer: "Basic job postings are free. Premium plans give advanced filters, top placement, and unlimited access."
        },
        {
          id: 21,
          question: "How do I upgrade my plan?",
          answer: "Go to Billing → Upgrade Plan, and choose monthly or yearly options."
        }
      ]
    },
    {
      category: "🔧 General Support",
      icon: <HelpCircle className="h-5 w-5" />,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      questions: [
        {
          id: 22,
          question: "I forgot my password. What should I do?",
          answer: "Click Forgot Password on login screen. You'll get a reset link via email."
        },
        {
          id: 23,
          question: "How do I change my email or phone number?",
          answer: "Go to Profile → Settings → Edit Contact Info."
        },
        {
          id: 24,
          question: "How do I contact customer support?",
          answer: "Use the Help button in chat or email us at support@karyahire.com."
        }
      ]
    }
  ];

  const filteredFAQs = faqCategories.map(category => ({
    ...category,
    questions: category.questions.filter(
      faq =>
        faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(category => category.questions.length > 0);

  const toggleFAQ = (id: number) => {
    setExpandedFAQ(expandedFAQ === id ? null : id);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden bg-gradient-to-br from-gray-900 to-black">
        {/* Animated background elements */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxkZWZzPjxwYXR0ZXJuIGlkPSJwYXR0ZXJuIiB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiIHBhdHRlcm5UcmFuc2Zvcm09InJvdGF0ZSg0NSkiPjxyZWN0IHg9IjAiIHk9IjAiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgZmlsbD0icmdiYSgyNTUsIDI1NSwgMjU1LCAwLjAzKSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3QgeD0iMCIgeT0iMCIgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNwYXR0ZXJuKSIvPjwvc3ZnPg==')]"></div>
        </div>
        
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center justify-center p-4 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full mb-6 transform transition-all duration-300 hover:scale-105">
            <HelpCircle className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-amber-300">
            Frequently Asked Questions
          </h1>
          <p className="text-xl text-orange-100 mb-12 max-w-2xl mx-auto leading-relaxed">
            Find answers to common questions about karyahire. Can't find what you're looking for? Our support team is here to help.
          </p>
          
          <div className="max-w-3xl mx-auto relative">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 to-amber-500/20 blur-2xl rounded-full"></div>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-orange-400" />
              <Input
                type="text"
                placeholder="Type to search questions..."
                className="pl-12 pr-6 py-5 text-lg bg-gray-900/80 backdrop-blur-sm border border-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Categories */}
      <section className="py-16 bg-gradient-to-b from-gray-900 to-black">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8">
            {filteredFAQs.map((category, categoryIndex) => (
              <div key={categoryIndex} className="group">
                <div className="sticky top-4 z-10">
                  <div className="inline-flex items-center gap-3 p-4 pr-6 rounded-r-full bg-gradient-to-r from-orange-500/10 to-transparent mb-6 border-l-4 border-orange-500 transform transition-all duration-300 group-hover:translate-x-2">
                    <div className="p-2 rounded-full bg-orange-500/20 text-orange-400">
                      {React.cloneElement(category.icon, { className: 'h-5 w-5' })}
                    </div>
                    <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-300 to-amber-200">
                      {category.category}
                    </h2>
                  </div>
                </div>
                
                <div className="space-y-4">
                  {category.questions.map((faq) => (
                    <div 
                      key={faq.id}
                      className="relative overflow-hidden rounded-xl bg-gray-900/50 backdrop-blur-sm border border-gray-800 hover:border-orange-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-orange-500/5"
                    >
                      <div
                        className="flex items-start justify-between p-5 cursor-pointer"
                        onClick={() => toggleFAQ(faq.id)}
                      >
                        <h3 className="text-base font-medium text-white pr-4 leading-relaxed">
                          {faq.question}
                        </h3>
                        <div className="flex-shrink-0 ml-4 p-1 rounded-full bg-gray-800 text-orange-400">
                          {expandedFAQ === faq.id ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </div>
                      </div>
                      {expandedFAQ === faq.id && (
                        <div className="px-5 pb-5 -mt-2">
                          <div className="h-px bg-gradient-to-r from-transparent via-orange-500/20 to-transparent mb-4"></div>
                          <p className="text-gray-300 leading-relaxed">{faq.answer}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            
            {filteredFAQs.length === 0 && (
              <div className="col-span-2 text-center py-16">
                <div className="inline-flex items-center justify-center p-4 mb-4 rounded-full bg-orange-500/10">
                  <Search className="h-8 w-8 text-orange-400" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">No results found</h3>
                <p className="text-gray-400 max-w-md mx-auto">Try different keywords or browse our categories above.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Contact Support Section */}
      <section className="relative py-20 overflow-hidden bg-gradient-to-b from-black to-gray-900">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxkZWZzPjxwYXR0ZXJuIGlkPSJwYXR0ZXJuIiB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiIHBhdHRlcm5UcmFuc2Zvcm09InJvdGF0ZSg0NSkiPjxyZWN0IHg9IjAiIHk9IjAiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgZmlsbD0icmdiYSgyNTUsIDI1NSwgMjU1LCAwLjAzKSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3QgeD0iMCIgeT0iMCIgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNwYXR0ZXJuKSIvPjwvc3ZnPg==')]"></div>
        </div>
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center justify-center p-4 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full mb-6 transform transition-all duration-300 hover:scale-105">
            <MessageCircle className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Still have questions?
          </h2>
          <p className="text-xl text-orange-100 mb-10 max-w-2xl mx-auto leading-relaxed">
            Our friendly support team is here to help. Get in touch and we'll respond as soon as possible.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="relative overflow-hidden group bg-gradient-to-r from-orange-500 to-amber-500 text-white font-medium py-3 px-8 rounded-full transition-all duration-300 hover:shadow-lg hover:shadow-orange-500/20 hover:scale-105">
              <span className="relative z-10">Contact Support</span>
              <span className="absolute inset-0 bg-gradient-to-r from-orange-600 to-amber-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
            </button>
            <button className="relative overflow-hidden group bg-transparent text-orange-400 border border-orange-500/30 font-medium py-3 px-8 rounded-full transition-all duration-300 hover:bg-orange-500/10 hover:border-orange-500/50 hover:scale-105">
              <span className="relative z-10">Live Chat</span>
              <span className="absolute inset-0 bg-gradient-to-r from-orange-500/5 to-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
            </button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default FAQ;
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, AlertCircle, Clock, Briefcase, Cpu, GraduationCap, ChevronRight, ArrowRight, ChevronLeft, ChevronsLeft, ChevronsRight } from 'lucide-react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';

// Mock database
const mockNewsDatabase: NewsItem[] = [
  {
    id: '1',
    title: 'Top 10 AI Tools for Job Seekers in 2024',
    description: 'Discover the latest AI-powered tools that can help you land your dream job faster and more efficiently.',
    url: '#',
    source: 'TechCareers',
    publishedAt: '2024-07-20T10:30:00Z',
    imageUrl: 'https://source.unsplash.com/random/400x200/?ai,technology',
    category: 'ai' as const,
    tags: ['AI', 'Job Search', 'Career']
  },
  {
    id: '2',
    title: 'Remote Work: The Future of Employment',
    description: 'How remote work is changing the employment landscape and what it means for job seekers.',
    url: '#',
    source: 'RemoteWork Daily',
    publishedAt: '2024-07-18T14:15:00Z',
    imageUrl: 'https://source.unsplash.com/random/400x200/?remote,work',
    category: 'job' as const,
    tags: ['Remote Work', 'Job Market']
  },
  {
    id: '3',
    title: 'Summer Internship Opportunities 2024',
    description: 'Top companies offering summer internships for students and recent graduates.',
    url: '#',
    source: 'CareerBuilder',
    publishedAt: '2024-07-15T09:45:00Z',
    imageUrl: 'https://source.unsplash.com/random/400x200/?internship',
    category: 'internship' as const,
    tags: ['Internship', 'Students']
  },
  {
    id: '4',
    title: 'The Rise of AI in Modern Workplaces',
    description: 'How AI is transforming traditional workplaces and creating new opportunities.',
    url: '#',
    source: 'AI Today',
    publishedAt: '2024-07-12T11:20:00Z',
    imageUrl: 'https://source.unsplash.com/random/400x200/?artificial,intelligence',
    category: 'ai' as const,
    tags: ['AI', 'Workplace']
  },
  {
    id: '5',
    title: 'Job Market Trends for Tech Professionals',
    description: 'Latest trends and in-demand skills for tech professionals in 2024.',
    url: '#',
    source: 'TechInsider',
    publishedAt: '2024-07-10T16:30:00Z',
    imageUrl: 'https://source.unsplash.com/random/400x200/?technology',
    category: 'job' as const,
    tags: ['Tech Jobs', 'Career Growth']
  },
  {
    id: '6',
    title: 'Paid Internships at Top Tech Companies',
    description: 'Opportunities for students to gain valuable experience at leading tech firms.',
    url: '#',
    source: 'TechCareers',
    publishedAt: '2024-07-08T13:10:00Z',
    imageUrl: 'https://source.unsplash.com/random/400x200/?internship,tech',
    category: 'internship' as const,
    tags: ['Paid Internship', 'Tech Companies']
  },
  {
    id: '7',
    title: 'AI Ethics and Responsible Development',
    description: 'Exploring the ethical considerations in AI development and deployment.',
    url: '#',
    source: 'AI Ethics Journal',
    publishedAt: '2024-07-05T10:25:00Z',
    imageUrl: 'https://source.unsplash.com/random/400x200/?ai,ethics',
    category: 'ai' as const,
    tags: ['AI Ethics', 'Responsible AI']
  },
  {
    id: '8',
    title: 'Freelance Opportunities for Developers',
    description: 'How to find and secure freelance development projects in 2024.',
    url: '#',
    source: 'Freelance Weekly',
    publishedAt: '2024-07-03T15:45:00Z',
    imageUrl: 'https://source.unsplash.com/random/400x200/?freelance,developer',
    category: 'job' as const,
    tags: ['Freelance', 'Developers']
  },
  {
    id: '9',
    title: 'Research Internships in AI and ML',
    description: 'Opportunities for students to work on cutting-edge AI and ML research.',
    url: '#',
    source: 'ResearchGate',
    publishedAt: '2024-06-30T11:30:00Z',
    imageUrl: 'https://source.unsplash.com/random/400x200/?research,ai',
    category: 'internship' as const,
    tags: ['Research', 'AI', 'Machine Learning']
  },
  {
    id: '10',
    title: 'The Future of Work: AI and Human Collaboration',
    description: 'How AI is changing the way we work and collaborate in professional settings.',
    url: '#',
    source: 'Future of Work',
    publishedAt: '2024-06-28T09:15:00Z',
    imageUrl: 'https://source.unsplash.com/random/400x200/?future,work',
    category: 'ai' as const,
    tags: ['Future of Work', 'AI Collaboration']
  }
];

// Function to fetch all news with filtering
const fetchAllNews = async (category: string = 'all', search: string = '') => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // Start with all news
  let filteredNews = [...mockNewsDatabase];
  
  // Filter by category if not 'all'
  if (category !== 'all') {
    filteredNews = filteredNews.filter(item => item.category === category);
  }
  
  // Filter by search term
  if (search) {
    const searchLower = search.toLowerCase();
    filteredNews = filteredNews.filter(
      item => item.title.toLowerCase().includes(searchLower) || 
             item.description.toLowerCase().includes(searchLower) ||
             item.tags.some(tag => tag.toLowerCase().includes(searchLower))
    );
  }
  
  return filteredNews;
};

interface NewsItem {
  id: string;
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  imageUrl?: string;
  category: 'job' | 'ai' | 'internship';
  tags: string[];
}

const NewsPage = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [filteredNews, setFilteredNews] = useState<NewsItem[]>(mockNewsDatabase);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);


  // Fetch all news with filters
  useEffect(() => {
    const loadAllNews = async () => {
      try {
        setIsLoading(true);
        const news = await fetchAllNews(
          activeTab === 'all' ? 'all' : activeTab,
          searchTerm
        );
        
        setFilteredNews(news);
        setError(null);
      } catch (err) {
        console.error('Error fetching news:', err);
        setError('Failed to load news. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    loadAllNews();
  }, [activeTab, searchTerm]);

  // Filter news based on search term and active tab
  useEffect(() => {
    let result = [...news];
    
    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(item => 
        item.title.toLowerCase().includes(term) || 
        item.description.toLowerCase().includes(term) ||
        item.tags.some(tag => tag.toLowerCase().includes(term))
      );
    }
    
    // Filter by active tab
    if (activeTab !== 'all') {
      result = result.filter(item => item.category === activeTab);
    }
    
    setFilteredNews(result);
  }, [searchTerm, activeTab, news]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'job':
        return <Briefcase className="w-4 h-4 mr-1" />;
      case 'ai':
        return <Cpu className="w-4 h-4 mr-1" />;
      case 'internship':
        return <GraduationCap className="w-4 h-4 mr-1" />;
      default:
        return null;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'job':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'ai':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'internship':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-amber-400 mb-4">
            Latest News & Updates
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Stay ahead with the latest trends, opportunities, and insights in jobs, AI, and internships
          </p>
        </motion.div>

        {/* Search and Filter */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="max-w-4xl mx-auto mb-12"
        >
          <div className="flex flex-col md:flex-row gap-4 mb-6 bg-gray-800/50 backdrop-blur-sm p-4 rounded-xl border border-orange-500/20">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-orange-400" />
              <Input
                type="text"
                placeholder="Search news, articles, and resources..."
                className="pl-10 w-full bg-gray-900/50 border-gray-700 text-gray-200 placeholder-gray-500 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button 
              variant="outline" 
              className="bg-gray-900/50 border-orange-500/30 text-orange-400 hover:bg-orange-500/10 hover:border-orange-500/50 transition-all"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>

          <Tabs 
            defaultValue="all" 
            className="w-full"
            onValueChange={(value) => setActiveTab(value)}
          >
            <TabsList className="w-full flex bg-gray-900/30 p-1 rounded-lg border border-orange-500/20">
              <TabsTrigger 
                value="all" 
                className="flex-1 py-2 px-4 rounded-md transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500/80 data-[state=active]:to-orange-600/80 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-orange-500/20"
              >
                <span className="flex items-center justify-center">
                  <span className="mr-2">🌐</span>
                  <span>All News</span>
                </span>
              </TabsTrigger>
              <TabsTrigger 
                value="job" 
                className="flex-1 py-2 px-4 rounded-md transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500/80 data-[state=active]:to-blue-600/80 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/20"
              >
                <span className="flex items-center justify-center">
                  <Briefcase className="w-4 h-4 mr-2" />
                  <span>Jobs</span>
                </span>
              </TabsTrigger>
              <TabsTrigger 
                value="ai" 
                className="flex-1 py-2 px-4 rounded-md transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500/80 data-[state=active]:to-purple-600/80 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-purple-500/20"
              >
                <span className="flex items-center justify-center">
                  <Cpu className="w-4 h-4 mr-2" />
                  <span>AI</span>
                </span>
              </TabsTrigger>
              <TabsTrigger 
                value="internship" 
                className="flex-1 py-2 px-4 rounded-md transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500/80 data-[state=active]:to-green-600/80 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-green-500/20"
              >
                <span className="flex items-center justify-center">
                  <GraduationCap className="w-4 h-4 mr-2" />
                  <span>Internships</span>
                </span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </motion.div>

        {/* News Grid */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-16"
        >
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-gray-800/50 rounded-xl overflow-hidden border border-gray-700/50 hover:border-orange-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-orange-500/10">
                  <Skeleton className="h-48 w-full bg-gradient-to-r from-gray-800 to-gray-700" />
                  <div className="p-5">
                    <div className="flex items-center space-x-2 mb-3">
                      <Skeleton className="h-4 w-20 rounded-full bg-gray-700" />
                      <Skeleton className="h-3 w-16 rounded-full bg-gray-700" />
                    </div>
                    <Skeleton className="h-6 w-3/4 mb-3 bg-gray-700 rounded" />
                    <div className="space-y-2">
                      <Skeleton className="h-3 w-full bg-gray-700 rounded" />
                      <Skeleton className="h-3 w-5/6 bg-gray-700 rounded" />
                      <Skeleton className="h-3 w-4/6 bg-gray-700 rounded" />
                    </div>
                    <div className="mt-4 flex justify-between items-center">
                      <Skeleton className="h-8 w-24 rounded-md bg-gray-700" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-16 bg-gray-900/30 rounded-xl border border-red-500/20 p-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/10 mb-4">
                <AlertCircle className="h-8 w-8 text-red-500" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Error loading news</h3>
              <p className="text-gray-400 mb-6 max-w-md mx-auto">{error}</p>
              <Button 
                onClick={() => window.location.reload()}
                className="bg-gradient-to-r from-red-500 to-orange-500 text-white hover:from-red-600 hover:to-orange-600 transition-all shadow-lg hover:shadow-red-500/20"
              >
                Try Again
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          ) : filteredNews.length === 0 ? (
            <div className="text-center py-16 bg-gray-900/30 rounded-xl border border-orange-500/20 p-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-orange-500/10 mb-4">
                <Search className="h-8 w-8 text-orange-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">No news found</h3>
              <p className="text-gray-400 mb-6">Try adjusting your search or filter criteria</p>
              <Button 
                variant="outline"
                onClick={() => {
                  setSearchTerm('');
                  setActiveTab('all');
                }}
                className="border-orange-500 text-orange-400 hover:bg-orange-500/10 hover:border-orange-500/50 transition-all"
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredNews.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="h-full"
                >
                  <Link to={`/news/${item.id}`} className="block h-full">
                    <div className="group h-full flex flex-col bg-gray-800/50 rounded-xl overflow-hidden border border-gray-700/50 hover:border-orange-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-orange-500/10">
                      {item.imageUrl && (
                        <div className="h-48 overflow-hidden relative">
                          <img 
                            src={item.imageUrl} 
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                            <span className="text-xs text-white/80">Source: {item.source}</span>
                          </div>
                          <div className="absolute top-3 right-3">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(item.category)}`}>
                              {getCategoryIcon(item.category)}
                              {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
                            </span>
                          </div>
                        </div>
                      )}
                      <div className="p-5 flex flex-col flex-grow">
                        <div className="flex items-center text-xs text-gray-400 mb-3">
                          <Clock className="w-3 h-3 mr-1.5" />
                          <span>{formatDate(item.publishedAt)}</span>
                          <span className="mx-2">•</span>
                          <span>{item.source}</span>
                        </div>
                        <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2 group-hover:text-orange-400 transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-gray-400 text-sm mb-4 line-clamp-3 flex-grow">
                          {item.description}
                        </p>
                        
                        <div className="mt-4 flex flex-wrap gap-2 mb-4">
                          {item.tags.slice(0, 3).map((tag, index) => (
                            <span 
                              key={index} 
                              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-700/50 text-gray-300 border border-gray-600/50"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="mt-auto w-full border-orange-500/50 text-orange-400 hover:bg-orange-500/10 hover:border-orange-500/70 transition-all group/button"
                          onClick={() => window.open(item.url, '_blank')}
                        >
                          <span className="group-hover/button:translate-x-1 transition-transform">Read More</span>
                          <ChevronRight className="w-4 h-4 ml-1.5 -mr-1 group-hover/button:translate-x-1 transition-transform" />
                        </Button>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
              </div>
              

            </>
          )}
          
          {/* CTA Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-gradient-to-r from-orange-500/10 to-amber-500/10 rounded-2xl p-8 md:p-12 my-16 border border-orange-500/20 relative overflow-hidden"
          >
            <div className="relative z-10">
              <h2 className="text-3xl font-bold text-white mb-4">Stay Updated with the Latest Opportunities</h2>
              <p className="text-gray-300 mb-6 max-w-2xl">Get the newest job postings, internship opportunities, and AI industry insights delivered straight to your inbox.</p>
              <div className="flex flex-col sm:flex-row gap-4 max-w-xl">
                <Input 
                  type="email" 
                  placeholder="Enter your email" 
                  className="bg-white/5 border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
                <Button className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 transition-all shadow-lg hover:shadow-orange-500/20">
                  Subscribe Now
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-orange-500/10 rounded-full blur-3xl"></div>
          </motion.div>
        </motion.div>
        
        {/* Footer */}
        <Footer />
      </main>
    </div>
  );
};

export default NewsPage;

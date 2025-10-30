import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { 
  Plus, 
  Calendar, 
  ExternalLink, 
  Share2, 
  Heart, 
  MessageCircle,
  Lightbulb,
  Linkedin,
  Edit,
  Trash2,
  Shield,
  BookOpen,
  Search,
  Filter,
  Bookmark,
  Star,
  Play,
  FileText,
  Video,
  Code,
  Users,
  Brain,
  Target
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface FanFact {
  id: string;
  title: string;
  content: string;
  type: 'fact' | 'linkedin';
  linkedin_url?: string;
  image_url?: string;
  video_url?: string;
  created_at: string;
  author_name: string;
  likes_count: number;
  is_liked?: boolean;
}

interface LearningResource {
  id: string;
  title: string;
  description: string;
  url: string;
  category: 'coding' | 'behavioral' | 'technical' | 'system-design' | 'data-structures' | 'algorithms' | 'resume' | 'mock-interview';
  type: 'article' | 'video' | 'course' | 'practice' | 'book' | 'tool';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration?: string; // e.g., "2 hours", "30 minutes"
  rating?: number;
  is_free: boolean;
  tags: string[];
  created_at: string;
  author_name: string;
  likes_count: number;
  bookmarks_count: number;
  is_liked?: boolean;
  is_bookmarked?: boolean;
}

const FanFact = () => {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();
  const [facts, setFacts] = useState<FanFact[]>([]);
  const [resources, setResources] = useState<LearningResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState('facts');
  
  // Form states
  const [newFact, setNewFact] = useState({
    title: '',
    content: '',
    type: 'fact' as 'fact' | 'linkedin',
    linkedin_url: '',
    image_url: '',
    video_url: ''
  });
  const [newResource, setNewResource] = useState({
    title: '',
    description: '',
    url: '',
    category: 'coding' as LearningResource['category'],
    type: 'article' as LearningResource['type'],
    difficulty: 'beginner' as LearningResource['difficulty'],
    duration: '',
    tags: '',
    is_free: true
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isResourceDialogOpen, setIsResourceDialogOpen] = useState(false);
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');

  useEffect(() => {
    checkAdminStatus();
    fetchFacts();
    fetchResources();
  }, [user]);

  const checkAdminStatus = async () => {
    if (!user) return;
    
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();
      
      setIsAdmin(profile?.role === 'admin');
    } catch (error) {
      console.error('Error checking admin status:', error);
    }
  };

  const fetchFacts = async () => {
    try {
      const { data, error } = await supabase
        .from('fan_facts')
        .select(`
          *,
          profiles!author_id(full_name)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedFacts = data?.map(fact => ({
        ...fact,
        author_name: fact.profiles?.full_name || 'Anonymous',
        likes_count: fact.likes_count || 0,
        is_liked: false // You can implement user-specific likes later
      })) || [];

      setFacts(formattedFacts);
    } catch (error) {
      console.error('Error fetching facts:', error);
      toast({
        title: "Error",
        description: "Failed to load fan facts",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchResources = async () => {
    try {
      const { data, error } = await supabase
        .from('learning_resources')
        .select(`
          *,
          profiles!author_id(full_name)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedResources = data?.map(resource => ({
        ...resource,
        author_name: resource.profiles?.full_name || 'Anonymous',
        likes_count: resource.likes_count || 0,
        bookmarks_count: resource.bookmarks_count || 0,
        is_liked: false,
        is_bookmarked: false,
        tags: resource.tags || []
      })) || [];

      setResources(formattedResources);
    } catch (error) {
      console.error('Error fetching resources:', error);
      toast({
        title: "Error",
        description: "Failed to load learning resources",
        variant: "destructive",
      });
    }
  };

  const handleSubmitFact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('fan_facts')
        .insert({
          title: newFact.title,
          content: newFact.content,
          type: newFact.type,
          linkedin_url: newFact.type === 'linkedin' ? newFact.linkedin_url : null,
          image_url: newFact.image_url || null,
          video_url: newFact.video_url || null,
          author_id: user.id
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Fan fact posted successfully!",
      });

      setNewFact({ title: '', content: '', type: 'fact', linkedin_url: '', image_url: '', video_url: '' });
      setIsDialogOpen(false);
      fetchFacts();
    } catch (error) {
      console.error('Error posting fact:', error);
      toast({
        title: "Error",
        description: "Failed to post fan fact",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    try {
      const tagsArray = newResource.tags.split(',').map(tag => tag.trim()).filter(tag => tag);
      
      const { error } = await supabase
        .from('learning_resources')
        .insert({
          title: newResource.title,
          description: newResource.description,
          url: newResource.url,
          category: newResource.category,
          type: newResource.type,
          difficulty: newResource.difficulty,
          duration: newResource.duration || null,
          tags: tagsArray,
          is_free: newResource.is_free,
          author_id: user.id
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Learning resource posted successfully!",
      });

      setNewResource({
        title: '',
        description: '',
        url: '',
        category: 'coding',
        type: 'article',
        difficulty: 'beginner',
        duration: '',
        tags: '',
        is_free: true
      });
      setIsResourceDialogOpen(false);
      fetchResources();
    } catch (error) {
      console.error('Error posting resource:', error);
      toast({
        title: "Error",
        description: "Failed to post learning resource",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLike = async (factId: string) => {
    if (!user) return;

    try {
      // Check if user already liked this fact
      const { data: existingLike } = await supabase
        .from('fan_fact_likes')
        .select('id')
        .eq('fact_id', factId)
        .eq('user_id', user.id)
        .single();

      if (existingLike) {
        // Unlike
        await supabase
          .from('fan_fact_likes')
          .delete()
          .eq('fact_id', factId)
          .eq('user_id', user.id);
      } else {
        // Like
        await supabase
          .from('fan_fact_likes')
          .insert({
            fact_id: factId,
            user_id: user.id
          });
      }

      fetchFacts(); // Refresh to get updated like count
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleResourceLike = async (resourceId: string) => {
    if (!user) return;

    try {
      const { data: existingLike } = await supabase
        .from('resource_likes')
        .select('id')
        .eq('resource_id', resourceId)
        .eq('user_id', user.id)
        .single();

      if (existingLike) {
        await supabase
          .from('resource_likes')
          .delete()
          .eq('resource_id', resourceId)
          .eq('user_id', user.id);
      } else {
        await supabase
          .from('resource_likes')
          .insert({
            resource_id: resourceId,
            user_id: user.id
          });
      }

      fetchResources();
    } catch (error) {
      console.error('Error toggling resource like:', error);
    }
  };

  const handleResourceBookmark = async (resourceId: string) => {
    if (!user) return;

    try {
      const { data: existingBookmark } = await supabase
        .from('resource_bookmarks')
        .select('id')
        .eq('resource_id', resourceId)
        .eq('user_id', user.id)
        .single();

      if (existingBookmark) {
        await supabase
          .from('resource_bookmarks')
          .delete()
          .eq('resource_id', resourceId)
          .eq('user_id', user.id);
      } else {
        await supabase
          .from('resource_bookmarks')
          .insert({
            resource_id: resourceId,
            user_id: user.id
          });
      }

      fetchResources();
    } catch (error) {
      console.error('Error toggling resource bookmark:', error);
    }
  };

  const handleDeleteFact = async (factId: string) => {
    if (!isAdmin) return;

    try {
      const { error } = await supabase
        .from('fan_facts')
        .delete()
        .eq('id', factId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Fan fact deleted successfully",
      });

      fetchFacts();
    } catch (error) {
      console.error('Error deleting fact:', error);
      toast({
        title: "Error",
        description: "Failed to delete fan fact",
        variant: "destructive",
      });
    }
  };

  const handleDeleteResource = async (resourceId: string) => {
    if (!isAdmin) return;

    try {
      const { error } = await supabase
        .from('learning_resources')
        .delete()
        .eq('id', resourceId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Learning resource deleted successfully",
      });

      fetchResources();
    } catch (error) {
      console.error('Error deleting resource:', error);
      toast({
        title: "Error",
        description: "Failed to delete learning resource",
        variant: "destructive",
      });
    }
  };

  // Filter resources based on search and filters
  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         resource.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         resource.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || resource.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'all' || resource.difficulty === selectedDifficulty;
    const matchesType = selectedType === 'all' || resource.type === selectedType;
    
    return matchesSearch && matchesCategory && matchesDifficulty && matchesType;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'coding': return <Code className="h-4 w-4" />;
      case 'behavioral': return <Users className="h-4 w-4" />;
      case 'technical': return <Brain className="h-4 w-4" />;
      case 'system-design': return <Target className="h-4 w-4" />;
      case 'data-structures': return <FileText className="h-4 w-4" />;
      case 'algorithms': return <Code className="h-4 w-4" />;
      case 'resume': return <FileText className="h-4 w-4" />;
      case 'mock-interview': return <Users className="h-4 w-4" />;
      default: return <BookOpen className="h-4 w-4" />;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return <Video className="h-4 w-4" />;
      case 'article': return <FileText className="h-4 w-4" />;
      case 'course': return <BookOpen className="h-4 w-4" />;
      case 'practice': return <Play className="h-4 w-4" />;
      case 'book': return <BookOpen className="h-4 w-4" />;
      case 'tool': return <Code className="h-4 w-4" />;
      default: return <BookOpen className="h-4 w-4" />;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'text-green-400 bg-green-400/10';
      case 'intermediate': return 'text-yellow-400 bg-yellow-400/10';
      case 'advanced': return 'text-red-400 bg-red-400/10';
      default: return 'text-gray-400 bg-gray-400/10';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
        <Navigation />
        <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
          <div className="text-white text-xl">Loading fan facts...</div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4 flex items-center justify-center gap-3">
            <Lightbulb className="h-12 w-12 text-orange-400" />
            Fan Facts & Learning Resources
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Discover amazing facts, insights, LinkedIn posts, and free learning resources for interview preparation
          </p>
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className="grid w-full grid-cols-2 bg-gray-800 border-gray-700">
            <TabsTrigger 
              value="facts" 
              className="data-[state=active]:bg-orange-500 data-[state=active]:text-white"
            >
              <Lightbulb className="h-4 w-4 mr-2" />
              Fan Facts
            </TabsTrigger>
            <TabsTrigger 
              value="resources" 
              className="data-[state=active]:bg-orange-500 data-[state=active]:text-white"
            >
              <BookOpen className="h-4 w-4 mr-2" />
              Learning Resources
            </TabsTrigger>
          </TabsList>

          {/* Fan Facts Tab */}
          <TabsContent value="facts" className="mt-8">
            {/* Admin Controls */}
            {isAdmin && (
              <div className="mb-8 flex justify-center">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 rounded-full px-8 py-3 font-medium">
                  <Plus className="h-5 w-5 mr-2" />
                  Post New Fact
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold text-orange-400">
                    Share a Fan Fact
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmitFact} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Title
                    </label>
                    <Input
                      value={newFact.title}
                      onChange={(e) => setNewFact({ ...newFact, title: e.target.value })}
                      placeholder="Enter an interesting title..."
                      className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Type
                    </label>
                    <Tabs value={newFact.type} onValueChange={(value) => setNewFact({ ...newFact, type: value as 'fact' | 'linkedin' })}>
                      <TabsList className="bg-gray-700">
                        <TabsTrigger value="fact" className="data-[state=active]:bg-orange-500">Fact</TabsTrigger>
                        <TabsTrigger value="linkedin" className="data-[state=active]:bg-orange-500">LinkedIn Post</TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Content
                    </label>
                    <Textarea
                      value={newFact.content}
                      onChange={(e) => setNewFact({ ...newFact, content: e.target.value })}
                      placeholder="Share your interesting fact or LinkedIn post content..."
                      className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 min-h-[120px]"
                      required
                    />
                  </div>

                  {newFact.type === 'linkedin' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        LinkedIn URL
                      </label>
                      <Input
                        value={newFact.linkedin_url}
                        onChange={(e) => setNewFact({ ...newFact, linkedin_url: e.target.value })}
                        placeholder="https://linkedin.com/posts/..."
                        className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                        type="url"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Image URL (Optional)
                    </label>
                    <Input
                      value={newFact.image_url}
                      onChange={(e) => setNewFact({ ...newFact, image_url: e.target.value })}
                      placeholder="https://example.com/image.jpg"
                      className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                      type="url"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Video URL (Optional)
                    </label>
                    <Input
                      value={newFact.video_url}
                      onChange={(e) => setNewFact({ ...newFact, video_url: e.target.value })}
                      placeholder="https://youtube.com/watch?v=..."
                      className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                      type="url"
                    />
                  </div>

                  <div className="flex justify-end space-x-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsDialogOpen(false)}
                      className="border-gray-600 text-gray-300 hover:bg-gray-700"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white"
                    >
                      {isSubmitting ? 'Posting...' : 'Post Fact'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        )}

        {/* Facts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {facts.map((fact) => (
            <Card key={fact.id} className="bg-gray-800 border-gray-700 hover:border-orange-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-orange-500/10">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    {fact.type === 'linkedin' ? (
                      <Linkedin className="h-5 w-5 text-blue-400" />
                    ) : (
                      <Lightbulb className="h-5 w-5 text-orange-400" />
                    )}
                    <Badge variant="outline" className="border-orange-500/50 text-orange-400">
                      {fact.type === 'linkedin' ? 'LinkedIn' : 'Fact'}
                    </Badge>
                  </div>
                  {isAdmin && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteFact(fact.id)}
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-1 h-8 w-8"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <CardTitle className="text-white text-lg leading-tight">
                  {fact.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-300 leading-relaxed">
                  {fact.content}
                </p>

                {/* Image Display */}
                {fact.image_url && (
                  <div className="mt-4">
                    <img
                      src={fact.image_url}
                      alt={fact.title}
                      className="w-full h-48 object-cover rounded-lg border border-gray-600"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                )}

                {/* Video Display */}
                {fact.video_url && (
                  <div className="mt-4">
                    <iframe
                      src={fact.video_url.replace('watch?v=', 'embed/')}
                      title={fact.title}
                      className="w-full h-48 rounded-lg border border-gray-600"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}
                
                {fact.type === 'linkedin' && fact.linkedin_url && (
                  <a
                    href={fact.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors mt-4"
                  >
                    <ExternalLink className="h-4 w-4" />
                    View on LinkedIn
                  </a>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-gray-700">
                  <div className="flex items-center gap-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleLike(fact.id)}
                      className={`flex items-center gap-2 ${
                        fact.is_liked 
                          ? 'text-red-400 hover:text-red-300' 
                          : 'text-gray-400 hover:text-red-400'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${fact.is_liked ? 'fill-current' : ''}`} />
                      {fact.likes_count}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-gray-400 hover:text-blue-400"
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDistanceToNow(new Date(fact.created_at), { addSuffix: true })}
                    </div>
                    <div className="text-xs mt-1">by {fact.author_name}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

            {facts.length === 0 && (
              <div className="text-center py-12">
                <Lightbulb className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl text-gray-400 mb-2">No fan facts yet</h3>
                <p className="text-gray-500">Be the first to share an interesting fact!</p>
              </div>
            )}
          </TabsContent>

          {/* Learning Resources Tab */}
          <TabsContent value="resources" className="mt-8">
            {/* Search and Filters */}
            <div className="mb-8 space-y-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search resources..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-md"
                  >
                    <option value="all">All Categories</option>
                    <option value="coding">Coding</option>
                    <option value="behavioral">Behavioral</option>
                    <option value="technical">Technical</option>
                    <option value="system-design">System Design</option>
                    <option value="data-structures">Data Structures</option>
                    <option value="algorithms">Algorithms</option>
                    <option value="resume">Resume</option>
                    <option value="mock-interview">Mock Interview</option>
                  </select>
                  <select
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value)}
                    className="px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-md"
                  >
                    <option value="all">All Levels</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-md"
                  >
                    <option value="all">All Types</option>
                    <option value="article">Article</option>
                    <option value="video">Video</option>
                    <option value="course">Course</option>
                    <option value="practice">Practice</option>
                    <option value="book">Book</option>
                    <option value="tool">Tool</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Admin Controls */}
            {isAdmin && (
              <div className="mb-8 flex justify-center">
                <Dialog open={isResourceDialogOpen} onOpenChange={setIsResourceDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 rounded-full px-8 py-3 font-medium">
                      <Plus className="h-5 w-5 mr-2" />
                      Add Learning Resource
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-bold text-blue-400">
                        Add Learning Resource
                      </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmitResource} className="space-y-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Title
                        </label>
                        <Input
                          value={newResource.title}
                          onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
                          placeholder="Enter resource title..."
                          className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Description
                        </label>
                        <Textarea
                          value={newResource.description}
                          onChange={(e) => setNewResource({ ...newResource, description: e.target.value })}
                          placeholder="Describe the resource..."
                          className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 min-h-[100px]"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          URL
                        </label>
                        <Input
                          value={newResource.url}
                          onChange={(e) => setNewResource({ ...newResource, url: e.target.value })}
                          placeholder="https://example.com/resource"
                          className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                          type="url"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Category
                          </label>
                          <select
                            value={newResource.category}
                            onChange={(e) => setNewResource({ ...newResource, category: e.target.value as LearningResource['category'] })}
                            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-md"
                          >
                            <option value="coding">Coding</option>
                            <option value="behavioral">Behavioral</option>
                            <option value="technical">Technical</option>
                            <option value="system-design">System Design</option>
                            <option value="data-structures">Data Structures</option>
                            <option value="algorithms">Algorithms</option>
                            <option value="resume">Resume</option>
                            <option value="mock-interview">Mock Interview</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Type
                          </label>
                          <select
                            value={newResource.type}
                            onChange={(e) => setNewResource({ ...newResource, type: e.target.value as LearningResource['type'] })}
                            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-md"
                          >
                            <option value="article">Article</option>
                            <option value="video">Video</option>
                            <option value="course">Course</option>
                            <option value="practice">Practice</option>
                            <option value="book">Book</option>
                            <option value="tool">Tool</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Difficulty
                          </label>
                          <select
                            value={newResource.difficulty}
                            onChange={(e) => setNewResource({ ...newResource, difficulty: e.target.value as LearningResource['difficulty'] })}
                            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-md"
                          >
                            <option value="beginner">Beginner</option>
                            <option value="intermediate">Intermediate</option>
                            <option value="advanced">Advanced</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Duration (Optional)
                          </label>
                          <Input
                            value={newResource.duration}
                            onChange={(e) => setNewResource({ ...newResource, duration: e.target.value })}
                            placeholder="e.g., 2 hours, 30 minutes"
                            className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Tags (comma-separated)
                        </label>
                        <Input
                          value={newResource.tags}
                          onChange={(e) => setNewResource({ ...newResource, tags: e.target.value })}
                          placeholder="react, javascript, interview"
                          className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                        />
                      </div>

                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="is_free"
                          checked={newResource.is_free}
                          onChange={(e) => setNewResource({ ...newResource, is_free: e.target.checked })}
                          className="rounded border-gray-600 bg-gray-700 text-blue-500"
                        />
                        <label htmlFor="is_free" className="text-sm text-gray-300">
                          Free Resource
                        </label>
                      </div>

                      <div className="flex justify-end space-x-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsResourceDialogOpen(false)}
                          className="border-gray-600 text-gray-300 hover:bg-gray-700"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={isSubmitting}
                          className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                        >
                          {isSubmitting ? 'Adding...' : 'Add Resource'}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            )}

            {/* Resources Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredResources.map((resource) => (
                <Card key={resource.id} className="bg-gray-800 border-gray-700 hover:border-blue-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        {getCategoryIcon(resource.category)}
                        <Badge variant="outline" className="border-blue-500/50 text-blue-400">
                          {resource.category.replace('-', ' ')}
                        </Badge>
                        {resource.is_free && (
                          <Badge variant="outline" className="border-green-500/50 text-green-400">
                            Free
                          </Badge>
                        )}
                      </div>
                      {isAdmin && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteResource(resource.id)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-1 h-8 w-8"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <CardTitle className="text-white text-lg leading-tight">
                      {resource.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-gray-300 leading-relaxed text-sm">
                      {resource.description}
                    </p>

                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex items-center gap-1">
                        {getTypeIcon(resource.type)}
                        <span className="text-xs text-gray-400">{resource.type}</span>
                      </div>
                      <Badge className={`text-xs ${getDifficultyColor(resource.difficulty)}`}>
                        {resource.difficulty}
                      </Badge>
                      {resource.duration && (
                        <span className="text-xs text-gray-400">{resource.duration}</span>
                      )}
                    </div>

                    {resource.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {resource.tags.slice(0, 3).map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs bg-gray-700 text-gray-300">
                            {tag}
                          </Badge>
                        ))}
                        {resource.tags.length > 3 && (
                          <Badge variant="secondary" className="text-xs bg-gray-700 text-gray-300">
                            +{resource.tags.length - 3} more
                          </Badge>
                        )}
                      </div>
                    )}

                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors mt-4"
                    >
                      <ExternalLink className="h-4 w-4" />
                      View Resource
                    </a>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-700">
                      <div className="flex items-center gap-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleResourceLike(resource.id)}
                          className={`flex items-center gap-2 ${
                            resource.is_liked 
                              ? 'text-red-400 hover:text-red-300' 
                              : 'text-gray-400 hover:text-red-400'
                          }`}
                        >
                          <Heart className={`h-4 w-4 ${resource.is_liked ? 'fill-current' : ''}`} />
                          {resource.likes_count}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleResourceBookmark(resource.id)}
                          className={`flex items-center gap-2 ${
                            resource.is_bookmarked 
                              ? 'text-blue-400 hover:text-blue-300' 
                              : 'text-gray-400 hover:text-blue-400'
                          }`}
                        >
                          <Bookmark className={`h-4 w-4 ${resource.is_bookmarked ? 'fill-current' : ''}`} />
                          {resource.bookmarks_count}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-gray-400 hover:text-green-400"
                        >
                          <Share2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDistanceToNow(new Date(resource.created_at), { addSuffix: true })}
                        </div>
                        <div className="text-xs mt-1">by {resource.author_name}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredResources.length === 0 && (
              <div className="text-center py-12">
                <BookOpen className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl text-gray-400 mb-2">No learning resources found</h3>
                <p className="text-gray-500">
                  {searchQuery || selectedCategory !== 'all' || selectedDifficulty !== 'all' || selectedType !== 'all'
                    ? 'Try adjusting your search criteria'
                    : 'Be the first to share a learning resource!'}
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
      <Footer />
    </div>
  );
};

export default FanFact;

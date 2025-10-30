import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Bell, 
  Check, 
  Clock, 
  MapPin, 
  Building2, 
  User, 
  MessageSquare,
  Heart,
  Download,
  Trash2,
  CheckCheck
} from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { format } from "date-fns";

interface Notification {
  id: string;
  type: 'job_match' | 'application_update' | 'question_like' | 'new_question' | 'system';
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  data?: {
    job_title?: string;
    company_name?: string;
    location?: string;
    question_id?: string;
  };
}

// Mock notifications data
const mockNotifications: Notification[] = [
  {
    id: '1',
    type: 'job_match',
    title: 'New Job Match Found!',
    message: 'A new Software Engineer position at Google matches your profile',
    read: false,
    created_at: new Date().toISOString(),
    data: {
      job_title: 'Software Engineer',
      company_name: 'Google',
      location: 'Mountain View, CA'
    }
  },
  {
    id: '2',
    type: 'application_update',
    title: 'Application Status Update',
    message: 'Your application for Frontend Developer at Meta has been reviewed',
    read: false,
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    data: {
      job_title: 'Frontend Developer',
      company_name: 'Meta'
    }
  },
  {
    id: '3',
    type: 'question_like',
    title: 'Question Liked',
    message: 'Someone liked your interview question for Amazon',
    read: true,
    created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    data: {
      company_name: 'Amazon',
      question_id: 'q123'
    }
  },
  {
    id: '4',
    type: 'new_question',
    title: 'New Question Added',
    message: 'A new coding question for Microsoft has been shared',
    read: true,
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    data: {
      company_name: 'Microsoft'
    }
  },
  {
    id: '5',
    type: 'system',
    title: 'Welcome to karyahire!',
    message: 'Complete your profile to get better job recommendations',
    read: true,
    created_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()
  }
];

export default function Notifications() {
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'job_match':
        return <Building2 className="h-5 w-5 text-blue-600" />;
      case 'application_update':
        return <Clock className="h-5 w-5 text-orange-600" />;
      case 'question_like':
        return <Heart className="h-5 w-5 text-red-600" />;
      case 'new_question':
        return <MessageSquare className="h-5 w-5 text-green-600" />;
      default:
        return <Bell className="h-5 w-5 text-gray-600" />;
    }
  };

  const getNotificationBadge = (type: string) => {
    switch (type) {
      case 'job_match':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'application_update':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'question_like':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'new_question':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const unreadCount = mockNotifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl">
                <Bell className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">
                  Notifications
                </h1>
                <p className="text-muted-foreground">
                  Stay updated with your job applications and platform activity
                </p>
              </div>
            </div>
            
            {unreadCount > 0 && (
              <div className="flex items-center gap-3">
                <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                  {unreadCount} unread
                </Badge>
                <Button variant="outline" size="sm" className="gap-2">
                  <CheckCheck className="h-4 w-4" />
                  Mark all read
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-4">
          {mockNotifications.map((notification) => (
            <Card 
              key={notification.id}
              className={`transition-all duration-300 hover:shadow-lg border-l-4 ${
                !notification.read 
                  ? 'border-l-orange-500 bg-orange-50/50 dark:bg-orange-950/20' 
                  : 'border-l-gray-200 dark:border-l-gray-700'
              }`}
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className={`p-2 rounded-lg flex-shrink-0 ${
                    !notification.read 
                      ? 'bg-orange-100 dark:bg-orange-900/30' 
                      : 'bg-gray-100 dark:bg-gray-800'
                  }`}>
                    {getNotificationIcon(notification.type)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="flex-1">
                        <h3 className={`font-semibold ${
                          !notification.read 
                            ? 'text-foreground' 
                            : 'text-muted-foreground'
                        }`}>
                          {notification.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {notification.message}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${getNotificationBadge(notification.type)}`}
                        >
                          {notification.type.replace('_', ' ')}
                        </Badge>
                        {!notification.read && (
                          <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                        )}
                      </div>
                    </div>

                    {/* Additional Data */}
                    {notification.data && (
                      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground mb-3">
                        {notification.data.company_name && (
                          <div className="flex items-center gap-1">
                            <Building2 className="h-3 w-3" />
                            {notification.data.company_name}
                          </div>
                        )}
                        {notification.data.job_title && (
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {notification.data.job_title}
                          </div>
                        )}
                        {notification.data.location && (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {notification.data.location}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(notification.created_at), "MMM dd, yyyy 'at' HH:mm")}
                      </span>
                      
                      <div className="flex items-center gap-2">
                        {!notification.read && (
                          <Button variant="ghost" size="sm" className="gap-1 text-xs h-7">
                            <Check className="h-3 w-3" />
                            Mark read
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" className="gap-1 text-xs h-7 text-red-600 hover:text-red-700">
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {mockNotifications.length === 0 && (
          <Card className="text-center py-16">
            <div className="space-y-4">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto">
                <Bell className="h-8 w-8 text-gray-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  No notifications yet
                </h3>
                <p className="text-muted-foreground">
                  We'll notify you when there are updates about your applications and activities.
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
      
      <Footer />
    </div>
  );
}
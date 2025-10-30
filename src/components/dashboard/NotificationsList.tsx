import { Bell, Check, Clock, AlertTriangle, CheckCircle, X, XCircle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

type NotificationType = 'info' | 'success' | 'warning' | 'error' | 'reminder';

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  time: string;
  read: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function NotificationsList() {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'success',
      title: 'Application Submitted',
      message: 'Your application for Senior Frontend Developer at TechCorp has been submitted successfully.',
      time: '2 minutes ago',
      read: false,
      action: {
        label: 'View Application',
        onClick: () => console.log('View application')
      }
    },
    {
      id: '2',
      type: 'reminder',
      title: 'Interview Reminder',
      message: 'You have an interview with DesignHub in 1 hour. Join the meeting using the link in your email.',
      time: '1 hour ago',
      read: false,
      action: {
        label: 'Join Meeting',
        onClick: () => console.log('Join meeting')
      }
    },
    {
      id: '3',
      type: 'warning',
      title: 'Profile Incomplete',
      message: 'Your profile is only 65% complete. Complete your profile to increase your chances of getting hired.',
      time: '5 hours ago',
      read: true,
      action: {
        label: 'Complete Profile',
        onClick: () => console.log('Complete profile')
      }
    },
    {
      id: '4',
      type: 'info',
      title: 'New Jobs Available',
      message: '5 new jobs matching your profile have been posted. Apply now to get ahead of the competition!',
      time: '1 day ago',
      read: true
    },
    {
      id: '5',
      type: 'error',
      title: 'Payment Failed',
      message: 'We were unable to process your subscription payment. Please update your payment method.',
      time: '2 days ago',
      read: true,
      action: {
        label: 'Update Payment',
        onClick: () => console.log('Update payment')
      }
    }
  ]);

  const markAsRead = (id: string) => {
    setNotifications(notifications.map(notification => 
      notification.id === id ? { ...notification, read: true } : notification
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(notification => ({
      ...notification,
      read: true
    })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(notifications.filter(notification => notification.id !== id));
  };

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'reminder':
        return <Clock className="h-5 w-5 text-blue-500" />;
      default:
        return <Info className="h-5 w-5 text-gray-400" />;
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Bell className="h-6 w-6 text-orange-400" />
          <h2 className="text-2xl font-bold text-white">Notifications</h2>
          {unreadCount > 0 && (
            <Badge className="ml-2 bg-orange-500 hover:bg-orange-600">
              {unreadCount} unread
            </Badge>
          )}
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          className="text-gray-300 hover:text-white border-gray-600 hover:border-orange-500"
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
        >
          Mark all as read
        </Button>
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-12">
          <Bell className="h-12 w-12 mx-auto text-gray-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-200">No notifications yet</h3>
          <p className="text-gray-400 mt-1">We'll let you know when something new comes up</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <div 
              key={notification.id}
              className={`p-4 rounded-lg border ${notification.read 
                ? 'bg-gray-800/50 border-gray-700/50' 
                : 'bg-gray-800 border-orange-500/30 shadow-lg shadow-orange-500/10'}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className={`text-sm font-medium ${notification.read ? 'text-gray-300' : 'text-white'}`}>
                        {notification.title}
                      </h4>
                      {!notification.read && (
                        <span className="h-2 w-2 rounded-full bg-orange-500"></span>
                      )}
                    </div>
                    <p className="text-sm text-gray-400 mt-1">{notification.message}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs text-gray-500">{notification.time}</span>
                      {notification.action && (
                        <Button 
                          variant="link" 
                          className="h-auto p-0 text-xs text-orange-400 hover:text-orange-300"
                          onClick={(e) => {
                            e.stopPropagation();
                            notification.action?.onClick();
                          }}
                        >
                          {notification.action.label}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {!notification.read && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6 text-gray-400 hover:text-white hover:bg-gray-700/50"
                      onClick={() => markAsRead(notification.id)}
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span className="sr-only">Mark as read</span>
                    </Button>
                  )}
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-6 w-6 text-gray-400 hover:text-red-400 hover:bg-red-500/10"
                    onClick={() => deleteNotification(notification.id)}
                  >
                    <X className="h-3.5 w-3.5" />
                    <span className="sr-only">Delete</span>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

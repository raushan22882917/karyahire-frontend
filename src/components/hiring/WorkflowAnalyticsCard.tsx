import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface WorkflowAnalyticsCardProps {
  stage: {
    id: string;
    title: string;
    icon: React.ReactNode;
    color: string;
    candidates: number;
    status: 'active' | 'completed' | 'waiting';
  };
  previousCount?: number;
}

export const WorkflowAnalyticsCard: React.FC<WorkflowAnalyticsCardProps> = ({ 
  stage, 
  previousCount = 0 
}) => {
  const getTrend = () => {
    if (previousCount === 0) return 'neutral';
    if (stage.candidates > previousCount) return 'up';
    if (stage.candidates < previousCount) return 'down';
    return 'neutral';
  };

  const trend = getTrend();
  const trendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const TrendIcon = trendIcon;

  return (
    <Card 
      className="border-l-4 hover:shadow-lg transition-all duration-300 hover:scale-105 bg-gradient-to-br from-background to-muted/20 group relative overflow-hidden" 
      style={{ borderLeftColor: stage.color }}
    >
      {/* Animated background gradient */}
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300"
        style={{ 
          background: `linear-gradient(135deg, ${stage.color}20, transparent, ${stage.color}10)`
        }}
      ></div>
      
      {/* Shimmer effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
      
      <CardContent className="p-5 relative z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-baseline gap-2">
            <div 
              className="text-3xl font-black tracking-tight transition-all duration-300 group-hover:scale-110" 
              style={{ color: stage.color }}
            >
              {stage.candidates}
            </div>
            {previousCount > 0 && (
              <div className="flex items-center gap-1">
                <TrendIcon 
                  className={`h-3 w-3 ${
                    trend === 'up' ? 'text-green-500' : 
                    trend === 'down' ? 'text-red-500' : 
                    'text-muted-foreground'
                  }`} 
                />
                <span className={`text-xs font-medium ${
                  trend === 'up' ? 'text-green-500' : 
                  trend === 'down' ? 'text-red-500' : 
                  'text-muted-foreground'
                }`}>
                  {Math.abs(stage.candidates - previousCount)}
                </span>
              </div>
            )}
          </div>
          <div 
            className="p-2 rounded-xl shadow-md transition-all duration-300 group-hover:scale-110 group-hover:rotate-6"
            style={{ 
              backgroundColor: stage.color + '20',
              boxShadow: `0 4px 8px ${stage.color}20`
            }}
          >
            <div style={{ color: stage.color }} className="transition-transform duration-300 group-hover:scale-110">
              {stage.icon}
            </div>
          </div>
        </div>
        
        <div className="space-y-2">
          <p className="text-sm text-foreground font-semibold group-hover:text-primary transition-colors">
            {stage.title}
          </p>
          
          {/* Progress indicator */}
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full transition-all duration-500 rounded-full"
                style={{ 
                  backgroundColor: stage.color,
                  width: stage.status === 'active' ? '75%' : 
                         stage.status === 'completed' ? '100%' : '25%'
                }}
              ></div>
            </div>
            <div className={`text-xs font-medium px-2 py-1 rounded-full transition-all duration-300 ${
              stage.status === 'active' 
                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                : stage.status === 'completed'
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                : 'bg-muted text-muted-foreground'
            }`}>
              {stage.status === 'active' && 'Active'}
              {stage.status === 'completed' && 'Done'}
              {stage.status === 'waiting' && 'Wait'}
            </div>
          </div>
        </div>
        
        {/* Pulse effect for active stages */}
        {stage.status === 'active' && (
          <div 
            className="absolute top-2 right-2 w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: stage.color }}
          ></div>
        )}
      </CardContent>
    </Card>
  );
};
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface WorkflowCardProps {
  stage: {
    id: string;
    title: string;
    description: string;
    icon: React.ReactNode;
    color: string;
    borderColor: string;
    textColor: string;
    candidates: number;
    status: 'active' | 'completed' | 'waiting';
    type: 'trigger' | 'process' | 'output';
  };
  isSelected: boolean;
  onClick: () => void;
  showConnection?: boolean;
}

export const WorkflowCard: React.FC<WorkflowCardProps> = ({ 
  stage, 
  isSelected, 
  onClick, 
  showConnection = false 
}) => {
  return (
    <div className="relative">
      {/* Connection Line */}
      {showConnection && (
        <div className="absolute top-1/2 -right-8 w-16 h-1 bg-gradient-to-r from-primary/40 via-accent/30 to-muted-foreground/20 z-0 rounded-full">
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-gradient-to-br from-primary to-accent rounded-full shadow-sm"></div>
          {/* Animated pulse for active stages */}
          {stage.status === 'active' && (
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-primary rounded-full animate-ping"></div>
          )}
          {/* Flow animation */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/20 to-transparent rounded-full animate-pulse"></div>
        </div>
      )}
      
      {/* Workflow Node */}
      <Card 
        className={`w-44 cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-110 hover:-translate-y-1 group ${
          isSelected 
            ? `ring-2 ${stage.borderColor} shadow-2xl scale-110 -translate-y-1` 
            : 'hover:shadow-xl'
        } ${
          stage.status === 'active' 
            ? 'bg-gradient-to-br from-background via-primary/5 to-accent/5 border-primary/30' 
            : stage.status === 'completed'
            ? 'bg-gradient-to-br from-green-50 via-green-100/50 to-emerald-50 dark:from-green-950/20 dark:via-green-900/30 dark:to-emerald-950/20 border-green-300'
            : 'bg-gradient-to-br from-background to-muted/10 hover:from-muted/5 hover:to-muted/20'
        } backdrop-blur-sm border-2 relative overflow-hidden`}
        onClick={onClick}
      >
        {/* Glow effect on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        {/* Shimmer effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
        
        <CardHeader className="pb-3 relative z-10">
          <div className="flex items-center justify-between">
            <div 
              className="p-3 rounded-2xl shadow-lg border-2 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3"
              style={{ 
                backgroundColor: stage.color + '15',
                borderColor: stage.color + '40',
                boxShadow: `0 4px 12px ${stage.color}20`
              }}
            >
              <div 
                className={`${stage.textColor} transition-all duration-300 group-hover:rotate-12`}
                style={{ color: stage.color }}
              >
                {stage.icon}
              </div>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Badge 
                variant={stage.status === 'active' ? 'default' : 'secondary'} 
                className="font-bold text-xs px-2 py-1 rounded-full shadow-sm transition-all duration-300 group-hover:scale-110"
                style={{ 
                  backgroundColor: stage.status === 'active' ? stage.color + '20' : undefined,
                  color: stage.status === 'active' ? stage.color : undefined
                }}
              >
                {stage.candidates}
              </Badge>
              <div className={`w-3 h-3 rounded-full border-2 border-background shadow-sm transition-all duration-300 group-hover:scale-125 ${
                stage.status === 'active' 
                  ? 'bg-green-500 animate-pulse shadow-green-500/50' 
                  : stage.status === 'completed'
                  ? 'bg-green-600 shadow-green-600/30'
                  : 'bg-muted-foreground/30'
              }`}></div>
            </div>
          </div>
          <CardTitle className="text-sm font-bold leading-tight mt-2 group-hover:text-primary transition-colors">
            {stage.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 relative z-10">
          <p className="text-xs text-muted-foreground leading-relaxed font-medium group-hover:text-foreground transition-colors">
            {stage.description}
          </p>
          <div className={`mt-3 px-2 py-1 rounded-full text-xs font-bold text-center transition-all duration-300 group-hover:scale-105 ${
            stage.status === 'active' 
              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
              : stage.status === 'completed'
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
              : 'bg-muted text-muted-foreground'
          }`}>
            {stage.status === 'active' && '● RUNNING'}
            {stage.status === 'completed' && '✓ COMPLETED'}
            {stage.status === 'waiting' && '○ WAITING'}
          </div>
          
          {/* Stage type indicator */}
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className={`w-2 h-2 rounded-full ${
              stage.type === 'trigger' ? 'bg-blue-500' :
              stage.type === 'process' ? 'bg-yellow-500' :
              'bg-green-500'
            }`}></div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
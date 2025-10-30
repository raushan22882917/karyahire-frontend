import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';

interface RecruiterStatsCardProps {
  title: string;
  value: string | number;
  description?: string | React.ReactNode;
  icon: LucideIcon;
  iconColor?: string;
  trend?: number;
  trendLabel?: string;
  className?: string;
}

const getTrendColor = (trend: number) => {
  if (trend > 0) return 'text-green-400';
  if (trend < 0) return 'text-red-400';
  return 'text-gray-400';
};

export function RecruiterStatsCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor,
  trend,
  trendLabel,
  className = ""
}: RecruiterStatsCardProps) {
  const hasTrend = trend !== undefined;
  const isPositive = hasTrend && trend >= 0;
  return (
    <Card className={`transition-all hover:shadow-lg border border-gray-800 bg-gray-900 hover:border-orange-500/50 ${className}`}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-400">
              {title}
            </p>
            <p className="text-3xl font-bold text-white">
              {value}
            </p>
            {description && (
              <p className="text-sm text-gray-400">
                {description}
              </p>
            )}
            <div className="flex items-center gap-2 mt-1">
              {hasTrend && (
                <div className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full ${
                  isPositive 
                    ? 'bg-green-900/30 text-green-400' 
                    : trend < 0 
                      ? 'bg-red-900/30 text-red-400'
                      : 'bg-blue-900/30 text-blue-400'
                }`}>
                  {isPositive ? (
                    <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                    </svg>
                  ) : trend !== 0 ? (
                    <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  ) : null}
                  {trend > 0 ? '+' : ''}{trend}%
                </div>
              )}
              {trendLabel && (
                <span className="text-xs text-gray-500">
                  {trendLabel}
                </span>
              )}
            </div>
          </div>
          <div className={`h-14 w-14 rounded-xl flex items-center justify-center bg-gradient-to-br from-orange-500/10 to-orange-500/5`}>
            <Icon className={`h-6 w-6 ${iconColor || 'text-orange-400'}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface RecruiterCardProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  headerAction?: React.ReactNode;
  variant?: 'default' | 'ghost' | 'elevated';
  onClick?: () => void;
}

export function RecruiterCard({ 
  title, 
  description, 
  children, 
  className = "",
  headerAction,
  variant = 'default',
  onClick
}: RecruiterCardProps) {
  const getCardClasses = () => {
    switch (variant) {
      case 'ghost':
        return 'border-0 shadow-none bg-transparent';
      case 'elevated':
        return 'bg-gray-900 border border-orange-500/20 shadow-lg hover:shadow-orange-500/10 transition-shadow';
      default:
        return 'bg-gray-900 border border-gray-800 shadow-sm hover:shadow-md hover:shadow-orange-500/5 transition-shadow';
    }
  };

  return (
    <Card className={`${getCardClasses()} ${className} ${onClick ? 'cursor-pointer' : ''}`} onClick={onClick}>
      {(title || description || headerAction) && (
        <CardHeader className={title || description ? "pb-4" : "pb-2"}>
          <div className="flex items-center justify-between">
            <div>
              {title && <CardTitle className="text-xl font-semibold">{title}</CardTitle>}
              {description && <CardDescription className="mt-1">{description}</CardDescription>}
            </div>
            {headerAction && (
              <div className="flex items-center gap-2">
                {headerAction}
              </div>
            )}
          </div>
        </CardHeader>
      )}
      <CardContent className={title || description ? "pt-0" : ""}>
        {children}
      </CardContent>
    </Card>
  );
}
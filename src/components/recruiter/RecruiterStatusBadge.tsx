import React from 'react';
import { Badge } from '@/components/ui/badge';

interface RecruiterStatusBadgeProps {
  status: string;
  variant?: "default" | "secondary" | "destructive" | "outline";
  className?: string;
}

export function RecruiterStatusBadge({ status, variant, className = "" }: RecruiterStatusBadgeProps) {
  const getStatusVariant = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active':
      case 'hired':
      case 'published':
        return 'default';
      case 'pending':
      case 'draft':
        return 'secondary';
      case 'reviewed':
      case 'interview':
        return 'outline';
      case 'rejected':
      case 'inactive':
      case 'expired':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const displayVariant = variant || getStatusVariant(status);

  return (
    <Badge variant={displayVariant} className={`capitalize ${className}`}>
      {status}
    </Badge>
  );
}
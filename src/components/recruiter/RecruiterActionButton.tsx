import React from 'react';
import { Button } from '@/components/ui/button';
import { LucideIcon } from 'lucide-react';

interface RecruiterActionButtonProps {
  icon?: LucideIcon;
  children: React.ReactNode;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  loading?: boolean;
}

export function RecruiterActionButton({
  icon: Icon,
  children,
  variant = "default",
  size = "default",
  onClick,
  disabled = false,
  className = "",
  loading = false
}: RecruiterActionButtonProps) {
  return (
    <Button
      variant={variant}
      size={size}
      onClick={onClick}
      disabled={disabled || loading}
      className={`transition-all hover:scale-105 ${className}`}
    >
      {loading ? (
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
      ) : (
        Icon && <Icon className="h-4 w-4 mr-2" />
      )}
      {children}
    </Button>
  );
}
import React from "react";

export interface BentoGridItemProps {
  title: string;
  description: string;
  header?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

export const BentoGridItem: React.FC<BentoGridItemProps> = ({
  title,
  description,
  header,
  icon,
  className = "",
}) => (
  <div
    className={`flex flex-col gap-4 rounded-xl bg-white border border-border p-6 shadow-sm hover:shadow-lg transition-all duration-300 ${className}`}
  >
    {header && <div className="mb-2">{header}</div>}
    <div className="flex items-center gap-2 mb-1">
      {icon && <span>{icon}</span>}
      <h3 className="text-lg font-bold text-foreground">{title}</h3>
    </div>
    <p className="text-muted-foreground text-base">{description}</p>
  </div>
);

export interface BentoGridProps {
  children: React.ReactNode;
  className?: string;
}

export const BentoGrid: React.FC<BentoGridProps> = ({ children, className = "" }) => (
  <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${className}`}>
    {children}
  </div>
); 
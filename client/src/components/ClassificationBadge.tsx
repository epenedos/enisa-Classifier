import React from 'react';
import { Tag } from 'lucide-react';

interface ClassificationBadgeProps {
  primary?: string;
  secondary?: string;
  size?: 'sm' | 'md' | 'lg';
}

const ClassificationBadge: React.FC<ClassificationBadgeProps> = ({ 
  primary, 
  secondary, 
  size = 'md' 
}) => {
  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'malicious-code':
        return 'bg-cs-red/20 text-cs-red-light border-cs-red/30';
      case 'intrusions':
        return 'bg-cs-orange/20 text-cs-orange-light border-cs-orange/30';
      case 'intrusion-attempts':
        return 'bg-cs-yellow/20 text-cs-yellow-light border-cs-yellow/30';
      case 'information-gathering':
        return 'bg-cs-blue/20 text-cs-blue-light border-cs-blue/30';
      case 'availability':
        return 'bg-cs-purple/20 text-cs-purple-light border-cs-purple/30';
      case 'information-security':
        return 'bg-cs-green/20 text-cs-green-light border-cs-green/30';
      case 'fraud':
        return 'bg-cs-red/20 text-cs-red-light border-cs-red/30';
      case 'vulnerable':
        return 'bg-cs-yellow/20 text-cs-yellow-light border-cs-yellow/30';
      default:
        return 'bg-cs-panel text-cs-text-secondary border-cs-border';
    }
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5'
  };

  if (!primary) {
    return (
      <span className={`inline-flex items-center gap-1 rounded-full border ${sizeClasses[size]} bg-cs-panel text-cs-text-muted border-cs-border`}>
        <Tag className="w-3 h-3" />
        Unclassified
      </span>
    );
  }

  return (
    <div className="inline-flex items-center gap-2">
      <span className={`inline-flex items-center gap-1 rounded-full border ${sizeClasses[size]} ${getCategoryColor(primary)}`}>
        <Tag className="w-3 h-3" />
        {primary}
      </span>
      {secondary && (
        <span className={`text-xs text-cs-text-muted`}>
          / {secondary}
        </span>
      )}
    </div>
  );
};

export default ClassificationBadge;
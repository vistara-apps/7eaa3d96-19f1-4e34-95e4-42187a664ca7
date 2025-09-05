import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

interface NavButtonProps {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  onClick: () => void;
}

export function NavButton({ icon: Icon, label, active = false, onClick }: NavButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-all duration-150 min-w-[60px]',
        active
          ? 'text-accent bg-accent/10'
          : 'text-textSecondary hover:text-textPrimary hover:bg-textSecondary/5'
      )}
    >
      <Icon className={cn('w-5 h-5 mb-1', active && 'fill-current')} />
      <span className="text-xs font-medium">{label}</span>
    </button>
  );
}

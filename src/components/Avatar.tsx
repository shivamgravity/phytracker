import { User, Cat, Dog, Ghost, Bot, Zap, Rocket, Coffee } from 'lucide-react';
import { AvatarColor, AvatarIcon } from '../hooks/useUserProfile';

interface Props {
  icon: AvatarIcon;
  color: AvatarColor;
  size?: 'sm' | 'lg' | 'xl';
}

const ICONS = { User, Cat, Dog, Ghost, Bot, Zap, Rocket, Coffee };

const COLORS: Record<AvatarColor, string> = {
  slate: 'bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 text-slate-700 dark:text-slate-300 border-slate-300/50 dark:border-slate-700/50',
  indigo: 'bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900/60 dark:to-indigo-800/80 text-indigo-700 dark:text-indigo-300 border-indigo-300/50 dark:border-indigo-500/30',
  emerald: 'bg-gradient-to-br from-emerald-100 to-emerald-200 dark:from-emerald-900/60 dark:to-emerald-800/80 text-emerald-700 dark:text-emerald-300 border-emerald-300/50 dark:border-emerald-500/30',
  rose: 'bg-gradient-to-br from-rose-100 to-rose-200 dark:from-rose-900/60 dark:to-rose-800/80 text-rose-700 dark:text-rose-300 border-rose-300/50 dark:border-rose-500/30',
  amber: 'bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900/60 dark:to-amber-800/80 text-amber-700 dark:text-amber-300 border-amber-300/50 dark:border-amber-500/30',
  violet: 'bg-gradient-to-br from-violet-100 to-violet-200 dark:from-violet-900/60 dark:to-violet-800/80 text-violet-700 dark:text-violet-300 border-violet-300/50 dark:border-violet-500/30',
  cyan: 'bg-gradient-to-br from-cyan-100 to-cyan-200 dark:from-cyan-900/60 dark:to-cyan-800/80 text-cyan-700 dark:text-cyan-300 border-cyan-300/50 dark:border-cyan-500/30',
};

export function Avatar({ icon, color, size = 'sm' }: Props) {
  const IconComponent = ICONS[icon] || User;
  
  const sizeClasses = size === 'sm' 
    ? 'w-8 h-8 border text-sm shrink-0 shadow-sm' 
    : size === 'lg' 
      ? 'w-16 h-16 border-2 text-xl shrink-0 shadow-md'
      : 'w-24 h-24 border-[3px] text-3xl shrink-0 shadow-lg';
    
  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 32 : 48;

  return (
    <div className={`rounded-full flex items-center justify-center overflow-hidden ${sizeClasses} ${COLORS[color]}`}>
      <IconComponent size={iconSize} />
    </div>
  );
}

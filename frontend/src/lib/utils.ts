import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatOvers(balls: number): string {
  const overs = Math.floor(balls / 6);
  const remBalls = balls % 6;
  return `${overs}.${remBalls}`;
}

export function getTeamColor(teamName: string): { bg: string; text: string; border: string; accent: string } {
  switch (teamName) {
    case 'Chennai Super Kings':
      return { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/40', accent: '#EAB308' };
    case 'Mumbai Indians':
      return { bg: 'bg-blue-600/20', text: 'text-blue-400', border: 'border-blue-500/40', accent: '#3B82F6' };
    case 'Royal Challengers Bengaluru':
      return { bg: 'bg-red-600/20', text: 'text-red-400', border: 'border-red-500/40', accent: '#EF4444' };
    case 'Kolkata Knight Riders':
      return { bg: 'bg-purple-600/20', text: 'text-purple-400', border: 'border-purple-500/40', accent: '#A855F7' };
    case 'Delhi Capitals':
      return { bg: 'bg-cyan-600/20', text: 'text-cyan-400', border: 'border-cyan-500/40', accent: '#06B6D4' };
    case 'Rajasthan Royals':
      return { bg: 'bg-pink-600/20', text: 'text-pink-400', border: 'border-pink-500/40', accent: '#EC4899' };
    case 'Sunrisers Hyderabad':
      return { bg: 'bg-orange-600/20', text: 'text-orange-400', border: 'border-orange-500/40', accent: '#F97316' };
    case 'Gujarat Titans':
      return { bg: 'bg-indigo-600/20', text: 'text-indigo-400', border: 'border-indigo-500/40', accent: '#6366F1' };
    case 'Lucknow Super Giants':
      return { bg: 'bg-sky-600/20', text: 'text-sky-400', border: 'border-sky-500/40', accent: '#38BDF8' };
    case 'Punjab Kings':
      return { bg: 'bg-rose-600/20', text: 'text-rose-400', border: 'border-rose-500/40', accent: '#F43F5E' };
    default:
      return { bg: 'bg-emerald-600/20', text: 'text-emerald-400', border: 'border-emerald-500/40', accent: '#10B981' };
  }
}

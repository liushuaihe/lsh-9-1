import { Link } from 'react-router-dom';
import type { Game } from '../types';
import { gameStatusConfig, reputationConfig, cn } from '../lib/constants';
import { Users, Clock, Award } from 'lucide-react';

interface GameCardProps {
  game: Game & {
    codeStats?: { total: number; available: number; claimed: number };
    reportCount?: number;
    averageScores?: { overall: number } | null;
  };
}

export default function GameCard({ game }: GameCardProps) {
  const status = gameStatusConfig[game.status];
  const reputation = reputationConfig[game.minReputationLevel];
  const progress = game.maxPlayers > 0 ? (game.currentPlayers / game.maxPlayers) * 100 : 0;

  return (
    <Link
      to={`/games/${game.id}`}
      className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
        <img
          src={game.coverImage}
          alt={game.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex gap-2">
          <span className={cn('rounded-full px-3 py-1 text-xs font-medium', status.bg, status.color)}>
            {status.label}
          </span>
        </div>
        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="mb-1 text-lg font-bold text-white line-clamp-1">{game.title}</h3>
          <div className="flex flex-wrap gap-1.5">
            {game.genre.slice(0, 3).map((g) => (
              <span
                key={g}
                className="rounded-md bg-white/20 px-2 py-0.5 text-xs text-white backdrop-blur-sm"
              >
                {g}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4">
        <p className="mb-4 h-10 text-sm text-gray-600 line-clamp-2">{game.description}</p>

        <div className="mb-3 space-y-2">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              <span>内测名额</span>
            </div>
            <span className="font-medium text-gray-700">
              {game.currentPlayers}/{game.maxPlayers}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
            <div
              className={cn(
                'h-full rounded-full transition-all',
                progress >= 90 ? 'bg-red-500' : progress >= 70 ? 'bg-orange-500' : 'bg-indigo-500'
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 pt-3">
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Clock className="h-3.5 w-3.5" />
            <span>{game.reportDeadlineHours}小时内提交报告</span>
          </div>
          <div
            className={cn(
              'flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium',
              reputation.bg,
              reputation.color
            )}
          >
            <Award className="h-3 w-3" />
            {reputation.label}+
          </div>
        </div>
      </div>
    </Link>
  );
}

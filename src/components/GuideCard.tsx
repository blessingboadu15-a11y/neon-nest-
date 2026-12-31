import React, { useState } from 'react';
import { GuideId } from '../types/neon';
import { GUIDE_CHARACTERS } from '../data/guides';
import { RefreshCw } from 'lucide-react';

interface GuideCardProps {
  guideId: GuideId;
  message?: string;
  compact?: boolean;
  allowNextTip?: boolean;
  onAction?: () => void;
  actionLabel?: string;
}

export const GuideAvatar: React.FC<{ guideId: GuideId; size?: 'sm' | 'md' | 'lg' }> = ({
  guideId,
  size = 'md',
}) => {
  const guide = GUIDE_CHARACTERS[guideId];
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === 'sm' ? 'w-10 h-10 rounded-xl' : size === 'lg' ? 'w-20 h-20 rounded-2xl' : 'w-14 h-14 rounded-2xl';

  return (
    <div
      className={`${dims} relative shrink-0 overflow-hidden bg-[#10162B] border border-white/10 flex items-center justify-center`}
    >
      {!imgFailed ? (
        <img
          src={guide.image}
          alt={`${guide.name}, ${guide.role}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="font-display font-bold text-lg" style={{ color: guide.accent }}>
          {guide.name[0]}
        </span>
      )}
    </div>
  );
};

export const GuideCard: React.FC<GuideCardProps> = ({
  guideId,
  message,
  compact = false,
  allowNextTip = false,
  onAction,
  actionLabel,
}) => {
  const guide = GUIDE_CHARACTERS[guideId];
  const [tipIndex, setTipIndex] = useState(0);

  const text = message ?? (allowNextTip ? guide.tipPool[tipIndex] : guide.greeting);

  return (
    <div
      className={`rounded-2xl bg-[#151C35] border border-white/8 flex items-start gap-4 ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      <div className="animate-float-slow shrink-0">
        <GuideAvatar guideId={guideId} size={compact ? 'sm' : 'md'} />
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-[#AAB4CC] truncate">
            <span className="font-display font-semibold text-[#F8FAFC] text-sm mr-2">
              {guide.name}
            </span>
            <span aria-hidden="true">·</span>
            <span className="ml-2">{guide.role}</span>
          </p>
          {allowNextTip && (
            <button
              onClick={() => setTipIndex((i) => (i + 1) % guide.tipPool.length)}
              aria-label={`Next tip from ${guide.name}`}
              className="inline-flex items-center gap-1 text-xs text-[#AAB4CC] hover:text-[#22D3EE] transition-colors shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Next tip</span>
            </button>
          )}
        </div>
        <p className="text-sm text-[#AAB4CC] leading-relaxed">{text}</p>
        {onAction && actionLabel && (
          <button
            onClick={onAction}
            className="pt-1 text-xs font-semibold text-[#22D3EE] hover:underline cursor-pointer"
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
};

import React from 'react';
import type { MoodId, WashiPatternId } from '../../types/diary';

export const StickerGraphic: React.FC<{
  stickerId: string;
  size?: number;
  className?: string;
}> = ({ stickerId, size = 44, className = '' }) => {
  const commonProps = {
    width: size,
    height: size,
    viewBox: '0 0 64 64',
    className: `select-none pointer-events-none drop-shadow-sm ${className}`,
  };

  switch (stickerId) {
    case 'bow':
      return (
        <svg {...commonProps}>
          <path
            d="M32 30c-7-10-22-14-24-4-2 9 11 13 24 6 13 7 26 3 24-6-2-10-17-6-24 4z"
            fill="#F9B8CB"
            stroke="#A85770"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M29 33l-9 19 8-4 4-15M35 33l9 19-8-4-4-15" fill="#F49CB5" stroke="#A85770" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="32" cy="31" r="5" fill="#FCE0E8" stroke="#A85770" strokeWidth="2.5" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...commonProps}>
          <path
            d="M32 54S10 40 10 23c0-8 6-13 13-13 5 0 8 3 9 6 1-3 4-6 9-6 7 0 13 5 13 13 0 17-22 31-22 31z"
            fill="#F7A1B8"
            stroke="#A44D65"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M19 20c1-3 4-5 7-5" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'blossom':
      return (
        <svg {...commonProps}>
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="32"
              cy="17"
              rx="8"
              ry="12"
              fill="#FAD2DF"
              stroke="#B5657D"
              strokeWidth="2"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
          <circle cx="32" cy="32" r="7" fill="#FBE6A2" stroke="#B5657D" strokeWidth="2" />
        </svg>
      );
    case 'daisy':
      return (
        <svg {...commonProps}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="32"
              cy="15"
              rx="5.5"
              ry="11"
              fill="#FFFDF8"
              stroke="#A38D7E"
              strokeWidth="1.8"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
          <circle cx="32" cy="32" r="8" fill="#F8D27A" stroke="#A38D7E" strokeWidth="2" />
        </svg>
      );
    case 'butterfly':
      return (
        <svg {...commonProps}>
          <path d="M31 29C22 14 8 15 10 28c1 8 11 10 21 6z" fill="#E6C9F5" stroke="#7E5E9C" strokeWidth="2.2" />
          <path d="M33 29c9-15 23-14 21-1-1 8-11 10-21 6z" fill="#E6C9F5" stroke="#7E5E9C" strokeWidth="2.2" />
          <path d="M31 35c-9 2-17 11-12 17 5 5 11-2 12-12z" fill="#FAD2DF" stroke="#7E5E9C" strokeWidth="2.2" />
          <path d="M33 35c9 2 17 11 12 17-5 5-11-2-12-12z" fill="#FAD2DF" stroke="#7E5E9C" strokeWidth="2.2" />
          <line x1="32" y1="22" x2="32" y2="48" stroke="#6B4D7E" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'strawberry':
      return (
        <svg {...commonProps}>
          <path d="M18 24c0-5 28-5 28 0 0 15-8 29-14 29s-14-14-14-29z" fill="#F37E8E" stroke="#9B3E4D" strokeWidth="2.3" />
          <path d="M22 21c3-5 7-7 10-7s7 2 10 7c-4 3-16 3-20 0z" fill="#89B886" stroke="#4D784B" strokeWidth="2" />
          <circle cx="26" cy="31" r="1.4" fill="#FFF4D6" />
          <circle cx="36" cy="30" r="1.4" fill="#FFF4D6" />
          <circle cx="31" cy="39" r="1.4" fill="#FFF4D6" />
          <circle cx="25" cy="42" r="1.4" fill="#FFF4D6" />
          <circle cx="37" cy="41" r="1.4" fill="#FFF4D6" />
        </svg>
      );
    case 'star':
      return (
        <svg {...commonProps}>
          <path
            d="M32 8l7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 25l16-2z"
            fill="#FDE29B"
            stroke="#B48742"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'sparkle':
      return (
        <svg {...commonProps}>
          <path d="M28 10c2 14 5 17 19 19-14 2-17 5-19 19-2-14-5-17-19-19 14-2 17-5 19-19z" fill="#FCE3A6" stroke="#B68A4A" strokeWidth="2" />
          <path d="M49 41c1 5 2 6 7 7-5 1-6 2-7 7-1-5-2-6-7-7 5-1 6-2 7-7z" fill="#FAD2DF" stroke="#B5657D" strokeWidth="1.8" />
        </svg>
      );
    case 'cloud':
      return (
        <svg {...commonProps}>
          <path
            d="M18 45h29a9 9 0 001-18 12 12 0 00-23-3 10 10 0 00-7 21z"
            fill="#F4F8FF"
            stroke="#8FA3C4"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="27" cy="36" r="1.6" fill="#6F82A3" />
          <circle cx="37" cy="36" r="1.6" fill="#6F82A3" />
          <path d="M30 39c1.5 1.5 3 1.5 4.5 0" stroke="#6F82A3" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'moon':
      return (
        <svg {...commonProps}>
          <path
            d="M41 13a19 19 0 1010 34 15 15 0 01-10-34z"
            fill="#FDE7AC"
            stroke="#B58E4B"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'letter':
      return (
        <svg {...commonProps}>
          <rect x="10" y="18" width="44" height="30" rx="5" fill="#FFFDF8" stroke="#B26B7E" strokeWidth="2.3" />
          <path d="M11 20l21 15 21-15" fill="none" stroke="#B26B7E" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="32" cy="34" r="5" fill="#F294AC" stroke="#9C4D63" strokeWidth="1.8" />
        </svg>
      );
    case 'coffee':
      return (
        <svg {...commonProps}>
          <path d="M20 22h24l-3 28H23z" fill="#EBD3BE" stroke="#8C624A" strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M18 22h28" stroke="#8C624A" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M35 22l4-11" stroke="#D96B8A" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="26" y="30" width="8" height="8" rx="1.5" fill="#FFF8F0" opacity="0.8" />
        </svg>
      );
    case 'cherries':
      return (
        <svg {...commonProps}>
          <path d="M23 39c2-11 7-19 13-25M41 39c-1-10-3-18-5-25" stroke="#6C9A7F" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <circle cx="22" cy="43" r="9" fill="#E6697F" stroke="#933A4B" strokeWidth="2.2" />
          <circle cx="42" cy="43" r="9" fill="#E6697F" stroke="#933A4B" strokeWidth="2.2" />
        </svg>
      );
    case 'stamp':
      return (
        <svg {...commonProps}>
          <rect x="12" y="10" width="40" height="44" rx="4" fill="#FFF8F0" stroke="#A67B5B" strokeWidth="2.2" strokeDasharray="4 3" />
          <rect x="17" y="15" width="30" height="34" fill="#FADCE5" />
          <path d="M32 39s-8-5-8-11c0-3 2.5-5 5-5 1.5 0 2.5 1 3 2 .5-1 1.5-2 3-2 2.5 0 5 2 5 5 0 6-8 11-8 11z" fill="#D96B8A" />
        </svg>
      );
    case 'ribbon':
      return (
        <svg {...commonProps}>
          <path d="M12 28c8-9 18 9 26 0s14-5 14 2c0 8-10 8-18 1s-14 6-22-3z" fill="#FAD2DF" stroke="#B5657D" strokeWidth="2.2" />
        </svg>
      );
    default: // smiley
      return (
        <svg {...commonProps}>
          <circle cx="32" cy="32" r="20" fill="#FCE3A6" stroke="#A87F43" strokeWidth="2.3" />
          <circle cx="25" cy="28" r="2.2" fill="#6E4F28" />
          <circle cx="39" cy="28" r="2.2" fill="#6E4F28" />
          <path d="M24 36c3 5 13 5 16 0" stroke="#6E4F28" strokeWidth="2.3" fill="none" strokeLinecap="round" />
          <circle cx="20" cy="33" r="3" fill="#F4A5B8" opacity="0.7" />
          <circle cx="44" cy="33" r="3" fill="#F4A5B8" opacity="0.7" />
        </svg>
      );
  }
};

export const MoodIllustration: React.FC<{ mood: MoodId; size?: number }> = ({ mood, size = 36 }) => {
  const faceMap: Record<MoodId, { bg: string; stroke: string; blush: boolean; type: string }> = {
    happy: { bg: '#FFE0EB', stroke: '#B85472', blush: true, type: 'smile' },
    peaceful: { bg: '#E3F3EA', stroke: '#558268', blush: true, type: 'calm' },
    excited: { bg: '#FFF0D6', stroke: '#BA7632', blush: true, type: 'star' },
    grateful: { bg: '#FCE6EE', stroke: '#AE556F', blush: true, type: 'heart' },
    loved: { bg: '#FFDCE6', stroke: '#B84B68', blush: true, type: 'loved' },
    motivated: { bg: '#E6F4EC', stroke: '#4F7E62', blush: false, type: 'wink' },
    anxious: { bg: '#E8EEFA', stroke: '#5F7196', blush: false, type: 'wavy' },
    sad: { bg: '#E4ECF7', stroke: '#556B8A', blush: false, type: 'tear' },
    tired: { bg: '#EFEAF8', stroke: '#6E5C8A', blush: false, type: 'sleepy' },
    overwhelmed: { bg: '#F7E9E6', stroke: '#8E5F56', blush: false, type: 'spiral' },
    confused: { bg: '#ECEEF2', stroke: '#696F7A', blush: false, type: 'hmm' },
    neutral: { bg: '#F2EDE7', stroke: '#7A6B5C', blush: false, type: 'flat' },
  };
  const f = faceMap[mood] || faceMap.neutral;

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className="shrink-0">
      <circle cx="24" cy="24" r="20" fill={f.bg} stroke={f.stroke} strokeWidth="2.2" />
      {f.blush && (
        <>
          <circle cx="14" cy="27" r="3" fill="#F4A3B8" opacity="0.65" />
          <circle cx="34" cy="27" r="3" fill="#F4A3B8" opacity="0.65" />
        </>
      )}
      {f.type === 'calm' || f.type === 'sleepy' ? (
        <>
          <path d="M14 21c2 2 4 2 6 0" stroke={f.stroke} strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M28 21c2 2 4 2 6 0" stroke={f.stroke} strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      ) : f.type === 'loved' ? (
        <>
          <path d="M17 22l-2.5-2.5a1.8 1.8 0 012.5-2.5l0 0a1.8 1.8 0 012.5 2.5z" fill={f.stroke} />
          <path d="M31 22l-2.5-2.5a1.8 1.8 0 012.5-2.5l0 0a1.8 1.8 0 012.5 2.5z" fill={f.stroke} />
        </>
      ) : (
        <>
          <circle cx="17" cy="20" r="2.1" fill={f.stroke} />
          <circle cx="31" cy="20" r="2.1" fill={f.stroke} />
        </>
      )}

      {f.type === 'smile' || f.type === 'calm' || f.type === 'heart' || f.type === 'loved' || f.type === 'star' || f.type === 'wink' ? (
        <path d="M18 28c2.5 4 9.5 4 12 0" stroke={f.stroke} strokeWidth="2.1" fill="none" strokeLinecap="round" />
      ) : f.type === 'tear' ? (
        <>
          <path d="M19 31c2.5-3 7.5-3 10 0" stroke={f.stroke} strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M33 25c0 2.5-2 4-2 4s-2-1.5-2-4c0-1 .9-1.8 2-1.8s2 .8 2 1.8z" fill="#7CA7D9" />
        </>
      ) : f.type === 'wavy' || f.type === 'spiral' ? (
        <path d="M16 30c2-2 4 2 6 0s4 2 6 0 4 2 4 0" stroke={f.stroke} strokeWidth="2" fill="none" strokeLinecap="round" />
      ) : (
        <line x1="18" y1="29" x2="30" y2="29" stroke={f.stroke} strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  );
};

export const WashiTapeStrip: React.FC<{
  pattern: WashiPatternId;
  className?: string;
  rotation?: number;
}> = ({ pattern, className = '', rotation = -3 }) => {
  return (
    <div
      className={`h-6 w-28 shadow-sm pointer-events-none opacity-90 washi-${pattern} ${className}`}
      style={{
        transform: `rotate(${rotation}deg)`,
        clipPath: 'polygon(3% 0%, 97% 0%, 100% 25%, 97% 50%, 100% 75%, 97% 100%, 3% 100%, 0% 75%, 3% 50%, 0% 25%)',
      }}
    />
  );
};

export const PaperClipDecoration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg width="26" height="48" viewBox="0 0 26 48" className={`pointer-events-none ${className}`}>
    <path
      d="M17 12v24a6 6 0 01-12 0V10a8 8 0 0116 0v22a4 4 0 01-8 0V14"
      fill="none"
      stroke="var(--secondary)"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

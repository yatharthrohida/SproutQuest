import { motion, useReducedMotion } from 'motion/react';
import { Sprout, Sparkles } from 'lucide-react';
import RewardAnimation from './RewardAnimation';

/**
 * GardenScene — The central illustrated isometric floating garden island.
 * Restyled in the Premium Burgundy botanical palette while preserving
 * all growth logic, coordinates, and animations.
 */

const PLANT_SPOTS = [
  { id: 'slot-0', x: 255, y: 272, type: 'sunflower', label: 'Antique Gold Marigolds' },
  { id: 'slot-1', x: 472, y: 238, type: 'bellflower', label: 'Dusty Rose Bluebells' },
  { id: 'slot-2', x: 356, y: 318, type: 'tulip', label: 'Burgundy Tulips' },
  { id: 'slot-3', x: 416, y: 275, type: 'daisy', label: 'Cream & Gold Daisies' },
  { id: 'slot-4', x: 295, y: 222, type: 'mushroom', label: 'Terracotta Woodland Patch' },
  { id: 'slot-5', x: 525, y: 272, type: 'clover', label: 'Sage & Gold Clovers' },
];

function BabySprout({ x, y }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx="0" cy="4" rx="11" ry="5" fill="#7D4F3E" opacity="0.5" />
      <path
        d="M0 3 C0 -3, 0 -6, 0 -10"
        stroke="#666E54"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M0 -8 C-6 -12, -10 -8, -5 -4 C-3 -2, -1 -4, 0 -8Z"
        fill="#858C72"
      />
      <path
        d="M0 -9 C6 -13, 10 -9, 5 -5 C3 -3, 1 -5, 0 -9Z"
        fill="#9AA187"
      />
    </g>
  );
}

function BloomedPlant({ type, x, y, reducedMotion }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <motion.g
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.4, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 16 }}
        style={{ transformOrigin: '0px 0px' }}
      >
        <g className="sq-sway">
          {/* Soft ground shadow */}
          <ellipse cx="0" cy="5" rx="16" ry="7" fill="#4E5341" opacity="0.25" />

          {type === 'sunflower' && (
            <g>
              <path d="M-4 4 Q-6 -10 -4 -22" stroke="#5E654E" strokeWidth="2.8" fill="none" strokeLinecap="round" />
              <path d="M4 4 Q7 -8 5 -16" stroke="#6E755C" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              <path d="M-5 -8 C-14 -12 -14 -4 -5 -3Z" fill="#858C72" />
              <path d="M4 -5 C13 -9 13 -1 4 0Z" fill="#737A61" />
              {/* Antique gold bloom with burgundy center */}
              <g transform="translate(-4, -24)">
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                  <ellipse
                    key={deg}
                    cx="0"
                    cy="-8"
                    rx="3.4"
                    ry="6.5"
                    fill="#C39A55"
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle cx="0" cy="0" r="5" fill="#5B1F35" />
                <circle cx="-1" cy="-1" r="2" fill="#7D304A" />
              </g>
              <g transform="translate(6, -17) scale(0.72)">
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <ellipse
                    key={deg}
                    cx="0"
                    cy="-7.5"
                    rx="3.2"
                    ry="6"
                    fill="#D8B270"
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle cx="0" cy="0" r="4.5" fill="#5B1F35" />
              </g>
            </g>
          )}

          {type === 'bellflower' && (
            <g>
              <path d="M0 4 Q-4 -12 4 -24" stroke="#5E654E" strokeWidth="2.6" fill="none" strokeLinecap="round" />
              <path d="M-2 -4 C-12 -10 -12 -1 -2 1Z" fill="#858C72" />
              <path d="M1 -2 C11 -8 11 1 1 3Z" fill="#737A61" />
              {/* Dusty rose & blush bell blossoms */}
              <path d="M4 -24 C-3 -22 -4 -14 0 -13 C4 -12 8 -18 4 -24Z" fill="#C58A98" />
              <path d="M1 -17 C-6 -15 -7 -8 -3 -7 C1 -6 5 -12 1 -17Z" fill="#E8C7CB" />
              <path d="M7 -19 C2 -17 1 -11 5 -10 C9 -9 11 -14 7 -19Z" fill="#A96979" />
            </g>
          )}

          {type === 'tulip' && (
            <g>
              <path d="M-5 4 Q-6 -10 -5 -20" stroke="#5E654E" strokeWidth="2.6" fill="none" strokeLinecap="round" />
              <path d="M5 4 Q6 -8 5 -17" stroke="#6E755C" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              <path d="M-5 2 C-13 -8 -11 -16 -5 -6Z" fill="#737A61" />
              <path d="M5 2 C13 -8 11 -15 5 -5Z" fill="#858C72" />
              {/* Deep burgundy & wine tulips */}
              <path d="M-11 -20 C-11 -29 -5 -31 -5 -25 C-5 -31 1 -29 1 -20 C1 -15 -11 -15 -11 -20Z" fill="#5B1F35" />
              <path d="M0 -17 C0 -25 5 -27 5 -21 C5 -27 10 -25 10 -17 C10 -13 0 -13 0 -17Z" fill="#7D304A" />
            </g>
          )}

          {type === 'daisy' && (
            <g>
              <path d="M-4 4 L-4 -17" stroke="#666E54" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M6 4 L7 -13" stroke="#666E54" strokeWidth="2" strokeLinecap="round" />
              <ellipse cx="-8" cy="-3" rx="6" ry="3" fill="#858C72" transform="rotate(-20 -8 -3)" />
              <ellipse cx="9" cy="-2" rx="5.5" ry="2.8" fill="#737A61" transform="rotate(18 9 -2)" />
              <g transform="translate(-4, -18)">
                {[0, 51, 102, 153, 204, 255, 306].map((deg) => (
                  <ellipse key={deg} cx="0" cy="-6" rx="2.6" ry="5" fill="#FFFCF8" transform={`rotate(${deg})`} />
                ))}
                <circle cx="0" cy="0" r="3.8" fill="#C39A55" />
              </g>
              <g transform="translate(7, -14) scale(0.8)">
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <ellipse key={deg} cx="0" cy="-6" rx="2.6" ry="5" fill="#E8C7CB" transform={`rotate(${deg})`} />
                ))}
                <circle cx="0" cy="0" r="3.8" fill="#C39A55" />
              </g>
            </g>
          )}

          {type === 'mushroom' && (
            <g>
              {/* Terracotta & blush toadstools + sage fern */}
              <path d="M-8 3 C-14 -8 -8 -16 -3 -4Z" fill="#737A61" />
              <rect x="-2" y="-10" width="6" height="13" rx="3" fill="#F8F1E9" />
              <path d="M-11 -9 C-11 -20 13 -20 13 -9 Z" fill="#B87962" />
              <circle cx="-3" cy="-14" r="2" fill="#FFFCF8" />
              <circle cx="5" cy="-12" r="1.6" fill="#FFFCF8" />
              <rect x="8" y="-5" width="4" height="8" rx="2" fill="#F8F1E9" />
              <path d="M4 -4 C4 -11 16 -11 16 -4 Z" fill="#C58A98" />
            </g>
          )}

          {type === 'clover' && (
            <g>
              <circle cx="-6" cy="-6" r="5" fill="#737A61" />
              <circle cx="0" cy="-10" r="5" fill="#858C72" />
              <circle cx="6" cy="-6" r="5" fill="#666E54" />
              <circle cx="0" cy="-4" r="3" fill="#C39A55" />
            </g>
          )}
        </g>
      </motion.g>
    </g>
  );
}

export default function GardenScene({
  habits = [],
  growthPoints = 0,
  statusMessage = '',
  rewards = [],
  allCompleted = false,
}) {
  const prefersReducedMotion = useReducedMotion();
  const completedCount = habits.filter((h) => h.completed).length;
  const totalCount = habits.length;

  return (
    <section
      aria-label="Virtual Garden Island"
      className={`relative rounded-[26px] border transition-colors duration-500 overflow-hidden shadow-[var(--sq-shadow-card)] ${
        allCompleted
          ? 'border-[var(--sq-gold)] bg-gradient-to-b from-[#FBF4E4] via-[#F8EFE4] to-[#EDE1D4]'
          : 'border-[var(--sq-border)] bg-gradient-to-b from-[#F6EDE4] via-[#F8F1E9] to-[#EDE2D6]'
      }`}
    >
      {/* Top HUD Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 pt-4 sm:px-5 sm:pt-5">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--sq-cream)]/95 border border-[var(--sq-border)] text-[var(--sq-burgundy)] font-semibold text-xs sm:text-sm shadow-xs">
            <Sprout className="w-3.5 h-3.5 text-[var(--sq-sage)]" />
            <span>
              {completedCount}/{totalCount} Bloomed
            </span>
          </span>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--sq-gold-soft)] border border-[var(--sq-gold)]/55 text-[var(--sq-burgundy)] font-bold text-xs sm:text-sm shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-[var(--sq-gold)]" />
            <span>{growthPoints} Growth</span>
          </span>
        </div>

        {statusMessage && (
          <p className="text-xs sm:text-sm font-semibold text-[var(--sq-burgundy)] bg-[var(--sq-cream)]/90 px-3 py-1 rounded-full border border-[var(--sq-blush)]">
            {statusMessage}
          </p>
        )}
      </div>

      {/* Main Isometric Floating Island SVG */}
      <div className="relative w-full aspect-[16/10] sm:aspect-[16/9.6] max-h-[430px] flex items-center justify-center px-2 pb-3">
        <svg
          viewBox="0 0 720 440"
          className="w-full h-full select-none"
          role="img"
          aria-label={`Isometric floating garden island with ${completedCount} of ${totalCount} plants blooming`}
        >
          <defs>
            <radialGradient id="sunGlow" cx="50%" cy="42%" r="50%">
              <stop offset="0%" stopColor={allCompleted ? '#F4DFB4' : '#FFF8EC'} stopOpacity="0.85" />
              <stop offset="65%" stopColor="#F8F1E9" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#F8F1E9" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="grassTop" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={allCompleted ? '#9BA387' : '#939B7F'} />
              <stop offset="55%" stopColor="#858C72" />
              <stop offset="100%" stopColor="#727960" />
            </linearGradient>
            <linearGradient id="soilLeft" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#B87962" />
              <stop offset="55%" stopColor="#945D49" />
              <stop offset="100%" stopColor="#724436" />
            </linearGradient>
            <linearGradient id="soilRight" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#9C634F" />
              <stop offset="55%" stopColor="#7A4B3B" />
              <stop offset="100%" stopColor="#5C352A" />
            </linearGradient>
            <linearGradient id="pondWater" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C9D8D3" />
              <stop offset="100%" stopColor="#9AB5AE" />
            </linearGradient>
          </defs>

          {/* Ambient Sun Halo */}
          <circle cx="360" cy="185" r="220" fill="url(#sunGlow)" />

          {/* Soft Cream Clouds */}
          <g opacity="0.78" className="sq-float-slow">
            <path
              d="M95 92 C95 82 108 76 118 81 C124 70 143 70 149 82 C160 80 170 88 167 98 L98 98 C94 98 95 95 95 92Z"
              fill="#FFFCF8"
            />
            <path
              d="M545 78 C545 69 556 64 565 68 C572 58 590 59 596 70 C607 69 615 77 612 85 L548 85 C544 85 545 81 545 78Z"
              fill="#FFFCF8"
            />
          </g>

          {/* Floating Ambient Particles */}
          <g className="sq-particle">
            <circle cx="150" cy="155" r="3" fill="#C39A55" opacity="0.65" />
            <circle cx="580" cy="145" r="3.5" fill="#C58A98" opacity="0.7" />
            <circle cx="210" cy="105" r="2.5" fill="#858C72" opacity="0.6" />
            <circle cx="515" cy="102" r="2.5" fill="#C39A55" opacity="0.65" />
            {allCompleted && (
              <>
                <circle cx="310" cy="82" r="3.2" fill="#C39A55" opacity="0.85" />
                <circle cx="440" cy="96" r="3" fill="#C58A98" opacity="0.85" />
                <circle cx="245" cy="140" r="2.5" fill="#C39A55" opacity="0.8" />
              </>
            )}
          </g>

          {/* Floating Island Group */}
          <g className="sq-float-slow">
            {/* Soft Drop Shadow */}
            <ellipse cx="360" cy="402" rx="175" ry="22" fill="#421525" opacity="0.1" />

            {/* Lower Island Soil Strata (Left & Right 3D Isometric Faces) */}
            <path
              d="M142 252 L360 356 L360 392 L318 378 L272 356 L220 326 L172 288 Z"
              fill="url(#soilLeft)"
            />
            <path
              d="M578 252 L360 356 L360 392 L408 376 L456 352 L505 322 L548 286 Z"
              fill="url(#soilRight)"
            />

            {/* Soil Layer Bands & Embedded Pebbles */}
            <path
              d="M168 272 Q265 324 360 364 Q455 324 552 272"
              stroke="#5C352A"
              strokeWidth="3"
              fill="none"
              opacity="0.35"
            />
            <ellipse cx="245" cy="316" rx="8" ry="4.5" fill="#8C5947" opacity="0.65" />
            <ellipse cx="305" cy="348" rx="6" ry="3.5" fill="#CFA18E" opacity="0.5" />
            <ellipse cx="435" cy="338" rx="7.5" ry="4" fill="#5C352A" opacity="0.55" />
            <ellipse cx="495" cy="304" rx="5.5" ry="3" fill="#754739" opacity="0.6" />

            {/* Dangling Roots */}
            <path d="M275 352 Q272 367 278 376" stroke="#6B4234" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M360 385 Q358 397 363 403" stroke="#5C352A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M442 354 Q446 368 441 376" stroke="#5C352A" strokeWidth="2.2" fill="none" strokeLinecap="round" />

            {/* Grass Lip / Overhang */}
            <path
              d="M140 248 L360 352 L580 248 L580 258 L360 364 L140 258 Z"
              fill="#656B54"
            />

            {/* Isometric Grass Top Surface */}
            <path
              d="M140 248 L360 144 L580 248 L360 352 Z"
              fill="url(#grassTop)"
              stroke="#6F765D"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            {/* Subtle Sunlit Sage Patches */}
            <ellipse cx="305" cy="235" rx="68" ry="28" fill="#9EA58B" opacity="0.35" />
            <ellipse cx="425" cy="255" rx="52" ry="22" fill="#939A80" opacity="0.3" />

            {/* Wooden Fence (Back-Left Edge) */}
            <g stroke="#6B4234" strokeLinecap="round">
              <line x1="205" y1="210" x2="335" y2="148" stroke="#B87962" strokeWidth="3.5" />
              <line x1="205" y1="220" x2="335" y2="158" stroke="#9B634F" strokeWidth="3.5" />
              {[
                [206, 204],
                [238, 189],
                [270, 173],
                [302, 158],
                [334, 143],
              ].map(([px, py], idx) => (
                <g key={idx}>
                  <line x1={px} y1={py} x2={px} y2={py + 22} stroke="#724436" strokeWidth="5" />
                  <circle cx={px} cy={py} r="2.6" fill="#C39A55" stroke="none" />
                </g>
              ))}
            </g>

            {/* Cream & Beige Stone Walking Path */}
            <g>
              {[
                { cx: 360, cy: 326, rx: 14, ry: 7 },
                { cx: 382, cy: 306, rx: 12, ry: 6 },
                { cx: 364, cy: 288, rx: 13, ry: 6.5 },
                { cx: 342, cy: 270, rx: 12, ry: 6 },
                { cx: 322, cy: 252, rx: 11, ry: 5.5 },
                { cx: 298, cy: 238, rx: 10, ry: 5 },
              ].map((stone, idx) => (
                <g key={idx}>
                  <ellipse
                    cx={stone.cx}
                    cy={stone.cy + 2}
                    rx={stone.rx}
                    ry={stone.ry}
                    fill="#C9B9A8"
                  />
                  <ellipse
                    cx={stone.cx}
                    cy={stone.cy}
                    rx={stone.rx}
                    ry={stone.ry}
                    fill="#F5ECE1"
                  />
                </g>
              ))}
            </g>

            {/* Small Terracotta Planter Pot Accent */}
            <g transform="translate(226, 236)">
              <ellipse cx="0" cy="7" rx="10" ry="4" fill="#5A614A" opacity="0.3" />
              <path d="M-8 -4 L8 -4 L6 7 L-6 7 Z" fill="#B87962" />
              <rect x="-10" y="-7" width="20" height="4" rx="2" fill="#CC8B74" />
              <circle cx="-3" cy="-10" r="4" fill="#858C72" />
              <circle cx="3" cy="-11" r="3.5" fill="#C58A98" />
            </g>

            {/* Small Pond (Right Quadrant) */}
            <g transform="translate(465, 222)">
              <ellipse cx="0" cy="3" rx="48" ry="23" fill="#6F765D" />
              <ellipse cx="0" cy="1" rx="44" ry="20" fill="url(#pondWater)" stroke="#E9DED2" strokeWidth="2" />
              <ellipse
                cx="-6"
                cy="0"
                rx="16"
                ry="7"
                fill="none"
                stroke="#FFFCF8"
                strokeWidth="1.4"
                className="sq-ripple"
              />
              <ellipse
                cx="8"
                cy="3"
                rx="12"
                ry="5"
                fill="none"
                stroke="#FFFCF8"
                strokeWidth="1.2"
                className="sq-ripple-delayed"
              />
              <path
                d="M16 -2 C22 -5 28 -2 26 3 C24 6 16 6 14 2 L20 1 Z"
                fill="#737A61"
              />
              <circle cx="21" cy="-1" r="2.8" fill="#C58A98" />
            </g>

            {/* Decorative Rocks & Sage Foliage Bushes */}
            <g>
              <circle cx="430" cy="176" r="14" fill="#6B725A" />
              <circle cx="445" cy="180" r="12" fill="#858C72" />
              <circle cx="420" cy="182" r="10" fill="#5B614B" />
              <ellipse cx="515" cy="242" rx="11" ry="6.5" fill="#B8AAA0" />
              <ellipse cx="513" cy="240" rx="9" ry="5" fill="#D5C8BE" />
              <ellipse cx="422" cy="246" rx="7.5" ry="4.5" fill="#C2B4AA" />
              <circle cx="195" cy="248" r="12" fill="#6B725A" />
              <circle cx="208" cy="252" r="10" fill="#858C72" />
            </g>

            {/* Burgundy & Dusty Rose Blossom Tree (Focal Point) */}
            <g transform="translate(262, 186)">
              <ellipse cx="4" cy="12" rx="34" ry="13" fill="#5B614B" opacity="0.28" />
              <path
                d="M-5 12 C-4 -6 -6 -22 -10 -36 C-16 -46 -26 -54 -34 -58 L-28 -62 C-18 -57 -10 -48 -4 -39 C0 -52 6 -64 16 -72 L21 -67 C13 -59 8 -48 5 -35 C12 -32 22 -34 28 -39 L31 -34 C22 -27 12 -25 5 -26 C4 -10 6 4 8 12 Z"
                fill="#5B2B35"
              />
              <path
                d="M-1 8 C-1 -8 -2 -24 -5 -36"
                stroke="#7D434F"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />

              {/* Swaying Blossom Canopy */}
              <g className="sq-sway">
                <circle cx="-26" cy="-64" r="24" fill="#7D304A" />
                <circle cx="22" cy="-58" r="22" fill="#8E3D58" />
                <circle cx="0" cy="-76" r="28" fill="#A95872" />
                <circle cx="-18" cy="-52" r="20" fill="#C58A98" />
                <circle cx="15" cy="-46" r="18" fill="#D5A0AC" />
                <circle cx="-4" cy="-68" r="22" fill="#C58A98" />
                <circle cx="14" cy="-72" r="16" fill="#E8C7CB" />
                <circle cx="-24" cy="-68" r="4" fill="#FFFCF8" opacity="0.7" />
                <circle cx="6" cy="-84" r="3.5" fill="#FFFCF8" opacity="0.75" />
                <circle cx="24" cy="-54" r="3" fill="#FFFCF8" opacity="0.65" />
                <circle cx="-12" cy="-48" r="3.5" fill="#C39A55" opacity="0.75" />
              </g>
            </g>

            {/* Interactive Habit-Linked Plant Spots */}
            {habits.map((habit, index) => {
              const spot = PLANT_SPOTS[index % PLANT_SPOTS.length];
              return habit.completed ? (
                <BloomedPlant
                  key={habit.id}
                  type={spot.type}
                  x={spot.x}
                  y={spot.y}
                  reducedMotion={prefersReducedMotion}
                />
              ) : (
                <BabySprout key={habit.id} x={spot.x} y={spot.y} />
              );
            })}

            {/* Butterflies */}
            <g transform="translate(310, 152)">
              <g className="sq-butterfly-a">
                <g className="sq-wing-flap">
                  <ellipse cx="-4" cy="-2" rx="4.5" ry="3" fill="#C39A55" transform="rotate(-25 -4 -2)" />
                  <ellipse cx="4" cy="-2" rx="4.5" ry="3" fill="#D8B270" transform="rotate(25 4 -2)" />
                  <ellipse cx="-3" cy="2.5" rx="3" ry="2.2" fill="#C39A55" transform="rotate(20 -3 2.5)" />
                  <ellipse cx="3" cy="2.5" rx="3" ry="2.2" fill="#D8B270" transform="rotate(-20 3 2.5)" />
                </g>
                <line x1="0" y1="-3" x2="0" y2="4" stroke="#421525" strokeWidth="1.4" strokeLinecap="round" />
              </g>
            </g>

            <g transform="translate(448, 198)">
              <g className="sq-butterfly-b">
                <g className="sq-wing-flap">
                  <ellipse cx="-4" cy="-2" rx="4.2" ry="2.8" fill="#C58A98" transform="rotate(-25 -4 -2)" />
                  <ellipse cx="4" cy="-2" rx="4.2" ry="2.8" fill="#E8C7CB" transform="rotate(25 4 -2)" />
                  <ellipse cx="-3" cy="2.2" rx="2.8" ry="2" fill="#C58A98" transform="rotate(20 -3 2.2)" />
                  <ellipse cx="3" cy="2.2" rx="2.8" ry="2" fill="#E8C7CB" transform="rotate(-20 3 2.2)" />
                </g>
                <line x1="0" y1="-3" x2="0" y2="4" stroke="#421525" strokeWidth="1.4" strokeLinecap="round" />
              </g>
            </g>
          </g>
        </svg>

        {/* Floating "+10 Growth" & Celebration Overlay */}
        <RewardAnimation rewards={rewards} allCompleted={allCompleted} />
      </div>
    </section>
  );
}

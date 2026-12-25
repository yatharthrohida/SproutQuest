import { motion, useReducedMotion } from 'motion/react';
import { Sprout, Sparkles } from 'lucide-react';
import RewardAnimation from './RewardAnimation';

/**
 * GardenScene — The central illustrated isometric floating garden island.
 *
 * Asset Replacement Guide:
 * This component uses a cohesive, layered vector illustration as its built-in artwork.
 * To swap in custom transparent PNG/WebP artwork later (e.g., in `src/assets/garden/`):
 * 1. Replace the sky/island base `<g>` layers with `<img src={islandBaseImg} ... />`.
 * 2. Position individual plant/tree PNG/WebP layers over the isometric anchor coordinates
 *    defined in `PLANT_SPOTS` below, keeping the `<motion.g>` scale/opacity transitions.
 */

const PLANT_SPOTS = [
  { id: 'slot-0', x: 255, y: 272, type: 'sunflower', label: 'Sunlit Marigolds' },
  { id: 'slot-1', x: 472, y: 238, type: 'bellflower', label: 'Pondside Bluebells' },
  { id: 'slot-2', x: 356, y: 318, type: 'tulip', label: 'Coral Tulips' },
  { id: 'slot-3', x: 416, y: 275, type: 'daisy', label: 'Pathside Daisies' },
  { id: 'slot-4', x: 295, y: 222, type: 'mushroom', label: 'Woodland Patch' },
  { id: 'slot-5', x: 525, y: 272, type: 'clover', label: 'Lucky Clovers' },
];

function BabySprout({ x, y }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx="0" cy="4" rx="11" ry="5" fill="#7D5D42" opacity="0.55" />
      <path
        d="M0 3 C0 -3, 0 -6, 0 -10"
        stroke="#4D7C57"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M0 -8 C-6 -12, -10 -8, -5 -4 C-3 -2, -1 -4, 0 -8Z"
        fill="#86A789"
      />
      <path
        d="M0 -9 C6 -13, 10 -9, 5 -5 C3 -3, 1 -5, 0 -9Z"
        fill="#6D9773"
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
        <ellipse cx="0" cy="5" rx="16" ry="7" fill="#466A43" opacity="0.28" />

        {type === 'sunflower' && (
          <g>
            <path d="M-4 4 Q-6 -10 -4 -22" stroke="#3E6E49" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <path d="M4 4 Q7 -8 5 -16" stroke="#4D7C57" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M-5 -8 C-14 -12 -14 -4 -5 -3Z" fill="#6D9773" />
            <path d="M4 -5 C13 -9 13 -1 4 0Z" fill="#5D8766" />
            {/* Main golden bloom */}
            <g transform="translate(-4, -24)">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-8"
                  rx="3.4"
                  ry="6.5"
                  fill="#E9BD69"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle cx="0" cy="0" r="5" fill="#7A5C41" />
              <circle cx="-1" cy="-1" r="2" fill="#9A7553" />
            </g>
            {/* Smaller bloom */}
            <g transform="translate(6, -17) scale(0.72)">
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-7.5"
                  rx="3.2"
                  ry="6"
                  fill="#F3CE7E"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle cx="0" cy="0" r="4.5" fill="#7A5C41" />
            </g>
          </g>
        )}

        {type === 'bellflower' && (
          <g>
            <path d="M0 4 Q-4 -12 4 -24" stroke="#355E46" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <path d="M-2 -4 C-12 -10 -12 -1 -2 1Z" fill="#6D9773" />
            <path d="M1 -2 C11 -8 11 1 1 3Z" fill="#5D8766" />
            {/* Bell blossoms */}
            <path d="M4 -24 C-3 -22 -4 -14 0 -13 C4 -12 8 -18 4 -24Z" fill="#9BBCE0" />
            <path d="M1 -17 C-6 -15 -7 -8 -3 -7 C1 -6 5 -12 1 -17Z" fill="#B5CEEB" />
            <path d="M7 -19 C2 -17 1 -11 5 -10 C9 -9 11 -14 7 -19Z" fill="#84AAD6" />
          </g>
        )}

        {type === 'tulip' && (
          <g>
            <path d="M-5 4 Q-6 -10 -5 -20" stroke="#355E46" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <path d="M5 4 Q6 -8 5 -17" stroke="#4D7C57" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M-5 2 C-13 -8 -11 -16 -5 -6Z" fill="#5D8766" />
            <path d="M5 2 C13 -8 11 -15 5 -5Z" fill="#6D9773" />
            {/* Coral-pink tulips */}
            <path d="M-11 -20 C-11 -29 -5 -31 -5 -25 C-5 -31 1 -29 1 -20 C1 -15 -11 -15 -11 -20Z" fill="#E48F96" />
            <path d="M0 -17 C0 -25 5 -27 5 -21 C5 -27 10 -25 10 -17 C10 -13 0 -13 0 -17Z" fill="#E8B4B8" />
          </g>
        )}

        {type === 'daisy' && (
          <g>
            <path d="M-4 4 L-4 -17" stroke="#4D7C57" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M6 4 L7 -13" stroke="#4D7C57" strokeWidth="2" strokeLinecap="round" />
            <ellipse cx="-8" cy="-3" rx="6" ry="3" fill="#6D9773" transform="rotate(-20 -8 -3)" />
            <ellipse cx="9" cy="-2" rx="5.5" ry="2.8" fill="#5D8766" transform="rotate(18 9 -2)" />
            <g transform="translate(-4, -18)">
              {[0, 51, 102, 153, 204, 255, 306].map((deg) => (
                <ellipse key={deg} cx="0" cy="-6" rx="2.6" ry="5" fill="#FFFCF5" transform={`rotate(${deg})`} />
              ))}
              <circle cx="0" cy="0" r="3.8" fill="#E9BD69" />
            </g>
            <g transform="translate(7, -14) scale(0.8)">
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <ellipse key={deg} cx="0" cy="-6" rx="2.6" ry="5" fill="#F8D5D8" transform={`rotate(${deg})`} />
              ))}
              <circle cx="0" cy="0" r="3.8" fill="#E9BD69" />
            </g>
          </g>
        )}

        {type === 'mushroom' && (
          <g>
            {/* Cozy toadstools + fern */}
            <path d="M-8 3 C-14 -8 -8 -16 -3 -4Z" fill="#5D8766" />
            <rect x="-2" y="-10" width="6" height="13" rx="3" fill="#F5EBD8" />
            <path d="M-11 -9 C-11 -20 13 -20 13 -9 Z" fill="#D9827C" />
            <circle cx="-3" cy="-14" r="2" fill="#FFFCF5" />
            <circle cx="5" cy="-12" r="1.6" fill="#FFFCF5" />
            <rect x="8" y="-5" width="4" height="8" rx="2" fill="#F5EBD8" />
            <path d="M4 -4 C4 -11 16 -11 16 -4 Z" fill="#E8B4B8" />
          </g>
        )}

        {type === 'clover' && (
          <g>
            <circle cx="-6" cy="-6" r="5" fill="#6D9773" />
            <circle cx="0" cy="-10" r="5" fill="#86A789" />
            <circle cx="6" cy="-6" r="5" fill="#5D8766" />
            <circle cx="0" cy="-4" r="3" fill="#E9BD69" />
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
          ? 'border-[#E9BD69] bg-gradient-to-b from-[#FAF3DC] via-[#F7EFE0] to-[#EEF2E4]'
          : 'border-[#E5DEC9] bg-gradient-to-b from-[#EEF4EC] via-[#F6F3E8] to-[#EAEFE3]'
      }`}
    >
      {/* Top HUD Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 pt-4 sm:px-5 sm:pt-5">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFCF5]/95 border border-[#E5DEC9] text-[#355E46] font-display font-bold text-xs sm:text-sm shadow-xs">
            <Sprout className="w-3.5 h-3.5 text-[#355E46]" />
            <span>
              {completedCount}/{totalCount} Bloomed
            </span>
          </span>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDF3DC] border border-[#E9BD69]/60 text-[#7A5C41] font-display font-extrabold text-xs sm:text-sm shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#D59D3B]" />
            <span>{growthPoints} Growth</span>
          </span>
        </div>

        {statusMessage && (
          <p className="text-xs sm:text-sm font-display font-bold text-[#355E46] bg-[#FFFCF5]/90 px-3 py-1 rounded-full border border-[#DCE7DA]">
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
              <stop offset="0%" stopColor={allCompleted ? '#FBE3A4' : '#FFF7DF'} stopOpacity="0.85" />
              <stop offset="65%" stopColor="#F6F3E8" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#F6F3E8" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="grassTop" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={allCompleted ? '#9AC588' : '#8EB97D'} />
              <stop offset="55%" stopColor="#7DA86E" />
              <stop offset="100%" stopColor="#6D975F" />
            </linearGradient>
            <linearGradient id="soilLeft" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#B89270" />
              <stop offset="55%" stopColor="#9A7656" />
              <stop offset="100%" stopColor="#7D5D42" />
            </linearGradient>
            <linearGradient id="soilRight" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#9F7B5B" />
              <stop offset="55%" stopColor="#826043" />
              <stop offset="100%" stopColor="#654932" />
            </linearGradient>
            <linearGradient id="pondWater" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A6DAE0" />
              <stop offset="100%" stopColor="#74B7C2" />
            </linearGradient>
          </defs>

          {/* Ambient Sun Halo */}
          <circle cx="360" cy="185" r="220" fill="url(#sunGlow)" />

          {/* Soft Pastel Clouds */}
          <g opacity="0.72" className="sq-float-slow">
            <path
              d="M95 92 C95 82 108 76 118 81 C124 70 143 70 149 82 C160 80 170 88 167 98 L98 98 C94 98 95 95 95 92Z"
              fill="#FFFCF5"
            />
            <path
              d="M545 78 C545 69 556 64 565 68 C572 58 590 59 596 70 C607 69 615 77 612 85 L548 85 C544 85 545 81 545 78Z"
              fill="#FFFCF5"
            />
          </g>

          {/* Floating Ambient Particles */}
          <g className="sq-particle">
            <circle cx="150" cy="155" r="3" fill="#E9BD69" opacity="0.65" />
            <circle cx="580" cy="145" r="3.5" fill="#E8B4B8" opacity="0.7" />
            <circle cx="210" cy="105" r="2.5" fill="#86A789" opacity="0.6" />
            <circle cx="515" cy="102" r="2.5" fill="#E9BD69" opacity="0.65" />
            {allCompleted && (
              <>
                <circle cx="310" cy="82" r="3.2" fill="#E9BD69" opacity="0.85" />
                <circle cx="440" cy="96" r="3" fill="#E8B4B8" opacity="0.85" />
                <circle cx="245" cy="140" r="2.5" fill="#E9BD69" opacity="0.8" />
              </>
            )}
          </g>

          {/* Floating Island Group */}
          <g className="sq-float-slow">
            {/* Soft Drop Shadow */}
            <ellipse cx="360" cy="402" rx="175" ry="22" fill="#355E46" opacity="0.11" />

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
              stroke="#6E5038"
              strokeWidth="3"
              fill="none"
              opacity="0.35"
            />
            <ellipse cx="245" cy="316" rx="8" ry="4.5" fill="#8C6E54" opacity="0.65" />
            <ellipse cx="305" cy="348" rx="6" ry="3.5" fill="#C2A386" opacity="0.5" />
            <ellipse cx="435" cy="338" rx="7.5" ry="4" fill="#634832" opacity="0.55" />
            <ellipse cx="495" cy="304" rx="5.5" ry="3" fill="#7D5E45" opacity="0.6" />

            {/* Dangling Roots */}
            <path d="M275 352 Q272 367 278 376" stroke="#7A5C41" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M360 385 Q358 397 363 403" stroke="#654932" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M442 354 Q446 368 441 376" stroke="#654932" strokeWidth="2.2" fill="none" strokeLinecap="round" />

            {/* Grass Lip / Overhang */}
            <path
              d="M140 248 L360 352 L580 248 L580 258 L360 364 L140 258 Z"
              fill="#5A8350"
            />

            {/* Isometric Grass Top Surface */}
            <path
              d="M140 248 L360 144 L580 248 L360 352 Z"
              fill="url(#grassTop)"
              stroke="#658E58"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            {/* Subtle Sunlit Grass Patches */}
            <ellipse cx="305" cy="235" rx="68" ry="28" fill="#A1CB8F" opacity="0.35" />
            <ellipse cx="425" cy="255" rx="52" ry="22" fill="#94C082" opacity="0.3" />

            {/* Wooden Fence (Back-Left Edge) */}
            <g stroke="#8A6445" strokeLinecap="round">
              {/* Fence rails */}
              <line x1="205" y1="210" x2="335" y2="148" stroke="#B68B67" strokeWidth="3.5" />
              <line x1="205" y1="220" x2="335" y2="158" stroke="#9E7654" strokeWidth="3.5" />
              {/* Fence posts */}
              {[
                [206, 204],
                [238, 189],
                [270, 173],
                [302, 158],
                [334, 143],
              ].map(([px, py], idx) => (
                <g key={idx}>
                  <line x1={px} y1={py} x2={px} y2={py + 22} stroke="#7A5C41" strokeWidth="5" />
                  <circle cx={px} cy={py} r="2.6" fill="#C79F7B" stroke="none" />
                </g>
              ))}
            </g>

            {/* Stone Walking Path */}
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
                    fill="#B9AE96"
                  />
                  <ellipse
                    cx={stone.cx}
                    cy={stone.cy}
                    rx={stone.rx}
                    ry={stone.ry}
                    fill="#ECE4D0"
                  />
                </g>
              ))}
            </g>

            {/* Small Pond (Right Quadrant) */}
            <g transform="translate(465, 222)">
              {/* Earthy pond rim */}
              <ellipse cx="0" cy="3" rx="48" ry="23" fill="#638A57" />
              <ellipse cx="0" cy="1" rx="44" ry="20" fill="url(#pondWater)" stroke="#C7DFD7" strokeWidth="2" />
              {/* Pond ripples */}
              <ellipse
                cx="-6"
                cy="0"
                rx="16"
                ry="7"
                fill="none"
                stroke="#FFFCF5"
                strokeWidth="1.4"
                className="sq-ripple"
              />
              <ellipse
                cx="8"
                cy="3"
                rx="12"
                ry="5"
                fill="none"
                stroke="#FFFCF5"
                strokeWidth="1.2"
                className="sq-ripple-delayed"
              />
              {/* Lily pad & tiny blossom */}
              <path
                d="M16 -2 C22 -5 28 -2 26 3 C24 6 16 6 14 2 L20 1 Z"
                fill="#5E9464"
              />
              <circle cx="21" cy="-1" r="2.8" fill="#E8B4B8" />
            </g>

            {/* Decorative Rocks & Foliage Bushes */}
            <g>
              {/* Back-right bush */}
              <circle cx="430" cy="176" r="14" fill="#4E7B57" />
              <circle cx="445" cy="180" r="12" fill="#64916B" />
              <circle cx="420" cy="182" r="10" fill="#3D6847" />
              {/* Smooth stones near pond */}
              <ellipse cx="515" cy="242" rx="11" ry="6.5" fill="#9E9B90" />
              <ellipse cx="513" cy="240" rx="9" ry="5" fill="#BAB6AA" />
              <ellipse cx="422" cy="246" rx="7.5" ry="4.5" fill="#A6A297" />
              {/* Left edge bush */}
              <circle cx="195" cy="248" r="12" fill="#4D7A56" />
              <circle cx="208" cy="252" r="10" fill="#6D9773" />
            </g>

            {/* Cherry Blossom Tree (Focal Point) */}
            <g transform="translate(262, 186)">
              {/* Tree ground shadow */}
              <ellipse cx="4" cy="12" rx="34" ry="13" fill="#4A7045" opacity="0.28" />
              {/* Trunk & Branches */}
              <path
                d="M-5 12 C-4 -6 -6 -22 -10 -36 C-16 -46 -26 -54 -34 -58 L-28 -62 C-18 -57 -10 -48 -4 -39 C0 -52 6 -64 16 -72 L21 -67 C13 -59 8 -48 5 -35 C12 -32 22 -34 28 -39 L31 -34 C22 -27 12 -25 5 -26 C4 -10 6 4 8 12 Z"
                fill="#7A5C41"
              />
              {/* Bark highlight */}
              <path
                d="M-1 8 C-1 -8 -2 -24 -5 -36"
                stroke="#9C7858"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />

              {/* Swaying Blossom Canopy */}
              <g className="sq-sway">
                <circle cx="-26" cy="-64" r="24" fill="#DF9FA5" />
                <circle cx="22" cy="-58" r="22" fill="#DF9FA5" />
                <circle cx="0" cy="-76" r="28" fill="#E8B4B8" />
                <circle cx="-18" cy="-52" r="20" fill="#E8B4B8" />
                <circle cx="15" cy="-46" r="18" fill="#F2C8CC" />
                <circle cx="-4" cy="-68" r="22" fill="#F4D0D3" />
                <circle cx="14" cy="-72" r="16" fill="#F7DCE0" />
                {/* Blossom petal accents */}
                <circle cx="-24" cy="-68" r="4" fill="#FFFCF5" opacity="0.7" />
                <circle cx="6" cy="-84" r="3.5" fill="#FFFCF5" opacity="0.75" />
                <circle cx="24" cy="-54" r="3" fill="#FFFCF5" opacity="0.65" />
                <circle cx="-12" cy="-48" r="3.5" fill="#E9BD69" opacity="0.45" />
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
                  <ellipse cx="-4" cy="-2" rx="4.5" ry="3" fill="#E9BD69" transform="rotate(-25 -4 -2)" />
                  <ellipse cx="4" cy="-2" rx="4.5" ry="3" fill="#F3D08A" transform="rotate(25 4 -2)" />
                  <ellipse cx="-3" cy="2.5" rx="3" ry="2.2" fill="#E9BD69" transform="rotate(20 -3 2.5)" />
                  <ellipse cx="3" cy="2.5" rx="3" ry="2.2" fill="#F3D08A" transform="rotate(-20 3 2.5)" />
                </g>
                <line x1="0" y1="-3" x2="0" y2="4" stroke="#5E4632" strokeWidth="1.4" strokeLinecap="round" />
              </g>
            </g>

            <g transform="translate(448, 198)">
              <g className="sq-butterfly-b">
                <g className="sq-wing-flap">
                  <ellipse cx="-4" cy="-2" rx="4.2" ry="2.8" fill="#E8B4B8" transform="rotate(-25 -4 -2)" />
                  <ellipse cx="4" cy="-2" rx="4.2" ry="2.8" fill="#F4CDD0" transform="rotate(25 4 -2)" />
                  <ellipse cx="-3" cy="2.2" rx="2.8" ry="2" fill="#E8B4B8" transform="rotate(20 -3 2.2)" />
                  <ellipse cx="3" cy="2.2" rx="2.8" ry="2" fill="#F4CDD0" transform="rotate(-20 3 2.2)" />
                </g>
                <line x1="0" y1="-3" x2="0" y2="4" stroke="#5E4632" strokeWidth="1.4" strokeLinecap="round" />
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

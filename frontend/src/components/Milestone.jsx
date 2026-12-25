const CAPS = { yellow: 'bg-highway', green: 'bg-board', orange: 'bg-custom', black: 'bg-ink' };
const SIZES = {
  sm: { stone: 'w-12', cap: 'h-4', body: 'pb-1.5 pt-1', number: 'text-xl', unit: 'text-xs' },
  md: { stone: 'w-20', cap: 'h-7', body: 'pb-3 pt-2', number: 'text-4xl', unit: 'text-base' },
  lg: { stone: 'w-60 lg:w-72', cap: 'h-24 lg:h-28', body: 'min-h-[13rem] px-4 pb-10 pt-6', number: 'text-8xl', unit: 'text-2xl' },
};

/** A kilometre stone, as on Indian highways: a coloured cap over a white face. */
export default function Milestone({ number, unit, name, cap = 'yellow', size = 'sm', className = '' }) {
  const s = SIZES[size];
  return (
    <div className={`${s.stone} shrink-0 overflow-hidden rounded-t-full border-2 border-ink bg-white text-center ${className}`}>
      <div className={`${s.cap} ${CAPS[cap]} border-b-2 border-ink`} />
      <div className={`${s.body} leading-none`}>
        {name && <p className="mb-3 line-clamp-2 break-words text-3xl font-bold leading-tight [font-stretch:80%]">{name}</p>}
        <p className={`${s.number} font-extrabold tabular-nums`}>{number}</p>
        {unit && <p className={`${s.unit} mt-1 font-semibold`}>{unit}</p>}
      </div>
    </div>
  );
}

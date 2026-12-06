import { formatINR } from '../utils/formatters.js';

const ROW_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function getSeatTier(rowIdx) {
  if (rowIdx <= 1) return 'VIP';
  if (rowIdx <= 4) return 'Gold';
  return 'Silver';
}

export default function SeatMap({
  rows = 8,
  cols = 10,
  seatPricing = { vip: 1500, gold: 1000, silver: 500 },
  bookedSeats = [],
  selectedSeats = [],
  onToggleSeat,
  disabled = false,
}) {
  const bookedSet = new Set(bookedSeats);
  const selectedSet = new Set(selectedSeats);
  const aisleAfter = Math.floor(cols / 2);

  const tierGroups = [
    { tier: 'VIP', label: 'VIP Front Rows (A–B)', price: seatPricing.vip, badge: 'bg-amber-500/15 text-amber-700 border-amber-300' },
    { tier: 'Gold', label: 'Gold Prime Rows (C–E)', price: seatPricing.gold, badge: 'bg-rose-500/15 text-rose-700 border-rose-300' },
    { tier: 'Silver', label: `Silver Classic Rows (F–${ROW_LETTERS[rows - 1]})`, price: seatPricing.silver, badge: 'bg-slate-200/70 text-slate-700 border-slate-300' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Select Your Seats</h2>
          <p className="text-xs text-slate-500">
            Click available seats to select up to 8 tickets per booking.
          </p>
        </div>

        {/* Tier price legend */}
        <div className="flex flex-wrap gap-2">
          {tierGroups.map((t) => (
            <span
              key={t.tier}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${t.badge}`}
            >
              {t.tier}: {formatINR(t.price)}
            </span>
          ))}
        </div>
      </div>

      {/* Curved Stage / Screen Arc */}
      <div className="mb-8 flex flex-col items-center">
        <div className="w-4/5 max-w-md h-3 rounded-t-full bg-gradient-to-r from-slate-700 via-rose-500 to-slate-700 shadow-lg shadow-rose-500/20" />
        <span className="mt-1.5 text-[11px] font-bold tracking-[0.25em] uppercase text-slate-400">
          Stage / Screen This Way
        </span>
      </div>

      {/* Seat Grid */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[460px] flex flex-col items-center gap-2.5">
          {Array.from({ length: rows }).map((_, rowIdx) => {
            const rowChar = ROW_LETTERS[rowIdx];
            const tier = getSeatTier(rowIdx);
            const tierPrice =
              tier === 'VIP'
                ? seatPricing.vip
                : tier === 'Gold'
                ? seatPricing.gold
                : seatPricing.silver;

            return (
              <div key={rowChar} className="flex items-center gap-2">
                <span className="w-6 text-xs font-bold text-slate-400 text-right">
                  {rowChar}
                </span>

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: cols }).map((__, colIdx) => {
                    const seatNum = colIdx + 1;
                    const seatId = `${rowChar}${seatNum}`;
                    const isBooked = bookedSet.has(seatId);
                    const isSelected = selectedSet.has(seatId);

                    let seatClasses =
                      'w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-[11px] font-bold flex items-center justify-center transition-all border ';

                    if (isBooked) {
                      seatClasses +=
                        'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed line-through';
                    } else if (isSelected) {
                      seatClasses +=
                        'bg-rose-600 border-rose-700 text-white shadow-md shadow-rose-600/30 scale-105';
                    } else if (tier === 'VIP') {
                      seatClasses +=
                        'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100 hover:border-amber-500';
                    } else if (tier === 'Gold') {
                      seatClasses +=
                        'bg-rose-50/70 border-rose-200 text-rose-800 hover:bg-rose-100 hover:border-rose-400';
                    } else {
                      seatClasses +=
                        'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100 hover:border-slate-500';
                    }

                    return (
                      <div key={seatId} className="flex items-center">
                        <button
                          type="button"
                          disabled={disabled || isBooked}
                          onClick={() => onToggleSeat(seatId, tier, tierPrice)}
                          title={
                            isBooked
                              ? `${seatId} • Already Booked`
                              : `${seatId} • ${tier} (${formatINR(tierPrice)})`
                          }
                          className={seatClasses}
                        >
                          {seatNum}
                        </button>
                        {seatNum === aisleAfter && <div className="w-5 sm:w-7" />}
                      </div>
                    );
                  })}
                </div>

                <span className="w-6 text-xs font-bold text-slate-400 text-left">
                  {rowChar}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Status Legend */}
      <div className="mt-7 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-slate-50 border border-slate-300 inline-block" />
          Available
        </div>
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-rose-600 border border-rose-700 inline-block" />
          Selected
        </div>
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-slate-200 border border-slate-300 inline-block" />
          Booked
        </div>
      </div>
    </div>
  );
}

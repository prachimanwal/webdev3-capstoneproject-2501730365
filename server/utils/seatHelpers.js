import crypto from 'crypto';

const ROW_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const MAX_SEATS_PER_BOOKING = 8;

/**
 * Determine seat tier from zero-based row index.
 * Rows A-B -> VIP, Rows C-E -> Gold, remaining rows -> Silver.
 */
export function getTierForRowIndex(rowIndex) {
  if (rowIndex <= 1) return 'VIP';
  if (rowIndex <= 4) return 'Gold';
  return 'Silver';
}

export function getPriceForTier(tier, seatPricing) {
  if (tier === 'VIP') return Number(seatPricing.vip);
  if (tier === 'Gold') return Number(seatPricing.gold);
  return Number(seatPricing.silver);
}

/**
 * Validates requested seat IDs against the event's row/col layout and computes pricing.
 * Rejects duplicates, malformed IDs, out-of-bounds seats, and > 8 seats.
 */
export function parseAndValidateSeats(seatIds, event) {
  if (!Array.isArray(seatIds) || seatIds.length === 0) {
    return { valid: false, message: 'Please select at least 1 seat to book' };
  }
  if (seatIds.length > MAX_SEATS_PER_BOOKING) {
    return {
      valid: false,
      message: `You can book at most ${MAX_SEATS_PER_BOOKING} seats in a single transaction`,
    };
  }

  const normalized = seatIds.map((s) => String(s).trim().toUpperCase());
  const uniqueSet = new Set(normalized);
  if (uniqueSet.size !== normalized.length) {
    return { valid: false, message: 'Duplicate seat IDs detected in selection' };
  }

  const rows = Number(event.rows) || 8;
  const cols = Number(event.cols) || 10;
  const parsedSeats = [];
  let subtotal = 0;

  for (const seatId of normalized) {
    const match = /^([A-Z])(\d{1,2})$/.exec(seatId);
    if (!match) {
      return { valid: false, message: `Invalid seat format: ${seatId}` };
    }

    const rowChar = match[1];
    const colNum = Number(match[2]);
    const rowIndex = ROW_LETTERS.indexOf(rowChar);

    if (rowIndex < 0 || rowIndex >= rows || colNum < 1 || colNum > cols) {
      return {
        valid: false,
        message: `Seat ${seatId} is outside the venue layout (${rows} rows x ${cols} cols)`,
      };
    }

    const tier = getTierForRowIndex(rowIndex);
    const price = getPriceForTier(tier, event.seatPricing);
    parsedSeats.push({ seatId, tier, price });
    subtotal += price;
  }

  return {
    valid: true,
    seatIds: normalized,
    seats: parsedSeats,
    subtotal,
  };
}

export function calculateConvenienceFee(subtotal) {
  return Math.round(subtotal * 0.05);
}

export function generateBookingCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `STP-${suffix}`;
}

export const PROMO_CODES = {
  WELCOME10: {
    code: 'WELCOME10',
    type: 'percent',
    value: 10,
    maxDiscount: 300,
    minSubtotal: 300,
    description: '10% off up to ₹300 on orders ₹300+',
  },
  STAGE20: {
    code: 'STAGE20',
    type: 'percent',
    value: 20,
    maxDiscount: 600,
    minSubtotal: 800,
    description: '20% off up to ₹600 on orders ₹800+',
  },
  STUDENT150: {
    code: 'STUDENT150',
    type: 'flat',
    value: 150,
    maxDiscount: 150,
    minSubtotal: 500,
    description: 'Flat ₹150 off on orders ₹500+',
  },
};

export function applyPromoCode(rawCode, subtotal) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) {
    return {
      valid: true,
      code: '',
      discountAmount: 0,
      description: '',
      message: 'No promo code applied',
    };
  }

  const promo = PROMO_CODES[code];
  if (!promo) {
    return {
      valid: false,
      code,
      discountAmount: 0,
      description: '',
      message: `Promo code "${code}" is invalid or expired`,
    };
  }

  if (subtotal < promo.minSubtotal) {
    return {
      valid: false,
      code,
      discountAmount: 0,
      description: promo.description,
      message: `Minimum ticket subtotal of ₹${promo.minSubtotal} required for ${code}`,
    };
  }

  let discountAmount = 0;
  if (promo.type === 'percent') {
    discountAmount = Math.min(
      Math.round((subtotal * promo.value) / 100),
      promo.maxDiscount
    );
  } else {
    discountAmount = Math.min(promo.value, subtotal);
  }

  return {
    valid: true,
    code,
    discountAmount,
    description: promo.description,
    message: `Promo ${code} applied! You save ₹${discountAmount}`,
  };
}

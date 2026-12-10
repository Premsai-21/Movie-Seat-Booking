export const defaultPaymentOffers = [
  {
    code: 'FIRST50',
    title: 'Flat ₹50 Off',
    description: 'Save ₹50 on orders of ₹150 or more.',
    discountType: 'flat',
    value: 50,
    minSubtotal: 150,
    minSeats: 1,
    active: true,
  },
  {
    code: 'TELUGU20',
    title: '20% Off Telugu Hits',
    description: '20% off up to ₹120 on any Telugu film.',
    discountType: 'percent_telugu',
    value: 20,
    maxDiscount: 120,
    minSubtotal: 0,
    minSeats: 1,
    active: true,
  },
  {
    code: 'GROUP100',
    title: '₹100 Group Saver',
    description: 'Book 2 or more tickets and get ₹100 instant off.',
    discountType: 'flat_group',
    value: 100,
    minSubtotal: 0,
    minSeats: 2,
    active: true,
  },
  {
    code: 'UPIFREE',
    title: 'Zero Fee on UPI',
    description: '100% off convenience fee when paying via UPI.',
    discountType: 'upi_fee',
    value: 100,
    minSubtotal: 0,
    minSeats: 1,
    requiresMethod: 'upi',
    active: true,
  },
]

export function evaluateOfferDiscount(
  offer,
  subtotal,
  fee,
  seatCount,
  movie,
  method,
) {
  if (!offer || offer.active === false) return 0
  if (seatCount < (offer.minSeats || 1)) return 0
  if (subtotal < (offer.minSubtotal || 0)) return 0

  switch (offer.discountType) {
    case 'flat':
    case 'flat_group':
      return Math.min(subtotal, Number(offer.value) || 0)
    case 'percent':
      return Math.min(
        offer.maxDiscount || subtotal,
        Math.round((subtotal * (Number(offer.value) || 0)) / 100),
      )
    case 'percent_telugu': {
      const hasTelugu = (movie?.language || '').toLowerCase().includes('telugu')
      if (!hasTelugu) return 0
      return Math.min(
        offer.maxDiscount || 120,
        Math.round((subtotal * (Number(offer.value) || 0)) / 100),
      )
    }
    case 'upi_fee':
      return method === 'upi' ? fee : 0
    default:
      return 0
  }
}

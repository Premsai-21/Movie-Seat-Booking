export const paymentOffers = [
  {
    code: 'FIRST50',
    title: 'Flat ₹50 Off',
    description: 'Save ₹50 on orders of ₹150 or more.',
    minSubtotal: 150,
    minSeats: 1,
    computeDiscount: (subtotal) => (subtotal >= 150 ? 50 : 0),
  },
  {
    code: 'TELUGU20',
    title: '20% Off Telugu Hits',
    description: '20% off up to ₹120 on any Telugu film.',
    minSubtotal: 0,
    minSeats: 1,
    computeDiscount: (subtotal, _fee, _seats, movie) => {
      if (!movie?.language?.toLowerCase().includes('telugu')) return 0
      return Math.min(120, Math.round(subtotal * 0.2))
    },
  },
  {
    code: 'GROUP100',
    title: '₹100 Group Saver',
    description: 'Book 2 or more tickets and get ₹100 instant off.',
    minSubtotal: 0,
    minSeats: 2,
    computeDiscount: (_subtotal, _fee, seatCount) => (seatCount >= 2 ? 100 : 0),
  },
  {
    code: 'UPIFREE',
    title: 'Zero Fee on UPI',
    description: '100% off convenience fee when paying via UPI.',
    minSubtotal: 0,
    minSeats: 1,
    requiresMethod: 'upi',
    computeDiscount: (_subtotal, fee, _seats, _movie, method) =>
      method === 'upi' ? fee : 0,
  },
]

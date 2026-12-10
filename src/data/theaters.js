export const citiesList = [
  {
    city: 'Hyderabad',
    theaters: [
      { id: 'hyd-amb', name: 'AMB Cinemas', area: 'Gachibowli', screen: 'Screen 1 • Laser' },
      { id: 'hyd-prasads', name: 'Prasads Multiplex', area: 'Necklace Road', screen: 'PCX Screen' },
      { id: 'hyd-aaa', name: 'AAA Cinemas', area: 'Ameerpet', screen: 'Audi 2 • Atmos' },
      { id: 'hyd-pvr', name: 'PVR Nexus Mall', area: 'Kukatpally', screen: 'IMAX Screen' },
    ],
  },
  {
    city: 'Vijayawada',
    theaters: [
      { id: 'vja-inox', name: 'INOX Trendset Mall', area: 'MG Road', screen: 'Insignia • Screen 1' },
      { id: 'vja-pvp', name: 'PVR Ripples PVP', area: 'Labbipet', screen: 'Dolby 7.1' },
      { id: 'vja-lepl', name: 'INOX LEPL Centro', area: 'Patamata', screen: 'Screen 3' },
    ],
  },
  {
    city: 'Bengaluru',
    theaters: [
      { id: 'blr-orion', name: 'PVR Orion Mall', area: 'Rajajinagar', screen: 'IMAX Laser' },
      { id: 'blr-garuda', name: 'INOX Garuda Mall', area: 'MG Road', screen: 'Screen 2' },
      { id: 'blr-cinepolis', name: 'Cinepolis Royal', area: 'Bannerghatta', screen: 'VIP Lounge' },
    ],
  },
  {
    city: 'Chennai',
    theaters: [
      { id: 'chn-sathyam', name: 'PVR Sathyam Cinemas', area: 'Royapettah', screen: 'Main Screen' },
      { id: 'chn-palazzo', name: 'PVR Palazzo Nexus', area: 'Vadapalani', screen: 'IMAX Screen' },
      { id: 'chn-ags', name: 'AGS Cinemas', area: 'T. Nagar', screen: 'Audi 1 • Atmos' },
    ],
  },
  {
    city: 'Mumbai',
    theaters: [
      { id: 'bom-icon', name: 'PVR ICON Phoenix', area: 'Lower Parel', screen: 'IMAX Laser' },
      { id: 'bom-inox', name: 'INOX Megaplex', area: 'Malad West', screen: 'Insignia' },
      { id: 'bom-cinepolis', name: 'Cinepolis Fun Republic', area: 'Andheri West', screen: 'Screen 4' },
    ],
  },
]

export function getTheatersForCity(cityName) {
  return (
    citiesList.find((c) => c.city === cityName)?.theaters ||
    citiesList[0].theaters
  )
}

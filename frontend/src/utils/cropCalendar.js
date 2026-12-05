// General seasonal guidance for common Bihar crops (month numbers 1-12). Static reference text, NOT satellite data.
// Exact varieties and dates vary by district and year: always confirm with your local KVK / Bihar Agricultural University / block agriculture office.
export const CROPS = [
  { name: 'Paddy (kharif)', sow: [6, 7], harvest: [10, 11], note: 'Raise nursery in late May–June; transplant in late June–July when monsoon water is available. Keep fields drainable in flood-prone areas.' },
  { name: 'Maize', sow: [6, 7, 10, 11], harvest: [9, 10, 3, 4], note: 'Grown in kharif and rabi seasons. Avoid waterlogging, especially at seedling stage.' },
  { name: 'Wheat', sow: [11], harvest: [3, 4], note: 'Timely sowing is generally in November; late sowing reduces yield and heat at grain filling can hurt it.' },
  { name: 'Arhar (pigeon pea)', sow: [6, 7], harvest: [12, 1, 2, 3], note: 'Needs well-drained land; waterlogged plots often fail.' },
  { name: 'Masoor (lentil)', sow: [10, 11], harvest: [2, 3], note: 'Rabi pulse suited to residual soil moisture after kharif.' },
  { name: 'Mustard', sow: [10, 11], harvest: [2, 3], note: 'Rabi oilseed; sow after the monsoon withdraws and fields are workable.' },
  { name: 'Sugarcane (spring planting)', sow: [2, 3], harvest: [11, 12, 1, 2, 3], note: 'Plant in Feb–March; ensure irrigation availability during hot, dry months.' },
  { name: 'Moong (summer)', sow: [3, 4], harvest: [5, 6], note: 'Short-duration zaid crop between rabi harvest and monsoon.' },
]
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

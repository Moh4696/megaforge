/* MEGAFORGE catalogue + chapter data.
   PLACEHOLDERS: prices, heights, step counts and stock numbers are sample values for the
   client to replace with real product data. Everything the page shows comes from here. */
window.MF = {
  chapters: [
    {
      key: 'optimus', no: '01', name: 'OPTIMUS PRIME', cls: 'LEADER CLASS', steps: 34,
      bg: '#E0883B', ink: '#16152a', box: '#151936', band: '#EE1C47', accent: '#FFC803',
      art: 'assets/img/optimus.webp', vehicle: 'assets/img/optimus-v.webp',
      video: 'assets/vid/optimus.mp4', videoM: 'assets/vid/optimus-m.mp4',
      stepNames: ['Helmet folds down', 'Shoulders swing out', 'Chest becomes the grille', 'Wheels and stacks lock', 'Truck mode'],
      artPos: '62% 30%'
    },
    {
      key: 'bumblebee', no: '02', name: 'BUMBLEBEE', cls: 'DELUXE CLASS', steps: 18,
      bg: '#FFC803', ink: '#1d1606', box: '#151936', band: '#EE1C47', accent: '#2FE6D8',
      art: 'assets/img/bumblebee.webp', vehicle: 'assets/img/bumblebee-v.webp',
      video: 'assets/vid/bumblebee.mp4', videoM: 'assets/vid/bumblebee-m.mp4',
      stepNames: ['Helmet plates split', 'Shoulders open', 'Hood rises from the chest', 'Doors and wheels lock', 'Car mode'],
      artPos: '55% 28%'
    },
    {
      key: 'midnight', no: '03', name: 'OPTIMUS PRIME', cls: 'MIDNIGHT EDITION', steps: 41,
      bg: '#652831', ink: '#f4efe4', box: '#0f1226', band: '#EE1C47', accent: '#2FE6D8',
      art: 'assets/img/midnight.webp', vehicle: 'assets/img/midnight-v.webp',
      video: 'assets/vid/midnight.mp4', videoM: 'assets/vid/midnight-m.mp4',
      stepNames: ['Armor releases', 'Every part, laid out', 'Frame folds flat', 'Cab locks together', 'Truck mode'],
      artPos: '55% 45%',
      /* numbered part tags shown while the figure is spread out (positions in % of the window) */
      /* x/y place the centre of each tag; calibrated on the spread frame at 5.5 s of the 10.75 s clip */
      parts: [
        { n: '01', label: 'Helmet', x: 54, y: 16 },
        { n: '02', label: 'Chest plate', x: 52, y: 36 },
        { n: '03', label: 'Shoulder block', x: 24, y: 30 },
        { n: '04', label: 'Fist', x: 17, y: 62 },
        { n: '05', label: 'Leg and wheel', x: 66, y: 84 }
      ],
      partsAt: [0.345, 0.565],
      /* clip progress at which each step lights up (the other two chapters use the default in site.js) */
      stepAt: [0.001, 0.31, 0.58, 0.72, 0.9]
    }
  ],
  products: [
    { sku: 'optimus',   name: 'Optimus Prime',  cls: 'Leader class',  price: 64, robot: 'assets/img/optimus.webp',   vehicle: 'assets/img/optimus-v.webp',   bg: '#E0883B', alt: 'Cab-over truck', height: '19 cm', steps: 34 },
    { sku: 'bumblebee', name: 'Bumblebee',      cls: 'Deluxe class',  price: 29, robot: 'assets/img/bumblebee.webp', vehicle: 'assets/img/bumblebee-v.webp', bg: '#FFC803', alt: 'Compact car',    height: '13 cm', steps: 18 },
    { sku: 'midnight',  name: 'Optimus Prime',  cls: 'Midnight edition', price: 89, robot: 'assets/img/midnight.webp', vehicle: 'assets/img/midnight-v.webp', bg: '#652831', alt: 'Cab-over truck', height: '21 cm', steps: 41 },
    { sku: 'print',     name: 'Series 01 print', cls: 'A2 art print', price: 25, robot: 'assets/img/poster.webp',    vehicle: 'assets/img/poster.webp',      bg: '#EE1C47', alt: 'Numbered, 500 only', height: '42 x 59 cm', steps: 0 }
  ]
};

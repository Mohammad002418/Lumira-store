// Lumira catalogue — 22 products in the shop grid, prices in USD.
// `hidden: true` keeps a product out of the grid, categories and search; it is only reachable from the hero's featured card.
// `image: null` means "no clean white-background photo yet": the card shows the studio illustration of its category instead.
// `comingSoon: true` means the price is not announced: the product cannot be bought, only "Notify Me".
const img = (id) => `img/products/${id}.jpg`;

export const CATEGORY_NAMES = ['Phones', 'Laptops', 'Tablets', 'Headphones', 'Wearables', 'Gaming', 'Cameras', 'Computers'];

export const ALL_PRODUCTS = [
  { id: 'iphone-16-pro', name: 'iPhone 16 Pro', category: 'Phones', price: 4699, comingSoon: false, image: img('iphone-16-pro'), specs: '256GB • Desert Titanium • A18 Pro Chip' },
  { id: 'samsung-s25-ultra', name: 'Samsung Galaxy S25 Ultra', category: 'Phones', price: 4599, comingSoon: false, image: img('samsung-s25-ultra'), specs: '512GB • Titanium Gray • Built-in S Pen' },
  { id: 'pixel-9-pro-xl', name: 'Google Pixel 9 Pro XL', category: 'Phones', price: 3399, comingSoon: false, image: img('pixel-9-pro-xl'), specs: '256GB • Obsidian • Tensor G4 + Pro Triple Camera' },
  { id: 'oneplus-13', name: 'OnePlus 13', category: 'Phones', price: 3299, comingSoon: false, image: img('oneplus-13'), specs: '512GB • Midnight Ocean • 100W SuperVOOC' },
  { id: 'samsung-z-fold', name: 'Samsung Galaxy Z Fold', category: 'Phones', price: 6499, comingSoon: false, image: img('samsung-z-fold'), specs: '512GB • Crafted Black • 7.6" Dynamic AMOLED 2X' },
  { id: 'macbook-air-15-midnight', name: 'MacBook Air 15" Midnight', category: 'Laptops', price: 4200, comingSoon: false, image: img('macbook-air-15-midnight'), specs: '16GB Unified RAM • 512GB SSD • Liquid Retina' },
  { id: 'macbook-air-15-space-gray', name: 'MacBook Air 15" Space Gray', category: 'Laptops', price: null, comingSoon: true, image: img('macbook-air-15-space-gray'), specs: '16GB RAM • 512GB SSD • Space Gray Aluminum' },
  { id: 'rog-gaming-laptop', name: 'ROG Gaming Laptop', category: 'Laptops', price: 5999, comingSoon: false, image: img('rog-gaming-laptop'), specs: 'RTX 4070 • 32GB DDR5 • 16" 240Hz Nebula Display' },
  { id: 'premium-ultrabook-14', name: 'Premium Ultrabook 14"', category: 'Laptops', price: 3299, comingSoon: false, image: img('premium-ultrabook-14'), specs: '1.18kg Magnesium Chassis • 2.8K OLED • 1TB NVMe' },
  { id: 'premium-tablet-ipad-pro', name: 'Premium Tablet (iPad Pro)', category: 'Tablets', price: 2799, comingSoon: false, image: img('premium-tablet-ipad-pro'), specs: '11" Ultra Retina XDR OLED • 256GB • Wi-Fi 6E' },
  { id: 'airpods-pro', name: 'AirPods Pro', category: 'Headphones', price: 899, comingSoon: false, image: img('airpods-pro'), specs: '2nd Gen • USB-C MagSafe Case • Adaptive Audio' },
  { id: 'bose-quietcomfort', name: 'Bose QuietComfort Headphones', category: 'Headphones', price: null, comingSoon: true, image: null, specs: 'Legendary Quiet Mode • 24H Battery • Multipoint BT' },
  { id: 'steelseries-wireless', name: 'SteelSeries Wireless Headphones', category: 'Headphones', price: 650, comingSoon: false, image: img('steelseries-wireless'), specs: '2.4GHz Lossless + Bluetooth • 38H Battery • ClearCast Mic' },
  { id: 'sony-wf-earbuds', name: 'Wireless Earbuds (Sony WF)', category: 'Headphones', price: 599, comingSoon: false, image: img('sony-wf-earbuds'), specs: 'LDAC Hi-Res Wireless • Integrated Processor V2' },
  { id: 'garmin-venu-smartwatch', name: 'Smartwatch (Garmin Venu)', category: 'Wearables', price: 1399, comingSoon: false, image: img('garmin-venu-smartwatch'), specs: 'AMOLED Touchscreen • 11-Day Battery • Multi-Band GPS' },
  { id: 'fitness-smart-band', name: 'Fitness Smart Band', category: 'Wearables', price: 299, comingSoon: false, image: img('fitness-smart-band'), specs: '1.62" AMOLED • 14-Day Battery • 5ATM Water Resistant' },
  { id: 'apple-watch', name: 'Apple Watch', category: 'Wearables', price: null, comingSoon: true, image: null, specs: 'Always-On Retina LTPO • ECG & Blood Oxygen • GPS' },
  { id: 'mechanical-keyboard-logitech', name: 'Mechanical Keyboard (Logitech)', category: 'Gaming', price: 349, comingSoon: false, image: img('mechanical-keyboard-logitech'), specs: 'Tactile Mechanical Switches • LIGHTSYNC RGB • Aluminum' },
  { id: 'wireless-gaming-controller', name: 'Wireless Gaming Controller', category: 'Gaming', price: 299, comingSoon: false, image: img('wireless-gaming-controller'), specs: 'Low-Latency Wireless + USB-C • Textured Triggers' },
  { id: 'noise-cancelling-headphone-sony', name: 'Noise Cancelling Headphone (Sony)', category: 'Headphones', price: 1199, comingSoon: false, image: img('noise-cancelling-headphone-sony'), specs: 'WH-1000XM5 • 8-Mic Auto NC Optimizer • 30H Playback' },
  { id: 'dslr-camera-sony-alpha', name: 'DSLR Camera (Sony Alpha)', category: 'Cameras', price: 5499, comingSoon: false, image: img('dslr-camera-sony-alpha'), specs: '33MP Full-Frame Exmor R • 4K 60p 10-Bit • FE Lens Kit' },
  { id: 'gaming-monitor-asus', name: 'Gaming Monitor (ASUS)', category: 'Computers', price: 1499, comingSoon: false, image: img('gaming-monitor-asus'), specs: '27" Fast IPS QHD • 180Hz • 1ms GTG • G-SYNC Compatible' },
  {
    id: 'technology-starter-bundle',
    name: 'Premium Technology Bundle',
    category: 'Bundles',
    hidden: true,
    price: 2589,
    originalPrice: 3047,
    discountPercent: 15,
    savings: 458,
    comingSoon: false,
    image: img('technology-starter-bundle'),
    tagline: 'Upgrade your lifestyle with three premium technology essentials in one exclusive bundle!',
    specs: 'Premium Wireless ANC Earbuds + High-Performance Laptop + Professional Mirrorless Camera',
    highlights: [
      { icon: '🎧', title: 'Premium Wireless ANC Earbuds', text: 'Immersive sound with advanced active noise cancellation.' },
      { icon: '💻', title: 'High-Performance Laptop', text: 'Powerful performance for professional work, creativity, and entertainment.' },
      { icon: '📸', title: 'Professional Mirrorless Camera', text: 'Capture stunning photos and high-quality videos with exceptional detail.' },
    ],
    closing: 'Premium quality. Exceptional performance. One incredible bundle!',
  },
];

// What shoppers see in the grid, category tiles, counters and search
export const PRODUCTS = ALL_PRODUCTS.filter((p) => !p.hidden);

export const FEATURED_ID = 'iphone-16-pro';

export const CATEGORIES = CATEGORY_NAMES.map((name) => ({
  name,
  count: PRODUCTS.filter((p) => p.category === name).length,
}));

export const getProduct = (id) => ALL_PRODUCTS.find((p) => p.id === id) || null;

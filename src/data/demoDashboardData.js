/**
 * Illustrative demo dataset for the StockWise AI analytics dashboard.
 * Clearly surfaced in the UI as Demo Data until store CSV data is uploaded.
 */

export const demoSummaryStats = [
  {
    id: 'total-products',
    label: 'Total Products',
    value: '148',
    note: 'Sample catalog SKUs (Demo)',
    accent: 'navy',
  },
  {
    id: 'inventory-value',
    label: 'Total Inventory Value',
    value: '$18,450',
    note: 'Estimated stock value (Demo)',
    accent: 'teal',
  },
  {
    id: 'low-stock',
    label: 'Low Stock Products',
    value: '12',
    note: 'Items near reorder point (Demo)',
    accent: 'amber',
  },
  {
    id: 'estimated-sales',
    label: 'Estimated Sales',
    value: '$6,280',
    note: '30-day sample projection (Demo)',
    accent: 'green',
  },
];

export const demoSalesOverview = [
  { day: 'Week 1', sales: 1320, projected: 1380 },
  { day: 'Week 2', sales: 1490, projected: 1510 },
  { day: 'Week 3', sales: 1410, projected: 1560 },
  { day: 'Week 4', sales: 1640, projected: 1720 },
  { day: 'Week 5', sales: 1780, projected: 1850 },
  { day: 'Week 6', sales: 1920, projected: 1980 },
];

export const demoInventoryDistribution = [
  { category: 'Dairy', units: 260, fill: '#0f2942' },
  { category: 'Pantry', units: 410, fill: '#0d9488' },
  { category: 'Bakery', units: 185, fill: '#10b981' },
  { category: 'Beverages', units: 320, fill: '#3b82f6' },
  { category: 'Produce', units: 215, fill: '#14b8a6' },
];

export const demoProductDemand = [
  { product: 'Whole Milk 1L', currentStock: 18, weeklyDemand: 48 },
  { product: 'Basmati Rice 5kg', currentStock: 42, weeklyDemand: 24 },
  { product: 'Sourdough Loaf', currentStock: 14, weeklyDemand: 36 },
  { product: 'Olive Oil 500ml', currentStock: 31, weeklyDemand: 19 },
  { product: 'Sparkling Water', currentStock: 26, weeklyDemand: 40 },
];

export const demoLowStockAlerts = [
  {
    sku: 'DRY-104',
    name: 'Whole Milk (1L)',
    category: 'Dairy',
    inStock: 18,
    reorderLevel: 30,
    status: 'Low Stock',
  },
  {
    sku: 'BKR-208',
    name: 'Sourdough Bread',
    category: 'Bakery',
    inStock: 14,
    reorderLevel: 25,
    status: 'Low Stock',
  },
  {
    sku: 'BEV-312',
    name: 'Sparkling Water (6-Pack)',
    category: 'Beverages',
    inStock: 26,
    reorderLevel: 35,
    status: 'Reorder Soon',
  },
  {
    sku: 'PRD-089',
    name: 'Organic Honeycrisp Apples',
    category: 'Produce',
    inStock: 22,
    reorderLevel: 30,
    status: 'Reorder Soon',
  },
];

export const demoRecentActivity = [
  {
    id: 'act-1',
    title: 'Sample stock count updated for Pantry Staples',
    detail: 'Basmati Rice (5kg) marked as Healthy Stock (Demo)',
    time: 'Sample · Today',
    tone: 'green',
  },
  {
    id: 'act-2',
    title: 'Low-stock threshold triggered',
    detail: 'Whole Milk (1L) dropped below 30-unit reorder target (Demo)',
    time: 'Sample · Today',
    tone: 'amber',
  },
  {
    id: 'act-3',
    title: 'Weekly demand snapshot refreshed',
    detail: 'Beverages & Bakery categories reviewed (Demo)',
    time: 'Sample · Yesterday',
    tone: 'teal',
  },
  {
    id: 'act-4',
    title: 'Demo catalog initialized',
    detail: '5 retail categories loaded for preview mode',
    time: 'Sample · Preview',
    tone: 'navy',
  },
];

export const demoNotifications = [
  {
    id: 'notif-1',
    title: 'Demo Alert: Whole Milk (1L) is low',
    description: '18 units remaining against a 30-unit sample threshold.',
    tag: 'Demo',
  },
  {
    id: 'notif-2',
    title: 'Demo Alert: Sourdough Bread reorder window',
    description: 'Suggested restock review before weekend demand.',
    tag: 'Demo',
  },
];

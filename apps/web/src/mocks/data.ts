import type {
  DayRef,
  DaySummary,
  ExceptionItem,
  Order,
  Outlet,
  Receivable,
  RouteRun,
  StockRow,
  Stop,
  StopStatus,
} from "../domain/types";

export const TODAY = "2026-12-05";

const DAY = TODAY;

/**
 * The seven days the depot has on the sheet, oldest first: the six the
 * sparklines have always carried plus today. Each day's figures are the same
 * ones the trends print, so the ledger and the chart cannot disagree.
 */
export const DAYS: DayRef[] = [
  { date: "2026-11-29", cycleDay: 25, netSales: 286400, orders: 118, visitsDone: 52 },
  { date: "2026-11-30", cycleDay: 26, netSales: 312900, orders: 132, visitsDone: 58 },
  { date: "2026-12-01", cycleDay: 1, netSales: 298100, orders: 127, visitsDone: 55 },
  { date: "2026-12-02", cycleDay: 2, netSales: 355600, orders: 151, visitsDone: 61 },
  { date: "2026-12-03", cycleDay: 3, netSales: 371200, orders: 163, visitsDone: 63 },
  { date: "2026-12-04", cycleDay: 4, netSales: 328000, orders: 143, visitsDone: 38 },
  { date: TODAY, cycleDay: 5, netSales: 341780, orders: 146, visitsDone: 36 },
];

type StopRow = [outlet: string, channel: string, at: string, minutes: number, status: StopStatus, value?: number];

function buildStops(code: string, rows: StopRow[]): Stop[] {
  return rows.map(([outlet, channel, at, minutes, status, value], index) => ({
    id: `${code}-${String(index + 1).padStart(2, "0")}`,
    outlet,
    channel,
    at: `${DAY}T${at}:00`,
    minutes,
    status,
    orderValue: value ?? null,
  }));
}

export const routes: RouteRun[] = [
  {
    id: "R-01",
    code: "R-01",
    rep: "Ahmed Sabry",
    van: "V-118",
    state: "on-route",
    plannedVisits: 9,
    completedVisits: 6,
    missedVisits: 0,
    valueToday: 78450,
    stops: buildStops("R-01", [
      ["El Baraka Market", "Supermarket", "08:10", 25, "done", 12480],
      ["Kiosk 7 Heliopolis", "Kiosk", "08:55", 15, "done", 2140],
      ["El Shifa Pharmacy", "Pharmacy", "09:30", 20, "done", 5960],
      ["Mini Market Abu Ali", "Mini market", "10:20", 25, "done", 8730],
      ["Grocery El Nour", "Grocery", "11:15", 30, "done", 16240],
      ["Sultan Supermarket", "Supermarket", "12:05", 35, "done", 32900],
      ["Bakery El Falah", "Bakery", "13:20", 15, "planned"],
      ["Hyper Delta", "Hypermarket", "14:40", 45, "planned"],
      ["El Tawfik Grocery", "Grocery", "16:10", 20, "planned"],
    ]),
  },
  {
    id: "R-02",
    code: "R-02",
    rep: "Mostafa Kamel",
    van: "V-104",
    state: "on-route",
    plannedVisits: 10,
    completedVisits: 7,
    missedVisits: 1,
    valueToday: 61280,
    stops: buildStops("R-02", [
      ["Nasr City Corner", "Mini market", "08:00", 20, "done", 6420],
      ["El Rehab Grocery", "Grocery", "08:45", 25, "done", 9180],
      ["Family Market", "Supermarket", "09:35", 30, "done", 17360],
      ["Kiosk El Salam", "Kiosk", "10:25", 15, "missed"],
      ["Pharmacy Care Plus", "Pharmacy", "11:00", 20, "done", 4380],
      ["Zahraa Market", "Mini market", "11:45", 25, "done", 7890],
      ["El Mostakbal Market", "Supermarket", "12:40", 35, "done", 11920],
      ["Desert Rose Grocery", "Grocery", "13:40", 20, "done", 4130],
      ["Al Ahly Kiosk", "Kiosk", "14:50", 15, "planned"],
      ["Nasr Hyper", "Hypermarket", "16:00", 40, "planned"],
    ]),
  },
  {
    id: "R-03",
    code: "R-03",
    rep: "Yara Nabil",
    van: "V-121",
    state: "on-route",
    plannedVisits: 8,
    completedVisits: 5,
    missedVisits: 0,
    valueToday: 54610,
    stops: buildStops("R-03", [
      ["Maadi Fresh Market", "Supermarket", "08:20", 30, "done", 14870],
      ["Kiosk 12 Maadi", "Kiosk", "09:15", 15, "done", 1980],
      ["El Sadat Grocery", "Grocery", "09:50", 20, "done", 7340],
      ["Pharmacy El Amal", "Pharmacy", "10:40", 20, "done", 3260],
      ["Degla Mini Market", "Mini market", "11:30", 25, "done", 27160],
      ["Bakery Om Hashem", "Bakery", "12:30", 15, "planned"],
      ["Zahraa El Maadi", "Grocery", "13:30", 20, "planned"],
      ["Maadi Grand Store", "Supermarket", "15:00", 35, "planned"],
    ]),
  },
  {
    id: "R-04",
    code: "R-04",
    rep: "Karim Fouad",
    van: "V-109",
    state: "delayed",
    plannedVisits: 9,
    completedVisits: 4,
    missedVisits: 2,
    valueToday: 29340,
    stops: buildStops("R-04", [
      ["Shubra Central", "Supermarket", "08:05", 35, "done", 13720],
      ["Kiosk El Sahel", "Kiosk", "09:05", 15, "done", 1620],
      ["El Wafaa Grocery", "Grocery", "09:50", 20, "missed"],
      ["Rod El Farag Market", "Mini market", "10:30", 25, "done", 8940],
      ["Pharmacy Ibn Sina", "Pharmacy", "11:20", 20, "missed"],
      ["El Nasr Grocery", "Grocery", "12:10", 20, "done", 5060],
      ["Shubra Hyper", "Hypermarket", "13:20", 45, "planned"],
      ["Bakery El Nour", "Bakery", "14:40", 15, "planned"],
      ["El Hekma Market", "Supermarket", "15:40", 30, "planned"],
    ]),
  },
  {
    id: "R-05",
    code: "R-05",
    rep: "Hoda Selim",
    van: "V-113",
    state: "on-route",
    plannedVisits: 8,
    completedVisits: 6,
    missedVisits: 0,
    valueToday: 71280,
    stops: buildStops("R-05", [
      ["Dokki Grand Market", "Supermarket", "08:15", 30, "done", 22140],
      ["Grocery El Fardous", "Grocery", "09:10", 20, "done", 6480],
      ["Mini Market Nile", "Mini market", "09:55", 25, "done", 9720],
      ["Kiosk 3 Dokki", "Kiosk", "10:50", 15, "done", 2440],
      ["Pharmacy El Dawaa", "Pharmacy", "11:30", 20, "done", 5180],
      ["Mohandessin Store", "Supermarket", "12:25", 35, "done", 25320],
      ["Bakery Cairo House", "Bakery", "13:30", 15, "planned"],
      ["Grocery El Salam", "Grocery", "14:30", 20, "planned"],
    ]),
  },
  {
    id: "R-06",
    code: "R-06",
    rep: "Tarek Amin",
    van: "V-126",
    state: "loading",
    plannedVisits: 9,
    completedVisits: 0,
    missedVisits: 0,
    valueToday: 0,
    stops: buildStops("R-06", [
      ["6th October Market", "Supermarket", "13:00", 35, "planned"],
      ["Kiosk El Wahat", "Kiosk", "14:00", 15, "planned"],
      ["Dream Land Grocery", "Grocery", "14:40", 20, "planned"],
      ["Mini Market El Yasmin", "Mini market", "15:20", 25, "planned"],
      ["Pharmacy Green", "Pharmacy", "16:00", 20, "planned"],
      ["Bakery El Rehab", "Bakery", "16:45", 15, "planned"],
      ["Sheikh Zayed Store", "Supermarket", "17:20", 30, "planned"],
      ["El Hayah Grocery", "Grocery", "18:00", 20, "planned"],
      ["Hyper West", "Hypermarket", "18:30", 30, "planned"],
    ]),
  },
  {
    id: "R-07",
    code: "R-07",
    rep: "Nour Hassan",
    van: "V-131",
    state: "closed",
    plannedVisits: 8,
    completedVisits: 8,
    missedVisits: 0,
    valueToday: 46820,
    stops: buildStops("R-07", [
      ["Ain Shams Market", "Supermarket", "08:00", 30, "done", 16480],
      ["Kiosk El Matar", "Kiosk", "08:55", 15, "done", 2260],
      ["Grocery El Eman", "Grocery", "09:30", 20, "done", 5940],
      ["Mini Market El Horreya", "Mini market", "10:15", 25, "done", 8120],
      ["Pharmacy El Rahma", "Pharmacy", "11:00", 20, "done", 3640],
      ["El Marg Store", "Supermarket", "11:50", 30, "done", 10240],
      ["Bakery El Sabah", "Bakery", "12:40", 15, "done", 140],
      ["Grocery El Fath", "Grocery", "13:15", 20, "done", 0],
    ]),
  },
];

export const orders: Order[] = [
  { id: "SO-2412-0418", placedAt: `${DAY}T09:12:00`, outlet: "Sultan Supermarket", channel: "Supermarket", rep: "Ahmed Sabry", route: "R-01", lines: 14, value: 32900, status: "confirmed" },
  { id: "SO-2412-0419", placedAt: `${DAY}T09:38:00`, outlet: "Family Market", channel: "Supermarket", rep: "Mostafa Kamel", route: "R-02", lines: 9, value: 17360, status: "delivered" },
  { id: "SO-2412-0420", placedAt: `${DAY}T10:04:00`, outlet: "Maadi Fresh Market", channel: "Supermarket", rep: "Yara Nabil", route: "R-03", lines: 11, value: 14870, status: "delivered" },
  { id: "SO-2412-0421", placedAt: `${DAY}T10:41:00`, outlet: "Dokki Grand Market", channel: "Supermarket", rep: "Hoda Selim", route: "R-05", lines: 13, value: 22140, status: "confirmed" },
  { id: "SO-2412-0422", placedAt: `${DAY}T11:07:00`, outlet: "Shubra Central", channel: "Supermarket", rep: "Karim Fouad", route: "R-04", lines: 8, value: 13720, status: "held" },
  { id: "SO-2412-0423", placedAt: `${DAY}T11:52:00`, outlet: "El Baraka Market", channel: "Supermarket", rep: "Ahmed Sabry", route: "R-01", lines: 6, value: 12480, status: "delivered" },
  { id: "SO-2412-0424", placedAt: `${DAY}T12:16:00`, outlet: "Degla Mini Market", channel: "Mini market", rep: "Yara Nabil", route: "R-03", lines: 10, value: 27160, status: "confirmed" },
  { id: "SO-2412-0425", placedAt: `${DAY}T12:48:00`, outlet: "Mohandessin Store", channel: "Supermarket", rep: "Hoda Selim", route: "R-05", lines: 12, value: 25320, status: "confirmed" },
  { id: "SO-2412-0426", placedAt: `${DAY}T13:22:00`, outlet: "El Rehab Grocery", channel: "Grocery", rep: "Mostafa Kamel", route: "R-02", lines: 5, value: 9180, status: "delivered" },
  { id: "SO-2412-0427", placedAt: `${DAY}T13:58:00`, outlet: "El Mostakbal Market", channel: "Supermarket", rep: "Mostafa Kamel", route: "R-02", lines: 7, value: 11920, status: "held" },
  { id: "SO-2412-0428", placedAt: `${DAY}T14:26:00`, outlet: "Ain Shams Market", channel: "Supermarket", rep: "Nour Hassan", route: "R-07", lines: 9, value: 16480, status: "delivered" },
  { id: "SO-2412-0429", placedAt: `${DAY}T14:58:00`, outlet: "Grocery El Nour", channel: "Grocery", rep: "Ahmed Sabry", route: "R-01", lines: 4, value: 16240, status: "draft" },
];

export const stock: StockRow[] = [
  { sku: "AVC-OIL-1L", name: "Sunflower Oil 1L", category: "Cooking oil", onHand: 1840, dailyRate: 196, coverDays: 9.4, state: "healthy" },
  { sku: "AVC-GHE-700", name: "Vegetable Ghee 700g", category: "Cooking oil", onHand: 410, dailyRate: 118, coverDays: 3.5, state: "short" },
  { sku: "AVC-PAS-400", name: "Tomato Paste 400g", category: "Canned", onHand: 2260, dailyRate: 154, coverDays: 14.7, state: "healthy" },
  { sku: "AVC-TEA-250", name: "Black Tea 250g", category: "Beverages", onHand: 960, dailyRate: 92, coverDays: 10.4, state: "healthy" },
  { sku: "AVC-DET-900", name: "Laundry Detergent 900g", category: "Home care", onHand: 520, dailyRate: 87, coverDays: 6, state: "watch" },
  { sku: "AVC-JUI-1L", name: "Mango Nectar 1L", category: "Beverages", onHand: 310, dailyRate: 96, coverDays: 3.2, state: "short" },
  { sku: "AVC-BIS-12", name: "Tea Biscuits 12-pack", category: "Biscuits", onHand: 1490, dailyRate: 74, coverDays: 20.1, state: "healthy" },
  { sku: "AVC-RIC-5K", name: "Rice 5kg", category: "Staples", onHand: 680, dailyRate: 61, coverDays: 11.1, state: "healthy" },
  { sku: "AVC-SUG-1K", name: "Sugar 1kg", category: "Staples", onHand: 740, dailyRate: 142, coverDays: 5.2, state: "watch" },
  { sku: "AVC-DSH-500", name: "Dish Soap 500ml", category: "Home care", onHand: 220, dailyRate: 68, coverDays: 3.2, state: "short" },
];

export const receivables: Receivable[] = [
  { id: "RC-118", outlet: "Sultan Supermarket", balance: 428400, bucket: "d30_plus", creditLimit: 500000, daysOverdue: 41, held: true },
  { id: "RC-204", outlet: "Hyper Delta", balance: 316800, bucket: "d16_30", creditLimit: 400000, daysOverdue: 22, held: false },
  { id: "RC-311", outlet: "El Mostakbal Market", balance: 192600, bucket: "d30_plus", creditLimit: 200000, daysOverdue: 38, held: true },
  { id: "RC-097", outlet: "Shubra Central", balance: 158200, bucket: "d1_15", creditLimit: 250000, daysOverdue: 9, held: false },
  { id: "RC-142", outlet: "Mohandessin Store", balance: 134900, bucket: "d1_15", creditLimit: 220000, daysOverdue: 6, held: false },
  { id: "RC-260", outlet: "Dokki Grand Market", balance: 98700, bucket: "current", creditLimit: 180000, daysOverdue: 0, held: false },
  { id: "RC-188", outlet: "Ain Shams Market", balance: 76400, bucket: "current", creditLimit: 150000, daysOverdue: 0, held: false },
  { id: "RC-233", outlet: "Family Market", balance: 52100, bucket: "d16_30", creditLimit: 120000, daysOverdue: 18, held: false },
];

export const exceptions: ExceptionItem[] = [
  { id: "EX-1", kind: "credit-hold", title: "Sultan Supermarket 41 days past due", detail: "EGP 428,400 on a 500,000 limit, 41 days past due. Two orders held.", at: `${DAY}T09:12:00`, severity: "critical", owner: "Credit desk" },
  { id: "EX-2", kind: "stock-out", title: "Ghee 700g runs out in 3.5 days", detail: "410 units against 118 a day. Next inbound 9 Dec.", at: `${DAY}T08:00:00`, severity: "critical", owner: "Depot" },
  { id: "EX-3", kind: "missed-visit", title: "Kiosk El Salam missed", detail: "R-02 Mostafa Kamel, 10:25 slot. No order recorded.", at: `${DAY}T10:25:00`, severity: "warning", owner: "Route R-02" },
  { id: "EX-4", kind: "price-claim", title: "Price claim at Shubra Central", detail: "Rep logged a shelf price 4.5% under invoice on tomato paste.", at: `${DAY}T11:07:00`, severity: "warning", owner: "Commercial" },
  { id: "EX-5", kind: "missed-visit", title: "Pharmacy Ibn Sina missed", detail: "R-04 Karim Fouad, 11:20 slot. Route is 80 minutes behind.", at: `${DAY}T11:20:00`, severity: "warning", owner: "Route R-04" },
];

export const summary: DaySummary = {
  date: DAY,
  cycleDay: 5,
  cycleLength: 26,
  depot: "Cairo North",
  netSales: 341780,
  netSalesTarget: 380000,
  salesTrend: [286400, 312900, 298100, 355600, 371200, 328000, 341780],
  orders: 146,
  ordersTrend: [118, 132, 127, 151, 163, 143, 146],
  visitsDone: 36,
  visitsPlanned: 61,
  visitsTrend: [52, 58, 55, 61, 63, 38, 36],
  outstanding: 1458100,
  overdue30: 621000,
  outstandingTrend: [2210000, 2188000, 2202000, 2164000, 2148000, 1466000, 1458100],
  cashCollected: 184300,
  repsOut: 4,
  repsTotal: 7,
  nowLabel: "14:32",
  dayStartHour: 7,
  dayEndHour: 19,
  closed: false,
};

/* ---------------------------------------------------------------- outlets */

/** A fixed seed, so every reload and every capture sees the same 312 rows. */
function seeded(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const AREAS = [
  "Nasr City", "Maadi", "Dokki", "Mohandessin", "Shubra", "Heliopolis", "Zamalek",
  "Ain Shams", "El Rehab", "El Mostakbal", "Haram", "Faisal", "Abbassia", "Matareya",
  "Marg", "Shorouk", "Giza", "Boulak", "Sayeda Zeinab", "Nasr City",
];

const HEADS = ["El", "Al", "New", "Grand", "City", "Green", "Blue", "Nile", "Delta", "Pyramid", "Sun", "Rose"];
const CORES = ["Baraka", "Nour", "Salam", "Waha", "Rabea", "Andalus", "Manar", "Fajr", "Safa", "Amal", "Horreya", "Tahrir", "Zahra", "Rehab", "Mostakbal", "Shorouk"];
const TAILS = ["Market", "Supermarket", "Grocery", "Mini Market", "Store", "Fresh Market", "Provisions", "Kiosk"];

const CHANNEL_MIX: ReadonlyArray<readonly [string, number]> = [
  ["Supermarket", 0.55],
  ["Mini market", 0.2],
  ["Grocery", 0.18],
  ["Kiosk", 0.07],
];

const LIMITS: Record<string, readonly [number, number]> = {
  Supermarket: [150_000, 500_000],
  "Mini market": [80_000, 250_000],
  Grocery: [50_000, 200_000],
  Kiosk: [20_000, 80_000],
};

const RHYTHMS = ["Twice weekly", "Weekly", "Weekly", "Fortnightly"];

function dayBefore(days: number): string {
  const base = new Date(`${DAY}T00:00:00Z`);
  base.setUTCDate(base.getUTCDate() - days);
  return base.toISOString().slice(0, 10);
}

function buildOutlets(): Outlet[] {
  const random = seeded(20261205);
  const onRoute = routes.flatMap((route) => route.stops.map((stop) => ({ ...stop, route })));
  const names: string[] = [];
  const seen = new Set<string>();
  for (const stop of onRoute) {
    if (!seen.has(stop.outlet)) {
      seen.add(stop.outlet);
      names.push(stop.outlet);
    }
  }
  let i = 0;
  while (names.length < 312) {
    const head = HEADS[i % HEADS.length];
    const core = CORES[Math.floor(i / HEADS.length) % CORES.length];
    const tail = TAILS[(i + Math.floor(i / (HEADS.length * CORES.length))) % TAILS.length];
    const candidate = `${head} ${core} ${tail}`;
    if (!seen.has(candidate)) {
      seen.add(candidate);
      names.push(candidate);
    }
    i += 1;
  }

  return names.slice(0, 312).map((name, index) => {
    const roll = random();
    let channel = CHANNEL_MIX[0][0];
    let running = 0;
    for (const [label, share] of CHANNEL_MIX) {
      running += share;
      if (roll <= running) {
        channel = label;
        break;
      }
    }
    const onRouteEntry = onRoute.find((stop) => stop.outlet === name);
    const route = onRouteEntry?.route.code ?? routes[index % routes.length].code;
    const rep = onRouteEntry?.route.rep ?? routes[index % routes.length].rep;
    const [low, high] = LIMITS[channel];
    const creditLimit = Math.round((low + random() * (high - low)) / 5_000) * 5_000;
    const strain = random();
    const balance = Math.round((creditLimit * (strain > 0.82 ? 0.9 + random() * 0.25 : random() * 0.7)) / 100) * 100;
    const terms = [15, 30, 30, 45][Math.floor(random() * 4)];
    const state: Outlet["state"] = balance > creditLimit ? "held" : index % 37 === 0 ? "provisional" : "active";
    return {
      id: `OL-${String(index + 1).padStart(4, "0")}`,
      name,
      channel,
      area: AREAS[Math.floor(random() * AREAS.length)],
      route,
      rep,
      creditLimit,
      balance,
      terms,
      lastVisit: dayBefore(Math.floor(random() * 21)),
      rhythm: RHYTHMS[Math.floor(random() * RHYTHMS.length)],
      state,
    };
  });
}

/**
 * The accounts on the ageing ledger carry their receivable balance and limit on
 * the master too, so one outlet shows one balance wherever it appears, and a
 * held account reads as held in the credit column.
 */
const ledger = new Map(receivables.map((account) => [account.outlet, account]));

export const outlets: Outlet[] = buildOutlets().map((outlet) => {
  const account = ledger.get(outlet.name);
  if (!account) return outlet;
  return {
    ...outlet,
    balance: account.balance,
    creditLimit: account.creditLimit,
    state: account.held ? "held" : outlet.state,
  };
});

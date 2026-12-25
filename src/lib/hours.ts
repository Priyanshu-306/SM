export const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Day = (typeof DAYS)[number];
export type Slot = { open: string; close: string };
export type OpeningHours = Partial<Record<Day, Slot[]>>;

function nowInIST() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = get("weekday").toLowerCase().slice(0, 3) as Day;
  const minutes = Number(get("hour")) * 60 + Number(get("minute"));
  return { day, minutes };
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
};

export function parseHours(raw: unknown): OpeningHours {
  if (!raw || typeof raw !== "object") return {};
  return raw as OpeningHours;
}

export function isOpenNow(hours: OpeningHours): boolean | null {
  if (!Object.keys(hours).length) return null;
  const { day, minutes } = nowInIST();
  const slots = hours[day] ?? [];
  return slots.some((s) => {
    const o = toMin(s.open);
    const c = toMin(s.close);
    return c > o ? minutes >= o && minutes < c : minutes >= o || minutes < c; // overnight
  });
}

export function todayKey(): Day {
  return nowInIST().day;
}

export function formatSlots(slots?: Slot[]) {
  if (!slots || slots.length === 0) return null;
  return slots.map((s) => `${fmt(s.open)} – ${fmt(s.close)}`).join(", ");
}

function fmt(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  if (h === 0 && m === 0) return "12:00 AM";
  const ap = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m || 0).padStart(2, "0")} ${ap}`;
}

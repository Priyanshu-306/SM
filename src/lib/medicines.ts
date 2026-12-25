import { Prisma } from "@prisma/client";
import { prisma } from "./db";

export const PAGE_SIZE = 30;

export type MedicineQuery = { q?: string; avail?: string; cat?: string; sort?: string; page?: number };

export function medicineWhere({ q, avail, cat }: MedicineQuery, limitedAt: number): Prisma.MedicineWhereInput {
  const where: Prisma.MedicineWhereInput = { isActive: true };
  const and: Prisma.MedicineWhereInput[] = [];
  if (q?.trim()) {
    for (const term of q.trim().split(/\s+/).slice(0, 5)) {
      and.push({
        OR: [
          { name: { contains: term, mode: "insensitive" } },
          { genericName: { contains: term, mode: "insensitive" } },
          { manufacturer: { contains: term, mode: "insensitive" } },
          { formulation: { contains: term, mode: "insensitive" } },
          { category: { contains: term, mode: "insensitive" } },
        ],
      });
    }
  }
  if (avail === "in") and.push({ quantity: { gt: limitedAt } });
  if (avail === "limited") and.push({ quantity: { gt: 0, lte: limitedAt } });
  if (avail === "out") and.push({ quantity: { lte: 0 } });
  if (avail === "available") and.push({ quantity: { gt: 0 } });
  if (cat) and.push({ category: cat });
  if (and.length) where.AND = and;
  return where;
}

export function medicineOrder(sort?: string): Prisma.MedicineOrderByWithRelationInput[] {
  switch (sort) {
    case "za": return [{ name: "desc" }];
    case "price_asc": return [{ mrp: { sort: "asc", nulls: "last" } }, { name: "asc" }];
    case "price_desc": return [{ mrp: { sort: "desc", nulls: "last" } }, { name: "asc" }];
    default: return [{ name: "asc" }];
  }
}

export async function searchMedicines(query: MedicineQuery, limitedAt: number) {
  const where = medicineWhere(query, limitedAt);
  const page = Math.max(1, query.page || 1);
  const [items, total, all] = await Promise.all([
    prisma.medicine.findMany({ where, orderBy: medicineOrder(query.sort), skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.medicine.count({ where }),
    prisma.medicine.count({ where: { isActive: true } }),
  ]);
  return { items, total, all, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function categories() {
  const rows = await prisma.medicine.findMany({ where: { isActive: true, category: { not: null } }, distinct: ["category"], select: { category: true }, orderBy: { category: "asc" } });
  return rows.map((r) => r.category!).filter(Boolean);
}

/** Other in-stock brands with the same generic/salt, cheapest first. */
export async function alternativesFor(ids: { id: string; genericName: string | null }[]) {
  const generics = [...new Set(ids.map((i) => i.genericName).filter(Boolean))] as string[];
  if (!generics.length) return new Map<string, { id: string; name: string; mrp: Prisma.Decimal | null }[]>();
  const rows = await prisma.medicine.findMany({
    where: { isActive: true, quantity: { gt: 0 }, genericName: { in: generics } },
    select: { id: true, name: true, mrp: true, genericName: true },
    orderBy: { mrp: { sort: "asc", nulls: "last" } },
  });
  const map = new Map<string, { id: string; name: string; mrp: Prisma.Decimal | null }[]>();
  for (const i of ids) {
    if (!i.genericName) continue;
    map.set(i.id, rows.filter((r) => r.genericName === i.genericName && r.id !== i.id).slice(0, 3));
  }
  return map;
}

import { prisma } from "./db";
import type { SessionUser } from "./auth";

export async function audit(
  user: SessionUser,
  action: string,
  entity: string,
  opts: { entityId?: string; summary?: string; before?: unknown; after?: unknown } = {},
) {
  const clean = (v: unknown) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v, (_k, val) => (val instanceof Uint8Array ? "[binary]" : val))));
  await prisma.auditLog.create({
    data: {
      userId: user.id,
      userName: user.name,
      action,
      entity,
      entityId: opts.entityId,
      summary: opts.summary,
      before: clean(opts.before),
      after: clean(opts.after),
    },
  });
}

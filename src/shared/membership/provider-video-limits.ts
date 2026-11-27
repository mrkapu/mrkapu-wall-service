// Active videos each service-provider plan allows. A copy of
// mrkapu-matrimonial-service src/provider/provider-plans.ts
// (DEFAULT_PLAN_LIMITS[plan].videos) — keep the two in sync. Admin can
// override through pricing_config.providerPlans.<plan>.videos, which both
// services read.
export type ProviderPlan = 'free' | 'silver' | 'gold' | 'premier';

export const DEFAULT_VIDEO_LIMITS: Record<ProviderPlan, number> = { free: 2, silver: 10, gold: 30, premier: 100 };

// service_tier on auth_users → plan. A stored "platinum" is the OLD middle
// tier (the unrun tier migration maps it to silver); the top plan is
// "premier". Same as matrimonial-service booking-plans.ts planFromTier.
export function planFromTier(tier?: string | null, expiresAt?: Date | null): ProviderPlan {
  if (!tier || (expiresAt && new Date(expiresAt) < new Date())) return 'free';
  if (tier === 'silver' || tier === 'platinum') return 'silver';
  if (tier === 'gold') return 'gold';
  if (tier === 'premier') return 'premier';
  return 'free';
}

export function videoLimitFor(plan: ProviderPlan, providerPlans?: any): number {
  const v = providerPlans?.[plan]?.videos;
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.round(v) : DEFAULT_VIDEO_LIMITS[plan];
}

// A provider's videos still showing: not archived by them, nor by a plan
// limit (matrimonial-service provider-enforcement.ts).
export function activeVideoFilter(userId: string): Record<string, unknown> {
  return {
    userId,
    videoUrl: { $exists: true, $nin: [null, ''] },
    isSharedPost: { $ne: true },
    archived: { $ne: true },
    planArchived: { $ne: true },
  };
}

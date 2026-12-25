import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import {
  DEFAULT_THEME_SETTINGS,
  sanitizeThemeSettings,
  type ThemeSettings,
} from "./schemas";

const THEME_SETTING_KEY = "visual_theme";

export async function getAppearanceState() {
  const record = await prisma.siteSetting
    .findUnique({ where: { key: THEME_SETTING_KEY } })
    .catch(() => null);

  return {
    published: sanitizeThemeSettings(
      record?.publishedValueJson ?? DEFAULT_THEME_SETTINGS
    ),
    draft: sanitizeThemeSettings(
      record?.draftValueJson ??
        record?.publishedValueJson ??
        DEFAULT_THEME_SETTINGS
    ),
    updatedAt: record?.updatedAt ?? null,
  };
}

export async function saveAppearanceDraft(
  settings: ThemeSettings,
  adminId: string
) {
  const safe = sanitizeThemeSettings(settings);

  const saved = await prisma.siteSetting.upsert({
    where: { key: THEME_SETTING_KEY },
    update: {
      draftValueJson: safe as unknown as Prisma.InputJsonValue,
      updatedById: adminId,
    },
    create: {
      key: THEME_SETTING_KEY,
      draftValueJson: safe as unknown as Prisma.InputJsonValue,
      publishedValueJson: DEFAULT_THEME_SETTINGS as unknown as Prisma.InputJsonValue,
      updatedById: adminId,
    },
  });

  await prisma.adminAuditLog.create({
    data: {
      adminId,
      action: "APPEARANCE_DRAFT_SAVED",
      targetType: "SiteSetting",
      targetId: saved.id,
    },
  });

  return safe;
}

export async function publishAppearanceDraft(adminId: string) {
  const state = await getAppearanceState();
  const safe = sanitizeThemeSettings(state.draft);

  const updated = await prisma.siteSetting.upsert({
    where: { key: THEME_SETTING_KEY },
    update: {
      publishedValueJson: safe as unknown as Prisma.InputJsonValue,
      updatedById: adminId,
    },
    create: {
      key: THEME_SETTING_KEY,
      draftValueJson: safe as unknown as Prisma.InputJsonValue,
      publishedValueJson: safe as unknown as Prisma.InputJsonValue,
      updatedById: adminId,
    },
  });

  await prisma.adminAuditLog.create({
    data: {
      adminId,
      action: "APPEARANCE_PUBLISHED",
      targetType: "SiteSetting",
      targetId: updated.id,
    },
  });

  return safe;
}

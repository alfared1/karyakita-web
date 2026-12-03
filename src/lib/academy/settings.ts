import { db } from "@/lib/db";
import {
  AcademySettings,
  DEFAULT_ACADEMY_SETTINGS,
} from "@/config/academy";

const ACADEMY_SETTINGS_KEY = "academy_settings";

export async function getAcademySettings(): Promise<AcademySettings> {
  try {
    const row = await db.studioState.findUnique({
      where: { key: ACADEMY_SETTINGS_KEY },
    });
    if (!row || !row.state || typeof row.state !== "object") {
      return DEFAULT_ACADEMY_SETTINGS;
    }

    const stored = row.state as Partial<AcademySettings>;
    const workshopDate =
      stored.workshopDate?.trim() || DEFAULT_ACADEMY_SETTINGS.workshopDate;
    const workshopTime =
      stored.workshopTime?.trim() || DEFAULT_ACADEMY_SETTINGS.workshopTime;
    return {
      waGroupLink:
        stored.waGroupLink?.trim() || DEFAULT_ACADEMY_SETTINGS.waGroupLink,
      zoomLink: stored.zoomLink?.trim() || DEFAULT_ACADEMY_SETTINGS.zoomLink,
      promptPackUrl:
        stored.promptPackUrl?.trim() || DEFAULT_ACADEMY_SETTINGS.promptPackUrl,
      scheduleLabel:
        stored.scheduleLabel?.trim() ||
        `${workshopDate} · ${workshopTime}`,
      batchBadge:
        stored.batchBadge?.trim() || DEFAULT_ACADEMY_SETTINGS.batchBadge,
      workshopTitle:
        stored.workshopTitle?.trim() || DEFAULT_ACADEMY_SETTINGS.workshopTitle,
      workshopDate,
      workshopTime,
      workshopPlatform:
        stored.workshopPlatform?.trim() ||
        DEFAULT_ACADEMY_SETTINGS.workshopPlatform,
    };
  } catch (err) {
    console.warn("[Academy Settings Fallback]:", err);
    return DEFAULT_ACADEMY_SETTINGS;
  }
}

export async function saveAcademySettings(
  next: Partial<AcademySettings>
): Promise<AcademySettings> {
  const current = await getAcademySettings();
  const workshopDate = next.workshopDate?.trim() || current.workshopDate;
  const workshopTime = next.workshopTime?.trim() || current.workshopTime;
  const merged: AcademySettings = {
    waGroupLink: next.waGroupLink?.trim() || current.waGroupLink,
    zoomLink: next.zoomLink?.trim() || current.zoomLink,
    promptPackUrl: next.promptPackUrl?.trim() || current.promptPackUrl,
    scheduleLabel:
      next.scheduleLabel?.trim() || `${workshopDate} · ${workshopTime}`,
    batchBadge: next.batchBadge?.trim() || current.batchBadge,
    workshopTitle: next.workshopTitle?.trim() || current.workshopTitle,
    workshopDate,
    workshopTime,
    workshopPlatform:
      next.workshopPlatform?.trim() || current.workshopPlatform,
  };

  await db.studioState.upsert({
    where: { key: ACADEMY_SETTINGS_KEY },
    create: {
      key: ACADEMY_SETTINGS_KEY,
      state: merged as never,
    },
    update: {
      state: merged as never,
      updatedAt: new Date(),
    },
  });

  return merged;
}

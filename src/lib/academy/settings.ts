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
    return {
      waGroupLink:
        stored.waGroupLink?.trim() || DEFAULT_ACADEMY_SETTINGS.waGroupLink,
      zoomLink: stored.zoomLink?.trim() || DEFAULT_ACADEMY_SETTINGS.zoomLink,
      promptPackUrl:
        stored.promptPackUrl?.trim() || DEFAULT_ACADEMY_SETTINGS.promptPackUrl,
      scheduleLabel:
        stored.scheduleLabel?.trim() || DEFAULT_ACADEMY_SETTINGS.scheduleLabel,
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
  const merged: AcademySettings = {
    waGroupLink: next.waGroupLink?.trim() || current.waGroupLink,
    zoomLink: next.zoomLink?.trim() || current.zoomLink,
    promptPackUrl: next.promptPackUrl?.trim() || current.promptPackUrl,
    scheduleLabel: next.scheduleLabel?.trim() || current.scheduleLabel,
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

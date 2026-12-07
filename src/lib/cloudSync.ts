import { supabase } from './supabase';
import type { StoreName } from '../db/indexedDb';
import type { AuthProfile, FutureLetter, TimeCapsule, UserPreferences } from '../types/diary';

const MEDIA_BUCKET = 'diary-media';

export async function fetchUserProfile(userId: string): Promise<{
  profile: AuthProfile | null;
  preferences: Partial<UserPreferences> | null;
}> {
  if (!supabase) return { profile: null, preferences: null };
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error || !data) return { profile: null, preferences: null };

  const profile: AuthProfile = {
    id: data.id,
    email: data.email || '',
    displayName: data.display_name || 'Bestie',
    avatarUrl: data.avatar_url || '',
    favoriteColor: data.favorite_color || '#D96B8A',
    onboardingCompleted: Boolean(data.onboarding_completed),
    createdAt: data.created_at,
  };

  return {
    profile,
    preferences: (data.preferences || {}) as Partial<UserPreferences>,
  };
}

export async function upsertUserProfile(
  userId: string,
  patch: {
    email?: string;
    display_name?: string;
    avatar_url?: string;
    favorite_color?: string;
    onboarding_completed?: boolean;
    preferences?: Partial<UserPreferences>;
  }
) {
  if (!supabase) return;
  await supabase.from('profiles').upsert(
    {
      id: userId,
      ...patch,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );
}

export async function fetchAllCloudRecords(userId: string): Promise<Record<StoreName, unknown[]>> {
  const empty: Record<StoreName, unknown[]> = {
    entries: [],
    voiceEntries: [],
    brainDumps: [],
    moodLogs: [],
    gratitudes: [],
    memories: [],
    memoryAlbums: [],
    soundtracks: [],
    habits: [],
    goals: [],
    dreamItems: [],
    affirmations: [],
    wins: [],
    letters: [],
    openWhenLetters: [],
    timeCapsules: [],
    dayPictures: [],
    monthlyChapters: [],
    scrapbooks: [],
    visionBoards: [],
    customPages: [],
    recapReflections: [],
    littleThings: [],
    littleGoals: [],
  };

  if (!supabase) return empty;
  const { data, error } = await supabase
    .from('diary_records')
    .select('id, collection, payload')
    .eq('user_id', userId);

  if (!error && data) {
    for (const row of data) {
      const col = row.collection as StoreName;
      if (col in empty && row.payload) {
        empty[col].push({ ...row.payload, userId });
      }
    }
  }

  // Also fetch backend-protected Future Letters & Time Capsules if tables are deployed
  try {
    const [{ data: lMeta }, { data: lBody }] = await Promise.all([
      supabase.from('future_letters_meta').select('*').eq('user_id', userId),
      supabase.from('future_letters_content').select('*').eq('user_id', userId),
    ]);
    if (lMeta && lMeta.length > 0) {
      const bodyMap = new Map((lBody || []).map((b) => [b.id, b]));
      empty.letters = lMeta.map((m) => {
        const b = bodyMap.get(m.id);
        return {
          id: m.id,
          userId,
          title: m.title,
          writtenDate: m.written_date,
          openDate: m.open_date,
          durationPreset: m.duration_preset,
          status: m.status,
          envelopeColor: m.envelope_color,
          openedAt: m.opened_at,
          createdAt: m.created_at,
          body: b?.body || '',
          attachments: b?.attachments || [],
          thoughtThen: b?.thought_then || '',
          lifeNow: b?.life_now || '',
        } satisfies FutureLetter;
      });
    }
  } catch {
    // Fallback to diary_records if separate locked tables are not deployed yet
  }

  try {
    const [{ data: cMeta }, { data: cBody }] = await Promise.all([
      supabase.from('time_capsules_meta').select('*').eq('user_id', userId),
      supabase.from('time_capsules_content').select('*').eq('user_id', userId),
    ]);
    if (cMeta && cMeta.length > 0) {
      const bodyMap = new Map((cBody || []).map((b) => [b.id, b]));
      empty.timeCapsules = cMeta.map((m) => {
        const b = bodyMap.get(m.id);
        return {
          id: m.id,
          userId,
          title: m.title,
          description: m.description,
          creationDate: m.creation_date,
          unlockDate: m.unlock_date,
          coverColor: m.cover_color,
          coverSticker: m.cover_sticker,
          status: m.status,
          openedAt: m.opened_at,
          createdAt: m.created_at,
          updatedAt: m.updated_at,
          prediction: b?.prediction || '',
          attachments: b?.attachments || [],
          reflectionAfterOpening: b?.reflection_after_opening || '',
        } satisfies TimeCapsule;
      });
    }
  } catch {
    // Fallback to diary_records
  }

  return empty;
}

export async function upsertCloudRecord(
  userId: string,
  collection: StoreName,
  record: { id: string; date?: string } & Record<string, unknown>
) {
  if (!supabase) return;

  if (collection === 'letters') {
    const l = record as unknown as FutureLetter;
    const { error: metaErr } = await supabase.from('future_letters_meta').upsert(
      {
        id: l.id,
        user_id: userId,
        title: l.title,
        written_date: l.writtenDate,
        open_date: l.openDate,
        duration_preset: l.durationPreset || 'custom',
        status: l.status || 'sealed',
        envelope_color: l.envelopeColor || '#FADADD',
        opened_at: l.openedAt || null,
        created_at: l.createdAt,
      },
      { onConflict: 'user_id,id' }
    );
    if (!metaErr) {
      await supabase.from('future_letters_content').upsert(
        {
          id: l.id,
          user_id: userId,
          body: l.body || '',
          attachments: l.attachments || [],
          thought_then: l.thoughtThen || '',
          life_now: l.lifeNow || '',
        },
        { onConflict: 'user_id,id' }
      );
      return;
    }
  }

  if (collection === 'timeCapsules') {
    const c = record as unknown as TimeCapsule;
    const { error: metaErr } = await supabase.from('time_capsules_meta').upsert(
      {
        id: c.id,
        user_id: userId,
        title: c.title,
        description: c.description || '',
        creation_date: c.creationDate,
        unlock_date: c.unlockDate,
        cover_color: c.coverColor,
        cover_sticker: c.coverSticker,
        status: c.status,
        opened_at: c.openedAt || null,
        created_at: c.createdAt,
        updated_at: c.updatedAt,
      },
      { onConflict: 'user_id,id' }
    );
    if (!metaErr) {
      await supabase.from('time_capsules_content').upsert(
        {
          id: c.id,
          user_id: userId,
          prediction: c.prediction || '',
          attachments: c.attachments || [],
          reflection_after_opening: c.reflectionAfterOpening || '',
        },
        { onConflict: 'user_id,id' }
      );
      return;
    }
  }

  const { error } = await supabase.from('diary_records').upsert(
    {
      id: record.id,
      user_id: userId,
      collection,
      record_date: record.date || '',
      payload: { ...record, userId },
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,collection,id' }
  );
  if (error) {
    console.warn(`[Dear Diary Sync] Could not sync ${collection}/${record.id}:`, error.message);
  }
}

export async function deleteCloudRecord(userId: string, collection: StoreName, id: string) {
  if (!supabase) return;
  if (collection === 'letters') {
    await supabase.from('future_letters_meta').delete().eq('user_id', userId).eq('id', id);
  }
  if (collection === 'timeCapsules') {
    await supabase.from('time_capsules_meta').delete().eq('user_id', userId).eq('id', id);
  }
  await supabase
    .from('diary_records')
    .delete()
    .eq('user_id', userId)
    .eq('collection', collection)
    .eq('id', id);
}

export async function bulkMigrateLocalRecordsToCloud(
  userId: string,
  stores: Partial<Record<StoreName, ({ id: string; date?: string } & Record<string, unknown>)[]>>
) {
  if (!supabase) return 0;
  let total = 0;

  for (const [collection, items] of Object.entries(stores)) {
    if (!items || items.length === 0) continue;
    for (const item of items) {
      await upsertCloudRecord(userId, collection as StoreName, item);
      total++;
    }
  }
  return total;
}

export async function uploadMediaDataUrl(
  userId: string,
  folder: 'photos' | 'audio' | 'avatars',
  filename: string,
  dataUrl: string
): Promise<{ storagePath: string; signedUrl: string } | null> {
  if (!supabase || !dataUrl.startsWith('data:')) return null;
  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const path = `${userId}/${folder}/${Date.now()}-${filename}`;
    const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, blob, {
      upsert: true,
      contentType: blob.type || undefined,
    });
    if (error) return null;

    const { data: signedData } = await supabase.storage
      .from(MEDIA_BUCKET)
      .createSignedUrl(path, 60 * 60 * 24 * 365);

    return {
      storagePath: path,
      signedUrl: signedData?.signedUrl || '',
    };
  } catch {
    return null;
  }
}

export async function deleteOwnSupabaseAccount(): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Not connected.' };
  const { error } = await supabase.rpc('delete_own_account');
  if (error) {
    return { error: error.message };
  }
  await supabase.auth.signOut();
  return { error: null };
}

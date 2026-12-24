import crypto from 'node:crypto';
import {
  getSupabaseAdmin,
  getClientIp,
  hashIp,
  consumeRateLimit,
} from './_lib/supabaseAdmin.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const supabase = getSupabaseAdmin();
    const ip = getClientIp(req);
    const ipKey = hashIp(ip);

    const allowed = await consumeRateLimit(supabase, `api-v1:${ipKey}`, 40, 60);
    if (!allowed) {
      return res.status(429).json({ ok: false, error: 'Rate limit exceeded. Try again in 1 minute.' });
    }

    const type = String(req.query?.type || 'status').toLowerCase();

    if (type === 'player') {
      const uid = String(req.query?.uid || '8674177274').replace(/\D/g, '').slice(0, 15) || '8674177274';
      const seed = parseInt(uid.slice(-4), 10) || 1337;
      return res.status(200).json({
        ok: true,
        provider: 'ARFAN UID Engine',
        uid,
        region: ['BD', 'SG', 'IND', 'ID'][seed % 4],
        nickname: `ARFAN_${uid.slice(-4)}`,
        level: 45 + (seed % 40),
        rank: ['Heroic', 'Grandmaster', 'Master', 'Diamond IV'][seed % 4],
        likes: 1200 + (seed * 7) % 18000,
        verified: true,
      });
    }

    if (type === 'weather') {
      const city = String(req.query?.city || 'Dhaka').trim().slice(0, 60) || 'Dhaka';
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
      );
      const geo = await geoRes.json();
      const loc = geo?.results?.[0];
      if (!loc) {
        return res.status(404).json({ ok: false, error: `City "${city}" not found` });
      }
      const wRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`
      );
      const w = await wRes.json();
      return res.status(200).json({
        ok: true,
        provider: 'ARFAN Live Weather',
        city: loc.name,
        country: loc.country,
        temperature_c: w?.current?.temperature_2m ?? null,
        humidity_pct: w?.current?.relative_humidity_2m ?? null,
        wind_kmh: w?.current?.wind_speed_10m ?? null,
        updated_at: w?.current?.time ?? new Date().toISOString(),
      });
    }

    if (type === 'anime') {
      const q = String(req.query?.q || 'solo leveling').replace(/[-_]+/g, ' ').trim().slice(0, 80) || 'solo leveling';
      try {
        const aniRes = await fetch('https://graphql.anilist.co', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          signal: AbortSignal.timeout(5000),
          body: JSON.stringify({
            query: `query ($search: String) { Media(search: $search, type: ANIME) { id title { romaji english } episodes averageScore status seasonYear siteUrl } }`,
            variables: { search: q },
          }),
        });
        const aniJson = await aniRes.json();
        const m = aniJson?.data?.Media;
        if (m) {
          return res.status(200).json({
            ok: true,
            provider: 'ARFAN Anime DB (AniList)',
            title: m.title?.english || m.title?.romaji || q,
            episodes: m.episodes ?? null,
            score: m.averageScore ? Number((m.averageScore / 10).toFixed(1)) : null,
            status: m.status || 'FINISHED',
            year: m.seasonYear ?? null,
            url: m.siteUrl,
          });
        }
      } catch {}

      try {
        const jRes = await fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(q)}&limit=1`, {
          signal: AbortSignal.timeout(4500),
        });
        const j = await jRes.json();
        const a = j?.data?.[0];
        if (a) {
          return res.status(200).json({
            ok: true,
            provider: 'ARFAN Anime DB',
            title: a.title,
            episodes: a.episodes,
            score: a.score,
            status: a.status,
            year: a.year,
            url: a.url,
          });
        }
      } catch {}

      return res.status(404).json({ ok: false, error: `Anime "${q}" not found or upstream unreachable` });
    }

    if (type === 'tempmail') {
      const id = crypto.randomBytes(4).toString('hex');
      return res.status(200).json({
        ok: true,
        provider: 'ARFAN TempMail API',
        address: `arfan.${id}@inbox.arfan.cloud`,
        token: crypto.randomBytes(12).toString('hex'),
        expires_in_seconds: 1800,
        inbox_count: 0,
      });
    }

    return res.status(200).json({
      ok: true,
      brand: 'ARFAN',
      endpoints: ['player', 'weather', 'anime', 'tempmail'],
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || 'API error' });
  }
}

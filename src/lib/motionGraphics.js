const ALLOWED_ANIMATIONS = new Set([
  'none',
  'fade',
  'slide-up',
  'slide-left',
  'zoom-in',
  'pop',
]);

const ALLOWED_ASPECT_RATIOS = new Set([
  '16:9',
  '9:16',
  '1:1',
  '4:5',
]);

const DEFAULT_COLOR = '#EAF7FF';
const DEFAULT_ACCENT = '#00E5C3';

export function formatTime(ms) {
  const value = Number(ms);

  if (!Number.isFinite(value) || value < 0) {
    return '00:00:00';
  }

  const total = Math.floor(value / 1000);

  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;

  return [
    String(hours).padStart(2, '0'),
    String(minutes).padStart(2, '0'),
    String(seconds).padStart(2, '0'),
  ].join(':');
}

export function parseSrt(input = '') {
  const normalized = String(input)
    .replace(/^\uFEFF/, '')
    .replace(/\r/g, '')
    .trim();

  if (!normalized) return [];

  const blocks = normalized.split(/\n\s*\n/);
  const cues = [];

  const toMs = (value) => {
    const match = String(value || '').match(
      /^(\d{2}):(\d{2}):(\d{2})[,.](\d{3})$/
    );

    if (!match) return NaN;

    return (
      (
        (
          Number(match[1]) * 60 +
          Number(match[2])
        ) * 60 +
        Number(match[3])
      ) * 1000
    ) + Number(match[4]);
  };

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const timeIndex = lines.findIndex((line) =>
      line.includes('-->')
    );

    if (timeIndex < 0) continue;

    const timeParts = lines[timeIndex]
      .split('-->')
      .map((part) => part.trim().split(/\s+/)[0]);

    if (timeParts.length !== 2) continue;

    const startMs = toMs(timeParts[0]);
    const endMs = toMs(timeParts[1]);

    const text = lines
      .slice(timeIndex + 1)
      .join(' ')
      .replace(/<[^>]*>/g, '')
      .trim();

    if (
      Number.isFinite(startMs) &&
      Number.isFinite(endMs) &&
      endMs > startMs &&
      text
    ) {
      cues.push({
        id: `cue-${cues.length + 1}`,
        startMs,
        endMs,
        text,
      });
    }
  }

  return cues.sort((a, b) => a.startMs - b.startMs);
}

export function validateMotionProject(value) {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value)
  ) {
    throw new Error('JSON must be a valid object.');
  }

  if (value.version !== 1) {
    throw new Error('Unsupported JSON version. Use version: 1.');
  }

  if (
    !Array.isArray(value.scenes) ||
    value.scenes.length < 1 ||
    value.scenes.length > 300
  ) {
    throw new Error('Scenes must contain 1–300 scenes.');
  }

  const scenes = value.scenes.map((scene, index) => {
    if (
      !scene ||
      typeof scene !== 'object' ||
      Array.isArray(scene)
    ) {
      throw new Error(`Scene ${index + 1} is invalid.`);
    }

    const startMs = Number(scene.startMs);
    const endMs = Number(scene.endMs);

    if (
      !Number.isFinite(startMs) ||
      !Number.isFinite(endMs) ||
      startMs < 0 ||
      endMs <= startMs
    ) {
      throw new Error(
        `Scene ${index + 1} has invalid timing.`
      );
    }

    const animation = ALLOWED_ANIMATIONS.has(scene.animation)
      ? scene.animation
      : 'fade';

    const color =
      typeof scene.color === 'string' &&
      /^#[0-9a-fA-F]{6}$/.test(scene.color)
        ? scene.color
        : DEFAULT_COLOR;

    const accent =
      typeof scene.accent === 'string' &&
      /^#[0-9a-fA-F]{6}$/.test(scene.accent)
        ? scene.accent
        : DEFAULT_ACCENT;

    const assetUrl =
      typeof scene.assetUrl === 'string' &&
      /^https:\/\//i.test(scene.assetUrl)
        ? scene.assetUrl
        : '';

    return {
      id: String(scene.id || `scene-${index + 1}`).slice(0, 80),
      startMs,
      endMs,
      title: String(scene.title || '').slice(0, 120),
      text: String(scene.text || '').slice(0, 1200),
      animation,
      color,
      accent,
      assetUrl,
    };
  });

  return {
    version: 1,
    title: String(
      value.title || 'Untitled Motion Project'
    ).slice(0, 120),

    aspectRatio: ALLOWED_ASPECT_RATIOS.has(value.aspectRatio)
      ? value.aspectRatio
      : '16:9',

    musicTrackId:
      typeof value.musicTrackId === 'string'
        ? value.musicTrackId.slice(0, 80)
        : '',

    scenes,
  };
}

export function makeClaudePrompt({
  title = '',
  brief = '',
  script = '',
  cues = [],
  assets = [],
  aspectRatio = '16:9',
  musicTracks = [],
} = {}) {
  const safeCues = Array.isArray(cues) ? cues : [];
  const safeAssets = Array.isArray(assets) ? assets : [];
  const safeMusicTracks = Array.isArray(musicTracks)
    ? musicTracks
    : [];

  const safeAspectRatio = ALLOWED_ASPECT_RATIOS.has(aspectRatio)
    ? aspectRatio
    : '16:9';

  const cueText = safeCues
    .map((cue) => {
      return `${formatTime(cue.startMs)} --> ${formatTime(
        cue.endMs
      )} | ${String(cue.text || '')}`;
    })
    .join('\n');

  const musicText = safeMusicTracks
    .map((track) => {
      return [
        `- id=${track.id || ''}`,
        `title=${track.title || ''}`,
        `mood=${track.mood || ''}`,
        `license=${track.license_name || ''}`,
        `url=${track.audio_url || ''}`,
      ].join(' | ');
    })
    .join('\n');

  const assetText = safeAssets
    .map((asset) => {
      return `- ${asset.name || 'Asset'} | ${
        asset.kind || 'media'
      } | ${asset.url || ''}`;
    })
    .join('\n');

  return `You are a professional motion-graphics art director.

Return ONLY valid JSON.
Do not include Markdown fences, explanations, or commentary.

PROJECT: ${title || 'Untitled Motion Project'}

FORMAT: ${safeAspectRatio}

CREATIVE BRIEF:
${brief || 'Create a polished kinetic-typography explainer.'}

SCRIPT:
${script || '(Use the SRT text below)'}

SRT TIMING:
Preserve every supplied timestamp exactly.
Do not shift the timing.

${cueText || '(No SRT supplied; create sensible scenes from the script.)'}

AVAILABLE ASSETS:
Use only the exact URLs supplied below.
Never invent URLs.

${assetText || '(No uploaded assets)'}

ADMIN-CURATED MUSIC:
Choose one suitable track ID from the list.
Do not invent a track ID.

${musicText || '(No approved music tracks available)'}

STYLE DIRECTION:
Premium dark navy / near-black backgrounds.
Vivid cyan and green accents.
High-contrast kinetic typography.
Clean infographic cards.
Subtle glow effects.
Readable short text.
Clear visual hierarchy.
Safe margins.
Purposeful transitions.

OUTPUT FORMAT:
Return one valid JSON object using this structure:

{
  "version": 1,
  "title": "Project title",
  "aspectRatio": "${safeAspectRatio}",
  "musicTrackId": "",
  "scenes": [
    {
      "id": "scene-1",
      "startMs": 0,
      "endMs": 4000,
      "title": "Optional small label",
      "text": "Main on-screen text",
      "animation": "fade",
      "color": "#EAF7FF",
      "accent": "#00E5C3",
      "assetUrl": ""
    }
  ]
}

STRICT RULES:
1. version must be the number 1.
2. Create between 1 and 300 scenes.
3. startMs and endMs must be integer milliseconds.
4. Every scene must have endMs greater than startMs.
5. Preserve all supplied SRT timestamps exactly.
6. Avoid scene overlap unless deliberately required.
7. Allowed animations: none, fade, slide-up, slide-left, zoom-in, pop.
8. Colors must use six-digit HEX format.
9. Use only supplied asset URLs.
10. Use only an approved musicTrackId or an empty string.
11. Do not add Markdown code fences.
12. Return JSON only.`;
}

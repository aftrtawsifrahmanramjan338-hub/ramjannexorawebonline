export function parseSrt(input = '') {
  const normalized = String(input).replace(/\r/g, '').trim();
  if (!normalized) return [];
  const blocks = normalized.split(/\n\s*\n/);
  const cues = [];
  for (const block of blocks) {
    const lines = block.split('\n').map((line) => line.trim()).filter(Boolean);
    const timeIndex = lines.findIndex((line) => line.includes('-->'));
    if (timeIndex < 0) continue;
    const [startRaw, endRaw] = lines[timeIndex].split('-->').map((v) => v.trim().split(/\s+/)[0]);
    const toMs = (value) => {
      const match = value?.match(/^(\d{2}):(\d{2}):(\d{2}),(\d{3})$/);
      if (!match) return NaN;
      return (((Number(match[1]) * 60 + Number(match[2])) * 60 + Number(match[3])) * 1000) + Number(match[4]);
    };
    const startMs = toMs(startRaw);
    const endMs = toMs(endRaw);
    const text = lines.slice(timeIndex + 1).join(' ').replace(/<[^>]*>/g, '').trim();
    if (Number.isFinite(startMs) && Number.isFinite(endMs) && endMs > startMs && text) {
      cues.push({ id: `cue-${cues.length + 1}`, startMs, endMs, text });
    }
  }
  return cues.sort((a, b) => a.startMs - b.startMs);
}

export function validateMotionProject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('JSON must be an object.');
  if (value.version !== 1) throw new Error('Unsupported JSON version. Use version: 1.');
  if (!Array.isArray(value.scenes) || value.scenes.length < 1 || value.scenes.length > 300) throw new Error('scenes must contain 1–300 scenes.');
  const allowedAnimations = new Set(['none', 'fade', 'slide-up', 'slide-left', 'zoom-in', 'pop']);
  const scenes = value.scenes.map((scene, index) => {
    if (!scene || typeof scene !== 'object') throw new Error(`Scene ${index + 1} is invalid.`);
    const startMs = Number(scene.startMs);
    const endMs = Number(scene.endMs);
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || startMs < 0 || endMs <= startMs) throw new Error(`Scene ${index + 1} has invalid timing.`);
    const text = String(scene.text || '').slice(0, 1200);
    const animation = allowedAnimations.has(scene.animation) ? scene.animation : 'fade';
    const color = /^#[0-9a-fA-F]{6}$/.test(scene.color || '') ? scene.color : '#EAF7FF';
    const accent = /^#[0-9a-fA-F]{6}$/.test(scene.accent || '') ? scene.accent : '#00E5C3';
    const assetUrl = typeof scene.assetUrl === 'string' && /^https:\/\//i.test(scene.assetUrl) ? scene.assetUrl : '';
    return { id: String(scene.id || `scene-${index + 1}`).slice(0, 80), startMs, endMs, text, animation, color, accent, assetUrl, title: String(scene.title || '').slice(0, 120) };
  });
  return { version: 1, title: String(value.title || 'Untitled Motion Project').slice(0, 120), aspectRatio: ['16:9', '9:16', '1:1', '4:5'].includes(value.aspectRatio) ? value.aspectRatio : '16:9', musicTrackId: typeof value.musicTrackId === 'string' ? value.musicTrackId.slice(0, 80) : '', scenes };
}

export function makeClaudePrompt({ title, brief, script, cues, assets, aspectRatio, musicTracks = [] }) {
  const cueText = cues.map((cue) => `${formatTime(cue.startMs)} --> ${formatTime(cue.endMs)} | ${cue.text}`).join('\n');
  const musicText = musicTracks.map((track) => `- id=${track.id} | ${track.title} | mood=${track.mood} | license=${track.license_name} | url=${track.audio_url}`).join('\n');
  return `You are a professional motion-graphics art director. Return ONLY valid JSON. Do not include markdown fences or commentary.\n\nPROJECT: ${title || 'Untitled'}\nFORMAT: ${aspectRatio}\nCREATIVE BRIEF: ${brief || 'Create a polished kinetic-typography explainer.'}\nSCRIPT:\n${script || '(Use the SRT text below)'}\n\nSRT TIMING (preserve every timestamp exactly; do not shift timing):\n${cueText || '(No SRT supplied; create sensible scenes from the script.)'}\n\nAVAILABLE ASSETS (use only these URLs; never invent URLs):\n${assets.map((asset) => `- ${asset.name} | ${asset.kind} | ${asset.url}`).join('\n') || '(No uploaded assets)'}\n\nADMIN-CURATED MUSIC (choose one suitable track ID; do not invent a track):\n${musicText || '(No approved tracks available)'}\n\nSTYLE DIRECTION: premium dark navy / near-black backgrounds, vivid cyan and green accents, high-contrast kinetic typography, clean infographic cards, subtle glow, icons and image cards. This describes the desired output style, not the editing interface. Use readable short text, clear hierarchy, safe margins, purposeful transitions.\n\nReturn this exact structure: {"version":1,"title":"...","aspectRatio":"${aspectRatio}","musicTrackId":"approved track id or empty string","scenes":[{"id":"scene-1","startMs":0,"endMs":4000,"title":"optional small label","text":"main on-screen text","animation":"fade|slide-up|slide-left|zoom-in|pop|none","color":"#EAF7FF","accent":"#00E5C3","assetUrl":"one exact URL from available assets or empty string"}]}\n\nRules: version must be 1; 1–300 scenes; timestamps are integer milliseconds; scenes must not overlap unless deliberately needed; use only allowed animation names; preserve SRT timing; output JSON only.`;
}

export function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(total / 3600)).padStart(2, '0')}:${String(Math.floor((total % 3600) / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

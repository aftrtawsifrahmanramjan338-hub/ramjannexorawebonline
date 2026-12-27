import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Upload,
  FileText,
  Image as ImageIcon,
  Music2,
  Video,
  Sparkles,
  Copy,
  ExternalLink,
  Code2,
  Save,
  Play,
  Pause,
  Download,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Layers,
  WandSparkles,
} from 'lucide-react';

import { supabase } from '../lib/supabase';
import { uploadMotionAsset } from '../lib/motionUpload.js';
import {
  makeClaudePrompt,
  parseSrt,
  validateMotionProject,
  formatTime,
} from '../lib/motionGraphics';
import { useSite } from '../context/SiteContext';

const DEFAULT_SCENE = {
  id: 'scene-1',
  startMs: 0,
  endMs: 4000,
  title: 'INTRO',
  text: 'YOUR STORY STARTS HERE',
  animation: 'fade',
  color: '#EAF7FF',
  accent: '#00E5C3',
  assetUrl: '',
};

const buttonStyle =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/[0.13] disabled:cursor-not-allowed disabled:opacity-45';

const fieldStyle =
  'w-full rounded-xl border border-white/15 bg-[#081326] px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400';

function extractJsonObject(input) {
  let raw = String(input || '')
    .replace(/^\uFEFF/, '')
    .trim();

  if (!raw) {
    throw new Error('JSON বক্স খালি। Claude থেকে JSON Paste করুন।');
  }

  // Remove Markdown code fences.
  raw = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/i, '')
    .trim();

  // Find the first JSON object.
  const start = raw.indexOf('{');

  if (start === -1) {
    throw new Error('কোনো JSON Object পাওয়া যায়নি। সম্পূর্ণ JSON Paste করুন।');
  }

  let depth = 0;
  let inString = false;
  let escaped = false;
  let end = -1;

  // Find the matching closing brace without breaking on braces inside strings.
  for (let i = start; i < raw.length; i++) {
    const char = raw[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === '\\') {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }

      continue;
    }

    if (char === '"') {
      inString = true;
    } else if (char === '{') {
      depth++;
    } else if (char === '}') {
      depth--;

      if (depth === 0) {
        end = i;
        break;
      }
    }
  }

  if (end === -1) {
    throw new Error('JSON অসম্পূর্ণ। Claude থেকে সম্পূর্ণ JSON Copy করুন।');
  }

  return raw.slice(start, end + 1);
}

export default function MotionGraphicsMaker({ onBack }) {
  const { user, session, isVerified, setAuthModalOpen } = useSite();

  const [title, setTitle] = useState('My Motion Graphics Project');

  const [brief, setBrief] = useState(
    'Create an engaging explainer video with kinetic typography, infographic cards and smooth transitions.'
  );

  const [script, setScript] = useState('');
  const [srtText, setSrtText] = useState('');
  const [aspectRatio, setAspectRatio] = useState('16:9');

  const [assets, setAssets] = useState([]);
  const [musicTracks, setMusicTracks] = useState([]);
  const [selectedMusicId, setSelectedMusicId] = useState('');

  const [scenes, setScenes] = useState([DEFAULT_SCENE]);
  const [selectedScene, setSelectedScene] = useState(0);

  const [jsonText, setJsonText] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [playhead, setPlayhead] = useState(0);

  const [savedProjects, setSavedProjects] = useState([]);
  const [projectId, setProjectId] = useState(null);

  const [activeTab, setActiveTab] = useState('brief');
  const [uploadLabel, setUploadLabel] = useState('');

  const audioRef = useRef(null);
  const musicRef = useRef(null);
  const canvasRef = useRef(null);
  const timerRef = useRef(null);

  const duration = useMemo(
    () => Math.max(4000, ...scenes.map((s) => Number(s.endMs) || 0)),
    [scenes]
  );

  const currentSceneIndex = useMemo(() => {
    const index = scenes.findIndex(
      (s) => playhead >= s.startMs && playhead < s.endMs
    );

    return index < 0 ? 0 : index;
  }, [scenes, playhead]);

  const currentScene = scenes[currentSceneIndex] || DEFAULT_SCENE;
  const selected = scenes[selectedScene] || scenes[0] || DEFAULT_SCENE;

  const voiceAsset = assets.find((a) => a.kind === 'audio');

  const selectedMusic = musicTracks.find(
    (track) => track.id === selectedMusicId
  );

  useEffect(() => {
    if (!playing) return undefined;

    timerRef.current = window.setInterval(() => {
      setPlayhead((value) => {
        const next = value + 100;

        if (next >= duration) {
          setPlaying(false);
          return 0;
        }

        return next;
      });
    }, 100);

    return () => window.clearInterval(timerRef.current);
  }, [playing, duration]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.src = voiceAsset?.url || '';
      audioRef.current.load();
    }

    if (musicRef.current) {
      musicRef.current.src = selectedMusic?.audio_url || '';
      musicRef.current.load();
    }
  }, [voiceAsset?.url, selectedMusic?.audio_url]);

  useEffect(() => {
    if (!playing) return;

    [audioRef.current, musicRef.current].forEach((player) => {
      if (player && player.src) {
        player.currentTime = playhead / 1000;
        player.play().catch(() => {});
      }
    });
  }, [playing, voiceAsset?.url, selectedMusic?.audio_url]);

  useEffect(() => {
    if (!playing) {
      audioRef.current?.pause();
      musicRef.current?.pause();
    }
  }, [playing]);

  const handleUpload = async (event) => {
    const files = Array.from(event.target.files || []);

    event.target.value = '';

    if (!files.length) return;

    if (!user || !session?.access_token) {
      setError('ফাইল আপলোড করতে আগে Login করুন।');
      setAuthModalOpen?.(true);
      return;
    }

    if (!isVerified) {
      setError('ফাইল আপলোডের জন্য Verified account প্রয়োজন।');
      return;
    }

    setBusy(true);
    setError('');
    setNotice('');

    try {
      const added = [];

      for (const file of files) {
        setUploadLabel(`Uploading ${file.name}…`);

        const localText = /\.(srt|txt)$/i.test(file.name)
          ? await file.text()
          : '';

        const meta = await uploadMotionAsset(file);

        added.push(meta);

        if (supabase) {
          const { error: dbError } = await supabase
            .from('motion_assets')
            .insert({
              user_id: user.id,
              name: meta.name,
              kind: meta.kind,
              url: meta.url,
              public_id: meta.publicId,
              resource_type: meta.resourceType,
              bytes: meta.bytes,
              metadata: {
                format: meta.format,
                duration: meta.duration,
                width: meta.width,
                height: meta.height,
              },
            });

          if (dbError) throw dbError;
        }

        if (meta.kind === 'subtitle') {
          setSrtText(localText);

          const cues = parseSrt(localText);

          if (cues.length) {
            setScenes(
              cues.map((cue, i) => ({
                ...DEFAULT_SCENE,
                id: cue.id,
                startMs: cue.startMs,
                endMs: cue.endMs,
                title: `SCENE ${String(i + 1).padStart(2, '0')}`,
                text: cue.text,
                animation: i % 2 ? 'slide-up' : 'fade',
              }))
            );

            setSelectedScene(0);

            setNotice(
              `${cues.length}টি subtitle cue পাওয়া গেছে এবং timing অনুযায়ী scene তৈরি হয়েছে।`
            );
          } else {
            setError(
              'SRT ফাইল পড়া গেছে, কিন্তু valid timestamp পাওয়া যায়নি।'
            );
          }
        }
      }

      setAssets((prev) => [...prev, ...added]);

      setNotice(
        (prev) => prev || `${added.length}টি ফাইল সফলভাবে আপলোড হয়েছে।`
      );
    } catch (e) {
      setError(e.message || 'Upload failed.');
    } finally {
      setBusy(false);
      setUploadLabel('');
    }
  };

  const generateFromSrt = () => {
    const cues = parseSrt(srtText);

    if (!cues.length) {
      setError('Valid SRT timestamp পাওয়া যায়নি।');
      return;
    }

    setScenes(
      cues.map((cue, i) => ({
        ...DEFAULT_SCENE,
        id: cue.id,
        startMs: cue.startMs,
        endMs: cue.endMs,
        title: `SCENE ${String(i + 1).padStart(2, '0')}`,
        text: cue.text,
        animation: i % 2 ? 'slide-up' : 'fade',
      }))
    );

    setSelectedScene(0);
    setPlayhead(0);
    setPlaying(false);
    setError('');

    setNotice(
      `${cues.length}টি scene SRT timing অনুযায়ী তৈরি হয়েছে।`
    );
  };

  const buildPrompt = () => {
    try {
      const prompt = makeClaudePrompt({
        title,
        brief,
        script,
        cues: parseSrt(srtText),
        assets,
        aspectRatio,
        musicTracks,
      });

      setJsonText(prompt);
      setActiveTab('claude');
      setError('');
      setNotice('Claude-এর জন্য Prompt তৈরি হয়েছে। Copy করে Claude-এ দিন।');
    } catch (e) {
      setError(e.message || 'Prompt তৈরি করা যায়নি।');
    }
  };

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
      setNotice('Prompt কপি হয়েছে। এবার Claude খুলুন।');
      setError('');
    } catch {
      setError('Clipboard permission পাওয়া যায়নি। Text select করে Copy করুন।');
    }
  };

  // Improved JSON Import.
  const importJson = () => {
    try {
      setError('');
      setNotice('');

      const extractedJson = extractJsonObject(jsonText);

      const rawData = JSON.parse(extractedJson);

      const parsed = validateMotionProject(rawData);

      if (!Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
        throw new Error('JSON-এ কোনো valid Scene পাওয়া যায়নি।');
      }

      setTitle(parsed.title || 'My Motion Graphics Project');
      setAspectRatio(parsed.aspectRatio || '16:9');

      setSelectedMusicId(parsed.musicTrackId || '');

      setScenes(parsed.scenes);
      setSelectedScene(0);
      setPlayhead(0);
      setPlaying(false);

      setError('');

      setNotice(
        `${parsed.scenes.length}টি Scene সফলভাবে Import হয়েছে!`
      );

      setActiveTab('edit');
    } catch (e) {
      console.error('Motion Studio JSON Import Error:', e);

      if (e instanceof SyntaxError) {
        setError(
          `JSON Format ভুল: ${e.message}। Claude থেকে সম্পূর্ণ JSON Copy করে আবার Paste করুন।`
        );
      } else {
        setError(e.message || 'JSON Import ব্যর্থ হয়েছে।');
      }
    }
  };

  const updateScene = (key, value) => {
    setScenes((prev) =>
      prev.map((scene, i) =>
        i === selectedScene
          ? { ...scene, [key]: value }
          : scene
      )
    );
  };

  const addScene = () => {
    const last = scenes[scenes.length - 1] || DEFAULT_SCENE;

    const next = {
      ...DEFAULT_SCENE,
      id: `scene-${Date.now()}`,
      startMs: last.endMs,
      endMs: last.endMs + 4000,
      text: 'NEW SCENE',
    };

    setScenes((prev) => [...prev, next]);
    setSelectedScene(scenes.length);
  };

  const deleteScene = () => {
    if (scenes.length <= 1) return;

    setScenes((prev) =>
      prev.filter((_, i) => i !== selectedScene)
    );

    setSelectedScene(Math.max(0, selectedScene - 1));
  };

  const saveProject = async () => {
    if (!user || !supabase) {
      setError('Project Save করতে Login এবং Supabase connection প্রয়োজন।');
      setAuthModalOpen?.(true);
      return;
    }

    setBusy(true);
    setError('');

    const projectData = {
      version: 1,
      title,
      brief,
      script,
      srtText,
      aspectRatio,
      assets,
      selectedMusicId,
      scenes,
    };

    try {
      const payload = {
        user_id: user.id,
        title,
        project_data: projectData,
        updated_at: new Date().toISOString(),
      };

      const query = projectId
        ? supabase
            .from('motion_projects')
            .update(payload)
            .eq('id', projectId)
            .select()
            .single()
        : supabase
            .from('motion_projects')
            .insert(payload)
            .select()
            .single();

      const { data, error: saveError } = await query;

      if (saveError) throw saveError;

      setProjectId(data.id);
      setNotice('Project Supabase-এ Save হয়েছে।');

      await loadProjects();
    } catch (e) {
      setError(e.message || 'Project save failed.');
    } finally {
      setBusy(false);
    }
  };

  const loadProjects = async () => {
    if (!user || !supabase) return;

    const { data, error: loadError } = await supabase
      .from('motion_projects')
      .select('id,title,updated_at')
      .order('updated_at', { ascending: false })
      .limit(20);

    if (!loadError) {
      setSavedProjects(data || []);
    }
  };

  useEffect(() => {
    loadProjects();
  }, [user?.id]);

  useEffect(() => {
    if (!supabase || !user) return;

    supabase
      .from('motion_music_library')
      .select(
        'id,title,mood,audio_url,license_name,license_url,attribution'
      )
      .eq('is_active', true)
      .then(({ data }) => setMusicTracks(data || []));
  }, [user?.id]);

  const openProject = async (id) => {
    if (!supabase || !user) {
      setError('Project Load করতে Login প্রয়োজন।');
      return;
    }

    const { data, error: loadError } = await supabase
      .from('motion_projects')
      .select('*')
      .eq('id', id)
      .single();

    if (loadError) {
      setError(loadError.message);
      return;
    }

    const p = data.project_data || {};

    setProjectId(data.id);
    setTitle(p.title || data.title);
    setBrief(p.brief || '');
    setScript(p.script || '');
    setSrtText(p.srtText || '');
    setAspectRatio(p.aspectRatio || '16:9');
    setSelectedMusicId(p.selectedMusicId || '');
    setAssets(p.assets || []);
    setScenes(p.scenes || [DEFAULT_SCENE]);
    setSelectedScene(0);
    setPlayhead(0);
    setPlaying(false);

    setError('');
    setNotice('Project লোড হয়েছে।');
    setActiveTab('edit');
  };

  const exportWebM = async () => {
    const canvas = canvasRef.current;

    if (!canvas || !window.MediaRecorder) {
      setError('এই Browser-এ WebM export support নেই।');
      return;
    }

    setBusy(true);
    setError('');
    setNotice('ভিডিও Render হচ্ছে… Tab খোলা রাখুন।');

    const ratio =
      aspectRatio === '9:16'
        ? [720, 1280]
        : aspectRatio === '1:1'
          ? [1080, 1080]
          : aspectRatio === '4:5'
            ? [864, 1080]
            : [1920, 1080];

    canvas.width = ratio[0];
    canvas.height = ratio[1];

    const ctx = canvas.getContext('2d');
    const stream = canvas.captureStream(30);

    let audioContext;
    let audioDestination;

    const exportPlayers = [];

    try {
      const sources = [
        voiceAsset?.url,
        selectedMusic?.audio_url,
      ].filter(Boolean);

      if (sources.length) {
        audioContext = new AudioContext();

        audioDestination =
          audioContext.createMediaStreamDestination();

        sources.forEach((url) => {
          const player = new Audio();

          player.crossOrigin = 'anonymous';
          player.src = url;
          player.preload = 'auto';

          const source =
            audioContext.createMediaElementSource(player);

          source.connect(audioDestination);
          source.connect(audioContext.destination);

          exportPlayers.push(player);
        });

        audioDestination.stream
          .getAudioTracks()
          .forEach((track) => stream.addTrack(track));
      }
    } catch {
      // Export can continue silently if browser blocks cross-origin audio capture.
    }

    const mimeType = MediaRecorder.isTypeSupported(
      'video/webm;codecs=vp9'
    )
      ? 'video/webm;codecs=vp9'
      : 'video/webm';

    let recorder;

    try {
      recorder = new MediaRecorder(stream, { mimeType });
    } catch (e) {
      setBusy(false);
      setError(e.message || 'WebM Recorder চালু করা যায়নি।');
      return;
    }

    const chunks = [];

    recorder.ondataavailable = (event) => {
      if (event.data.size) chunks.push(event.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;

      a.download = `${(title || 'motion-project').replace(
        /[^a-z0-9-_]/gi,
        '-'
      )}.webm`;

      a.click();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setBusy(false);

      setNotice(
        'WebM Export সম্পন্ন। MP4 export পরবর্তী ধাপে যুক্ত করা যাবে।'
      );

      exportPlayers.forEach((player) => player.pause());

      if (audioContext) {
        audioContext.close().catch(() => {});
      }
    };

    const start = performance.now();

    exportPlayers.forEach((player) => {
      player.currentTime = 0;
      player.play().catch(() => {});
    });

    recorder.start();

    const draw = (now) => {
      const ms = now - start;

      const scene =
        scenes.find(
          (s) => ms >= s.startMs && ms < s.endMs
        ) || scenes[scenes.length - 1];

      const progress = Math.min(
        1,
        Math.max(
          0,
          (ms - scene.startMs) /
            Math.max(1, scene.endMs - scene.startMs)
        )
      );

      ctx.fillStyle = '#061226';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const glow = ctx.createRadialGradient(
        canvas.width * 0.5,
        canvas.height * 0.45,
        10,
        canvas.width * 0.5,
        canvas.height * 0.45,
        canvas.width * 0.7
      );

      glow.addColorStop(0, '#12354a');
      glow.addColorStop(1, '#061226');

      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.globalAlpha = 0.9;
      ctx.fillStyle = scene.accent || '#00E5C3';

      ctx.fillRect(
        canvas.width * 0.08,
        canvas.height * 0.18,
        canvas.width * 0.12,
        Math.max(5, canvas.height * 0.008)
      );

      ctx.globalAlpha = 1;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.fillStyle = scene.accent || '#00E5C3';

      ctx.font = `700 ${Math.round(
        canvas.width * 0.024
      )}px Arial`;

      ctx.fillText(
        scene.title || 'MOTION GRAPHICS',
        canvas.width / 2,
        canvas.height * 0.34
      );

      const fontSize = Math.round(canvas.width * 0.055);

      ctx.fillStyle = scene.color || '#EAF7FF';
      ctx.font = `800 ${fontSize}px Arial`;

      const words = String(scene.text || '').split(/\s+/);
      const lines = [];

      let line = '';

      words.forEach((word) => {
        const test = line ? `${line} ${word}` : word;

        if (
          ctx.measureText(test).width >
            canvas.width * 0.82 &&
          line
        ) {
          lines.push(line);
          line = word;
        } else {
          line = test;
        }
      });

      if (line) lines.push(line);

      const lineHeight = fontSize * 1.22;

      const top =
        canvas.height * 0.52 -
        ((lines.length - 1) * lineHeight) / 2;

      lines.slice(0, 5).forEach((item, i) => {
        ctx.fillText(
          item,
          canvas.width / 2,
          top + i * lineHeight
        );
      });

      ctx.globalAlpha = 0.7;
      ctx.fillStyle = '#9CB5C9';

      ctx.font = `500 ${Math.round(
        canvas.width * 0.012
      )}px Arial`;

      ctx.fillText(
        `${title}  •  ${formatTime(ms)}`,
        canvas.width / 2,
        canvas.height * 0.9
      );

      ctx.globalAlpha = 1;

      setPlayhead(ms);

      if (ms < duration) {
        requestAnimationFrame(draw);
      } else {
        recorder.stop();
      }
    };

    requestAnimationFrame(draw);
  };

  return (
    <div className="relative z-30 min-h-screen bg-[#050b17] px-3 py-5 text-white sm:px-6 sm:py-8">
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button className={buttonStyle} onClick={onBack}>
              <ArrowLeft size={16} /> Back
            </button>

            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.25em] text-cyan-300">
                <WandSparkles size={15} /> Nexora Motion Studio
              </div>

              <h1 className="mt-1 text-2xl font-black sm:text-3xl">
                Motion Graphics Maker
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              className={buttonStyle}
              onClick={saveProject}
              disabled={busy}
            >
              <Save size={15} /> Save Project
            </button>

            <button
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-300 px-4 py-2.5 text-sm font-black text-[#061226] disabled:opacity-50"
              onClick={exportWebM}
              disabled={busy}
            >
              <Download size={15} /> Export WebM
            </button>
          </div>
        </div>

        {(notice || error) && (
          <div
            className={`mb-4 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${
              error
                ? 'border-rose-400/30 bg-rose-500/10 text-rose-200'
                : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
            }`}
          >
            {error ? (
              <AlertCircle size={17} />
            ) : (
              <CheckCircle2 size={17} />
            )}

            <span>{error || notice}</span>
          </div>
        )}

        <div className="mb-4 flex flex-wrap gap-2">
          {[
            ['brief', 'Project & Assets'],
            ['claude', 'Claude AI'],
            ['edit', 'Scene Editor'],
            ['projects', 'My Projects'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`rounded-xl px-4 py-2 text-sm font-bold ${
                activeTab === id
                  ? 'bg-cyan-300 text-slate-950'
                  : 'border border-white/10 bg-white/[.05] text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'brief' && (
          <div className="grid gap-5 xl:grid-cols-[1.1fr_.9fr]">
            <section className="rounded-2xl border border-white/10 bg-white/[.04] p-4 sm:p-6">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold">
                <FileText className="text-cyan-300" size={19} />
                Project Brief
              </h2>

              <label className="mb-2 block text-xs font-bold text-slate-400">
                PROJECT TITLE
              </label>

              <input
                className={fieldStyle}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <label className="mb-2 mt-4 block text-xs font-bold text-slate-400">
                CREATIVE PROMPT
              </label>

              <textarea
                className={`${fieldStyle} min-h-24`}
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                placeholder="Describe your motion graphics concept…"
              />

              <label className="mb-2 mt-4 block text-xs font-bold text-slate-400">
                VIDEO SCRIPT
              </label>

              <textarea
                className={`${fieldStyle} min-h-28`}
                value={script}
                onChange={(e) => setScript(e.target.value)}
                placeholder="Paste narration / script here…"
              />

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold text-slate-400">
                    VIDEO RATIO
                  </label>

                  <select
                    className={fieldStyle}
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value)}
                  >
                    {['16:9', '9:16', '1:1', '4:5'].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-slate-400">
                    SRT SUBTITLE FILE
                  </label>

                  <label className={`${buttonStyle} w-full cursor-pointer`}>
                    <Upload size={15} /> Upload SRT/TXT

                    <input
                      type="file"
                      accept=".srt,.txt,text/plain"
                      className="hidden"
                      onChange={handleUpload}
                    />
                  </label>
                </div>
              </div>

              <label className="mb-2 mt-4 block text-xs font-bold text-slate-400">
                OR PASTE SRT CONTENT
              </label>

              <textarea
                className={`${fieldStyle} min-h-32 font-mono text-xs`}
                value={srtText}
                onChange={(e) => setSrtText(e.target.value)}
                placeholder={'1\n00:00:00,000 --> 00:00:03,000\nYour subtitle text…'}
              />

              <button
                className={`${buttonStyle} mt-3`}
                onClick={generateFromSrt}
              >
                <Layers size={15} /> Generate Scenes from SRT
              </button>
            </section>

            <section className="rounded-2xl border border-white/10 bg-white/[.04] p-4 sm:p-6">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold">
                <Upload className="text-emerald-300" size={19} />
                Upload Assets
              </h2>

              <p className="mb-4 text-sm leading-6 text-slate-400">
                Logo, images, voice/audio, video reference এবং SRT আপলোড করুন।
                Upload করতে Login এবং verified account লাগবে। প্রতিটি ফাইল
                সর্বোচ্চ 90 MB।
              </p>

              <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-cyan-300/35 bg-cyan-300/[.04] p-5 text-center hover:bg-cyan-300/[.08]">
                <Upload className="mb-2 text-cyan-300" size={28} />
                <b>Choose multiple assets</b>
                <span className="mt-1 text-xs text-slate-500">
                  Images • Audio • Video • SRT • TXT
                </span>

                <input
                  type="file"
                  multiple
                  accept="image/*,audio/*,video/*,.srt,.txt"
                  className="hidden"
                  onChange={handleUpload}
                />
              </label>

              {busy && (
                <p className="mt-3 text-xs text-cyan-200">
                  {uploadLabel || 'Processing…'}
                </p>
              )}

              <div className="mt-5">
                <label className="mb-2 block text-xs font-bold text-slate-400">
                  ADMIN-CURATED BACKGROUND MUSIC
                </label>

                <select
                  className={fieldStyle}
                  value={selectedMusicId}
                  onChange={(e) => setSelectedMusicId(e.target.value)}
                >
                  <option value="">Let Claude choose / no track selected</option>

                  {musicTracks.map((track) => (
                    <option key={track.id} value={track.id}>
                      {track.title} · {track.mood} · {track.license_name}
                    </option>
                  ))}
                </select>

                <p className="mt-1 text-[11px] text-slate-500">
                  Available approved tracks: {musicTracks.length}. Claude
                  prompt will include their IDs and license information.
                </p>
              </div>

              <div className="mt-5 space-y-2">
                {assets.map((asset, i) => (
                  <div
                    key={`${asset.publicId || asset.url}-${i}`}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-3"
                  >
                    {asset.kind === 'image' ? (
                      <ImageIcon className="text-cyan-300" />
                    ) : asset.kind === 'audio' ? (
                      <Music2 className="text-emerald-300" />
                    ) : asset.kind === 'video' ? (
                      <Video className="text-violet-300" />
                    ) : (
                      <FileText className="text-amber-300" />
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-bold">
                        {asset.name}
                      </div>

                      <div className="text-[11px] text-slate-500">
                        {asset.kind} • {Math.round((asset.bytes || 0) / 1024)} KB
                      </div>
                    </div>

                    <button
                      className="text-rose-300"
                      onClick={() =>
                        setAssets((prev) =>
                          prev.filter((_, index) => index !== i)
                        )
                      }
                      title="Remove from project"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <button
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-300 px-4 py-3 font-black text-slate-950"
                onClick={buildPrompt}
              >
                <Sparkles size={17} /> Generate Claude Prompt
              </button>
            </section>
          </div>
        )}

        {activeTab === 'claude' && (
          <section className="rounded-2xl border border-white/10 bg-white/[.04] p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-black">Claude Web Workflow</h2>

                <p className="mt-1 text-sm text-slate-400">
                  Prompt কপি করে Claude-এ দিন। Claude থেকে পাওয়া JSON নিচের
                  বক্সে Paste করুন।
                </p>
              </div>

              <div className="flex gap-2">
                <button className={buttonStyle} onClick={copyPrompt}>
                  <Copy size={15} /> Copy Prompt
                </button>

                <a
                  className={`${buttonStyle} no-underline`}
                  href="https://claude.ai/new"
                  target="_blank"
                  rel="noreferrer"
                >
                  Go To Claude <ExternalLink size={14} />
                </a>
              </div>
            </div>

            <textarea
              className={`${fieldStyle} min-h-56 font-mono text-xs`}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder="এখানে Prompt তৈরি হবে; পরে Claude-এর JSON paste করুন…"
            />

            <div className="mt-4 flex flex-wrap gap-2">
              <button className={buttonStyle} onClick={buildPrompt}>
                <Sparkles size={15} /> Rebuild Prompt
              </button>

              <button
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-300 px-4 py-2.5 text-sm font-black text-slate-950"
                onClick={importJson}
              >
                <Code2 size={15} /> Import JSON to Editor
              </button>
            </div>

            <p className="mt-4 text-xs leading-5 text-amber-200/80">
              নোট: Claude Web-এ ফাইলগুলো নিজে Attach করতে হবে। SRT prompt-এর
              মধ্যে যাবে; uploaded voice/audio website-এ থাকবে এবং
              preview/export-এ ব্যবহার হবে।
            </p>
          </section>
        )}

        {activeTab === 'edit' && (
          <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
            <section className="rounded-2xl border border-white/10 bg-white/[.04] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-extrabold">Live Preview</h2>

                <div className="flex gap-2">
                  <button
                    className={buttonStyle}
                    onClick={() => {
                      setPlayhead(0);
                      setPlaying(false);
                    }}
                  >
                    <span>↺</span> Reset
                  </button>

                  <button
                    className={buttonStyle}
                    onClick={() => setPlaying((v) => !v)}
                  >
                    {playing ? <Pause size={15} /> : <Play size={15} />}
                    {playing ? 'Pause' : 'Play'}
                  </button>
                </div>
              </div>

              <div
                className="mx-auto flex w-full items-center justify-center overflow-hidden rounded-xl bg-[#020711] p-3"
                style={{
                  maxWidth: aspectRatio === '9:16' ? 440 : 900,
                }}
              >
                <div
                  className="relative flex w-full items-center justify-center overflow-hidden rounded-lg border border-cyan-300/15 bg-[radial-gradient(ellipse_at_50%_45%,#12384a_0%,#071629_55%,#040a14_100%)] px-5 text-center"
                  style={{
                    aspectRatio: aspectRatio.replace(':', ' / '),
                  }}
                >
                  <div className="absolute left-[9%] top-[17%] h-1 w-20 rounded bg-emerald-300 shadow-[0_0_24px_#00e5c3]" />

                  <div className="relative z-10 max-w-[84%]">
                    <div className="mb-5 text-[clamp(9px,1.2vw,14px)] font-black tracking-[.3em] text-emerald-300">
                      {currentScene.title || 'MOTION GRAPHICS'}
                    </div>

                    {currentScene.assetUrl && (
                      <img
                        src={currentScene.assetUrl}
                        alt="Scene asset"
                        className="mx-auto mb-4 max-h-36 max-w-full rounded-xl object-contain"
                      />
                    )}

                    <div
                      className="whitespace-pre-wrap break-words text-[clamp(20px,4vw,52px)] font-black leading-[1.12]"
                      style={{
                        color: currentScene.color || '#EAF7FF',
                        textShadow: '0 4px 30px rgba(0,229,195,.18)',
                      }}
                    >
                      {currentScene.text}
                    </div>
                  </div>

                  <div className="absolute bottom-[8%] text-[10px] font-semibold tracking-widest text-slate-400">
                    {title.toUpperCase()}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <span className="text-xs text-slate-400">
                  {formatTime(playhead)}
                </span>

                <input
                  type="range"
                  min="0"
                  max={duration}
                  step="100"
                  value={playhead}
                  onChange={(e) => setPlayhead(Number(e.target.value))}
                  className="flex-1 accent-cyan-300"
                />

                <span className="text-xs text-slate-400">
                  {formatTime(duration)}
                </span>
              </div>

              <div className="mt-5 flex items-center justify-between">
                <h3 className="font-bold">Timeline / Scenes</h3>

                <button className={buttonStyle} onClick={addScene}>
                  <Plus size={14} /> Add Scene
                </button>
              </div>

              <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
                {scenes.map((scene, i) => (
                  <button
                    key={scene.id}
                    onClick={() => {
                      setSelectedScene(i);
                      setPlayhead(scene.startMs);
                    }}
                    className={`min-w-40 rounded-xl border p-3 text-left ${
                      selectedScene === i
                        ? 'border-cyan-300 bg-cyan-300/10'
                        : 'border-white/10 bg-black/20'
                    }`}
                  >
                    <div className="text-[10px] font-black text-cyan-300">
                      SCENE {String(i + 1).padStart(2, '0')}
                    </div>

                    <div className="mt-1 line-clamp-2 text-xs font-bold">
                      {scene.text}
                    </div>

                    <div className="mt-2 text-[10px] text-slate-500">
                      {formatTime(scene.startMs)} – {formatTime(scene.endMs)}
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <aside className="rounded-2xl border border-white/10 bg-white/[.04] p-4">
              <h2 className="mb-4 font-extrabold">Scene Properties</h2>

              <label className="mb-1 block text-xs text-slate-400">
                Scene Label
              </label>

              <input
                className={fieldStyle}
                value={selected.title || ''}
                onChange={(e) => updateScene('title', e.target.value)}
              />

              <label className="mb-1 mt-3 block text-xs text-slate-400">
                Main Text
              </label>

              <textarea
                className={`${fieldStyle} min-h-28`}
                value={selected.text || ''}
                onChange={(e) => updateScene('text', e.target.value)}
              />

              <div className="mt-3 grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    Start (ms)
                  </label>

                  <input
                    type="number"
                    className={fieldStyle}
                    value={selected.startMs}
                    onChange={(e) =>
                      updateScene(
                        'startMs',
                        Math.max(0, Number(e.target.value))
                      )
                    }
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    End (ms)
                  </label>

                  <input
                    type="number"
                    className={fieldStyle}
                    value={selected.endMs}
                    onChange={(e) =>
                      updateScene(
                        'endMs',
                        Math.max(1, Number(e.target.value))
                      )
                    }
                  />
                </div>
              </div>

              <label className="mb-1 mt-3 block text-xs text-slate-400">
                Animation
              </label>

              <select
                className={fieldStyle}
                value={selected.animation || 'fade'}
                onChange={(e) => updateScene('animation', e.target.value)}
              >
                {['none', 'fade', 'slide-up', 'slide-left', 'zoom-in', 'pop'].map(
                  (v) => (
                    <option key={v}>{v}</option>
                  )
                )}
              </select>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    Text Color
                  </label>

                  <input
                    type="color"
                    className="h-11 w-full rounded-lg bg-transparent"
                    value={selected.color || '#EAF7FF'}
                    onChange={(e) => updateScene('color', e.target.value)}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    Accent
                  </label>

                  <input
                    type="color"
                    className="h-11 w-full rounded-lg bg-transparent"
                    value={selected.accent || '#00E5C3'}
                    onChange={(e) => updateScene('accent', e.target.value)}
                  />
                </div>
              </div>

              <label className="mb-1 mt-3 block text-xs text-slate-400">
                Scene Image
              </label>

              <select
                className={fieldStyle}
                value={selected.assetUrl || ''}
                onChange={(e) => updateScene('assetUrl', e.target.value)}
              >
                <option value="">No image</option>

                {assets
                  .filter((a) => a.kind === 'image')
                  .map((a) => (
                    <option key={a.url} value={a.url}>
                      {a.name}
                    </option>
                  ))}
              </select>

              <button
                className="mt-5 w-full rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-sm font-bold text-rose-200"
                onClick={deleteScene}
              >
                <Trash2 size={14} className="mr-2 inline" />
                Delete Scene
              </button>

              <p className="mt-4 text-xs leading-5 text-slate-500">
                বর্তমান Export হলো basic animated WebM preview renderer.
                Advanced layer compositing, keyframes, MP4 muxing এবং পূর্ণ
                audio mix পরবর্তী development phase-এ যোগ হবে।
              </p>
            </aside>
          </div>
        )}

        {activeTab === 'projects' && (
          <section className="rounded-2xl border border-white/10 bg-white/[.04] p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black">My Projects</h2>

                <p className="text-sm text-slate-400">
                  তোমার Supabase account-এ Save করা project।
                </p>
              </div>

              <button className={buttonStyle} onClick={loadProjects}>
                Refresh
              </button>
            </div>

            {savedProjects.length ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {savedProjects.map((project) => (
                  <button
                    key={project.id}
                    onClick={() => openProject(project.id)}
                    className="rounded-xl border border-white/10 bg-black/20 p-4 text-left hover:border-cyan-300/40"
                  >
                    <div className="font-bold">{project.title}</div>

                    <div className="mt-2 text-xs text-slate-500">
                      Updated: {new Date(project.updated_at).toLocaleString()}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-white/15 p-8 text-center text-sm text-slate-500">
                এখনো কোনো saved project নেই।
              </p>
            )}
          </section>
        )}

        <audio
          ref={audioRef}
          className="hidden"
          crossOrigin="anonymous"
        />

        <audio
          ref={musicRef}
          className="hidden"
          crossOrigin="anonymous"
        />

        <canvas
          ref={canvasRef}
          className="pointer-events-none fixed -left-[9999px] top-0 h-px w-px"
        />

        <div className="mt-6 text-center text-[11px] text-slate-600">
          Nexora Motion Studio • Claude Web Mode now • API Provider adapter-ready
        </div>
      </div>
    </div>
  );
}

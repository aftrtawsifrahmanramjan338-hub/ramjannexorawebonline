import PremiumPreview from './PremiumPreview';
import { normalizePremium, premiumPrompt, drawPremium, dimensions, loadMedia } from '../lib/motionPremium';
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
  const objectStart = raw.indexOf('{');
  const arrayStart = raw.indexOf('[');
  const start = objectStart < 0 ? arrayStart : arrayStart < 0 ? objectStart : Math.min(objectStart, arrayStart);

  if (start === -1) {
    throw new Error('কোনো JSON Object পাওয়া যায়নি। সম্পূর্ণ JSON Paste করুন।');
  }

  const open = raw[start];
  const close = open === '[' ? ']' : '}';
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
    } else if (char === open) {
      depth++;
    } else if (char === close) {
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
  const [localMode, setLocalMode] = useState(true);
  const [theme, setTheme] = useState('midnight');
  const [musicTracks, setMusicTracks] = useState([]);
  const [selectedMusicId, setSelectedMusicId] = useState('');

  const [scenes, setScenes] = useState([DEFAULT_SCENE]);
  const [selectedScene, setSelectedScene] = useState(0);

  const [jsonText, setJsonText] = useState('');
  const [aiProvider, setAiProvider] = useState('openai');
  const [aiBusy, setAiBusy] = useState(false);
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

    return index;
  }, [scenes, playhead]);

  const currentScene = scenes.find(s=>playhead>=s.startMs&&playhead<s.endMs) || null;
  const selected = scenes[selectedScene] || scenes[0] || DEFAULT_SCENE;

  const voiceAsset = assets.find((a) => a.kind === 'audio');

  const selectedMusic = musicTracks.find(
    (track) => track.id === selectedMusicId
  );

  useEffect(() => {
    if (!playing) return undefined;
    let frame, last=performance.now();
    const tick=now=>{const delta=now-last;last=now;setPlayhead(v=>{const next=v+delta;if(next>=duration){setPlaying(false);return duration;}return next;});frame=requestAnimationFrame(tick);};
    frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
  },[playing,duration]);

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
    [audioRef.current,musicRef.current].forEach(player=>{if(!player?.src)return;const t=playhead/1000;if(Math.abs(player.currentTime-t)>.35)player.currentTime=t;if(playing&&player.paused)player.play().catch(()=>{});if(!playing&&!player.paused)player.pause();});
  },[playing,playhead,voiceAsset?.url,selectedMusic?.audio_url]);

  const handleUpload = async (event) => {
    const files = Array.from(event.target.files || []);

    event.target.value = '';

    if (!files.length) return;

    if (!localMode && (!user || !session?.access_token)) {
      setError('ফাইল আপলোড করতে আগে Login করুন।');
      setAuthModalOpen?.(true);
      return;
    }

    if (!localMode && !isVerified) {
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

        const kind = /\.(srt|txt)$/i.test(file.name) ? 'subtitle' : file.type.startsWith('image/') ? 'image' : file.type.startsWith('video/') ? 'video' : file.type.startsWith('audio/') ? 'audio' : 'file';
        const meta = localMode ? { name:file.name, kind, url:URL.createObjectURL(file), bytes:file.size, local:true } : await uploadMotionAsset(file);

        added.push(meta);

        if (!localMode && supabase) {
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
      const prompt = premiumPrompt({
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

  const generateAI = async () => {
    if (!session?.access_token) {
      setAuthModalOpen(true);
      setError('AI ব্যবহার করতে লগইন করুন।');
      return;
    }
    setAiBusy(true); setError(''); setNotice('AI দৃশ্য তৈরি করছে…');
    try {
      const prompt = premiumPrompt({title,brief,script,cues:parseSrt(srtText),assets,aspectRatio,musicTracks});
      const response = await fetch('/api/motion-ai', {
        method:'POST',
        headers:{'Content-Type':'application/json',Authorization:`Bearer ${session.access_token}`},
        body:JSON.stringify({provider:aiProvider,prompt})
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'AI অনুরোধ ব্যর্থ হয়েছে।');
      const {project,warnings} = normalizePremium(data.project,assets);
      setJsonText(JSON.stringify(data.project,null,2));
      setTitle(project.title); setAspectRatio(project.aspectRatio); setScenes(project.scenes);
      setSelectedMusicId(project.musicTrackId || '');
      setSelectedScene(0); setPlayhead(0); setPlaying(false); setActiveTab('edit');
      setNotice(`${project.scenes.length}টি AI Scene তৈরি হয়েছে। ${warnings.join(' ')}`);
    } catch(e) { setError(e.message || 'AI কাজ সম্পন্ন হয়নি।'); }
    finally { setAiBusy(false); }
  };

  // Improved JSON Import.
  const importJson = () => {
    try {
      setError('');
      setNotice('');

      const input = jsonText.trim();
      const extractedJson = input.startsWith('[') ? input.replace(/^```(?:json)?\s*/i,'').replace(/\s*```\s*$/i,'') : extractJsonObject(input);

      const rawData = JSON.parse(extractedJson);

      const { project: parsed, warnings } = normalizePremium(rawData, assets);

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
        `${parsed.scenes.length}টি Scene সফলভাবে Import হয়েছে! ${warnings.join(" ")}`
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
    if (assets.some(a=>a.local)) { setError('Local assets cloud project-এ স্থায়ী হবে না। Cloud save করতে আগে Cloud mode-এ assets upload করুন।'); return; }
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
      theme,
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
    setTheme(p.theme || 'midnight');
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
    if (!window.MediaRecorder) {setError('এই browser WebM export support করে না।');return;}
    setBusy(true);setError('');setNotice('Rendering… Tab খোলা রাখুন।');setPlaying(false);
    let ac,stream,raf,players=[];
    try {
      const canvas=canvasRef.current;[canvas.width,canvas.height]=dimensions[aspectRatio];const ctx=canvas.getContext('2d');
      const media=new Map();
      await Promise.all([...new Set(scenes.map(s=>s.assetUrl).filter(Boolean))].map(async url=>{const asset=assets.find(a=>a.url===url);if(asset?.kind==='video'){const v=document.createElement('video');v.crossOrigin='anonymous';v.muted=true;v.playsInline=true;v.preload='auto';v.src=url;await new Promise((resolve,reject)=>{v.onloadeddata=resolve;v.onerror=reject;});media.set(url,v);}else{media.set(url,await loadMedia(url));}}));
      stream=canvas.captureStream(30);
      const sources=[voiceAsset?.url,selectedMusic?.audio_url].filter(Boolean);
      if(sources.length){ac=new AudioContext();const dest=ac.createMediaStreamDestination();for(const url of sources){const a=new Audio();a.crossOrigin='anonymous';a.preload='auto';a.src=url;const node=ac.createMediaElementSource(a);node.connect(dest);players.push(a);}dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));await ac.resume();}
      const mime=MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')?'video/webm;codecs=vp9,opus':'video/webm';const recorder=new MediaRecorder(stream,{mimeType:mime});const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};const done=new Promise((resolve,reject)=>{recorder.onstop=resolve;recorder.onerror=reject;});
      const start=performance.now();players.forEach(a=>{a.currentTime=0;a.play().catch(()=>{});});recorder.start();let lastVideo=null;
      await new Promise(resolve=>{const frame=now=>{const ms=Math.min(duration,now-start);const scene=scenes.find(s=>ms>=s.startMs&&ms<s.endMs);const m=media.get(scene?.assetUrl);if(lastVideo!==m){lastVideo?.pause();lastVideo=m?.tagName==='VIDEO'?m:null;if(lastVideo){lastVideo.currentTime=0;lastVideo.play().catch(()=>{});}}drawPremium(ctx,scene,ms,theme,m);setPlayhead(ms);if(ms<duration)raf=requestAnimationFrame(frame);else resolve();};raf=requestAnimationFrame(frame);});
      recorder.stop();await done;const url=URL.createObjectURL(new Blob(chunks,{type:'video/webm'}));const a=document.createElement('a');a.href=url;a.download=(title||'motion-project').replace(/[^a-z0-9-_]/gi,'-')+'.webm';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);setNotice('WebM Export সম্পন্ন।');
    } catch(e){setError('Export ব্যর্থ: '+(e.message||'Media/CORS/browser error'));} finally{cancelAnimationFrame(raf);players.forEach(a=>a.pause());stream?.getTracks().forEach(t=>t.stop());ac?.close().catch(()=>{});setBusy(false);}
  };

  return (
    <div className="relative z-30 min-h-screen bg-[radial-gradient(ellipse_at_top,#12233d_0%,#050b17_55%)] px-3 py-5 text-white sm:px-6 sm:py-8">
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
              <p className="mt-2 text-xs tracking-widest text-slate-400">PREMIUM WORKSPACE / V2 • AI → TIMELINE → EXPORT</p>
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
            ['claude', 'AI Director'],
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
                Local mode-এ Login ছাড়াই এই session-এ কাজ করুন। Cloud mode-এ Login ও verified account লাগবে।
              </p>

              <label className="mb-3 flex items-center gap-2 text-sm text-cyan-200"><input type="checkbox" checked={localMode} onChange={e=>setLocalMode(e.target.checked)} /> Free local session (ফাইল reload-এর পর আবার দিতে হবে)</label>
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
                <Sparkles size={17} /> Open AI Director
              </button>
            </section>
          </div>
        )}

        {activeTab === 'claude' && (
          <section className="rounded-2xl border border-white/10 bg-white/[.04] p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-black">AI Motion Director</h2>

                <p className="mt-1 text-sm text-slate-400">
                  লগইন করে OpenAI অথবা Claude নির্বাচন করুন। AI সরাসরি Scene Editor তৈরি করবে।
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

            <div className="mb-4 rounded-xl border border-cyan-400/30 p-4">
              <label className="mb-2 block text-sm">AI Provider</label>
              <select className={fieldStyle} value={aiProvider} onChange={e=>setAiProvider(e.target.value)}>
                <option value="openai">OpenAI — Primary</option>
                <option value="anthropic">Claude — Optional</option>
              </select>
              <button className="mt-3 w-full rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-300 px-4 py-3 font-black text-slate-950 disabled:opacity-50" disabled={aiBusy} onClick={generateAI}>
                <WandSparkles size={17} className="mr-2 inline"/> {aiBusy ? 'Generating…' : 'Generate AI Motion Scenes'}
              </button>
              <p className="mt-2 text-xs text-slate-400">আগে Project & Assets-এ বিবরণ ও ফাইল দিন। AI planning-এর জন্য লগইন আবশ্যক। Manual JSON বিকল্প নিচে আছে।</p>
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
                    onClick={() => { if(playhead>=duration)setPlayhead(0);setPlaying((v) => !v); }}
                  >
                    {playing ? <Pause size={15} /> : <Play size={15} />}
                    {playing ? 'Pause' : 'Play'}
                  </button>
                </div>
              </div>

              <PremiumPreview scene={currentScene} playhead={playhead} aspectRatio={aspectRatio} assets={assets} theme={theme} setTheme={setTheme} playing={playing} />

              <div className="mt-4 flex items-center gap-3">
                <span className="text-xs text-slate-400">
                  {formatTime(playhead)}
                </span>

                <input
                  type="range"
                  min="0"
                  max={duration}
                  step="100"
                  value={Math.min(duration,playhead)}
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
              <label className="mb-1 mt-3 block text-xs text-slate-400">Supporting text</label><input className={fieldStyle} value={selected.bottom || ''} onChange={e=>updateScene('bottom',e.target.value)} />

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
                {['none', 'fade', 'slide-up', 'slide-left', 'slide-right', 'zoom-in', 'pop', 'blur', 'typewriter'].map(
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
                WebM export একই canvas renderer ব্যবহার করে। MP4, keyframes ও advanced audio mix এখনো নেই।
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

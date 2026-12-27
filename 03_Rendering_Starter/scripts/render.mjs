import {bundle} from '@remotion/bundler';
import {renderMedia,selectComposition} from '@remotion/renderer';
import {spawnSync} from 'node:child_process';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const out=resolve('out');await mkdir(out,{recursive:true});
const config=JSON.parse(await readFile(process.argv[2]||'sample.json','utf8'));
if(!Array.isArray(config.scenes)||!config.scenes.length||config.scenes.length>12)throw Error('1–12 scenes required');
const scenes=config.scenes.map(s=>({title:String(s.title||'').slice(0,200),...(s.image?{image:s.image}:{})}));
let audio=null;
if(config.narration){
 if(!process.env.GOOGLE_TTS_API_KEY)throw Error('GOOGLE_TTS_API_KEY missing');
 const model=process.env.GOOGLE_TTS_MODEL||'gemini-2.5-flash-tts';
 if(!/^[a-zA-Z0-9.-]+$/.test(model))throw Error('Invalid model');
 const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':process.env.GOOGLE_TTS_API_KEY},body:JSON.stringify({contents:[{parts:[{text:String(config.narration).slice(0,2000)}]}],generationConfig:{responseModalities:['AUDIO'],speechConfig:{prebuiltVoiceConfig:{voiceName:'Kore'}}}}),signal:AbortSignal.timeout(60000)});
 if(!r.ok)throw Error('TTS failed: '+r.status+' '+(await r.text()).slice(0,500));
 const data=(await r.json()).candidates?.[0]?.content?.parts?.find(p=>p.inlineData)?.inlineData;
 if(!data)throw Error('No TTS audio');
 const bytes=Buffer.from(data.data,'base64');
 const input=resolve(out,'voice-input');await writeFile(input,bytes);
 const args=['-y',...(bytes.subarray(0,4).toString()==='RIFF'?[]:['-f','s16le','-ar','24000','-ac','1']),'-i',input,resolve(out,'voice.wav')];
 const ff=spawnSync('ffmpeg',args,{stdio:'inherit'});if(ff.status!==0)throw Error('Install FFmpeg or check audio input');
 // Local file paths are served by Remotion publicDir, not exposed to a browser.
 audio='voice.wav';
}
const props={scenes,audio};
const serveUrl=await bundle({entryPoint:resolve('src/index.jsx'),publicDir:out});
const composition=await selectComposition({serveUrl,id:'NexoraVideo',inputProps:props});
await renderMedia({serveUrl,composition,codec:'h264',outputLocation:resolve(out,'nexora.mp4'),inputProps:props,onProgress:({progress})=>console.log(Math.round(progress*100)+'%')});
console.log('Saved: out/nexora.mp4');

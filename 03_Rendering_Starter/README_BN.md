# Nexora rendering starter (local CLI, not production)
Node 20+, npm, FFmpeg installed and on PATH required. In this folder run:
npm install
npm run render -- sample-silent.json
# With voice: set GOOGLE_TTS_API_KEY in your shell (do not paste it in chat)
# PowerShell: $env:GOOGLE_TTS_API_KEY="your-key"
npm run render -- sample.json
Output: out/nexora.mp4. npm run studio opens preview.
Set GOOGLE_TTS_MODEL only to a model available for your key. Audio is raw 24kHz mono PCM by default for the selected TTS API; RIFF WAV is also accepted. FFmpeg converts it to WAV. Images should be trusted URLs accessible to the renderer. This is a CLI sample, not an authenticated web service, not a Vercel function, not a production queue, and not wired to the existing frontend. No live API/render test has been performed. Test silent rendering first. Do not expose a future endpoint without authentication, rate limits, URL allowlists, job isolation, and storage controls. The supplied C example was inspected but not copied; this starter invokes FFmpeg as a child process without shell interpolation. Remotion license eligibility is your responsibility.

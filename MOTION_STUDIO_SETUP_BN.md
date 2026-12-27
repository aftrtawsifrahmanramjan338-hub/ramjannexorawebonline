# Nexora Motion Studio — Setup Guide (বাংলা)

এই ZIP-এ Motion Studio-এর প্রথম কার্যকর integration যোগ করা হয়েছে। মূল Website/Admin Vault-এর বিদ্যমান code অক্ষত রেখে নতুন `/motion-studio` route এবং Admin Vault-এ Motion Studio music manager যুক্ত করা হয়েছে।

## 1. Backup

বর্তমান live project-এর backup রাখুন। এই ZIP-টি আলাদা branch/folder-এ পরীক্ষা করুন; সরাসরি production-এ প্রথমবারেই replace করবেন না।

## 2. Supabase SQL

Supabase Dashboard → SQL Editor → New query খুলে `supabase_motion_studio.sql`-এর সম্পূর্ণ code paste করে Run করুন। এটি নতুন চারটি table তৈরি করে: `motion_projects`, `motion_assets`, `motion_music_library`, `motion_templates`। Existing table drop বা modify করে না। RLS policy user-কে নিজের project/asset-এ সীমাবদ্ধ রাখে এবং verified admin-দের music/template manager access দেয়।

## 3. Vercel Environment Variables

আগের project-এ যেগুলো আছে সেগুলোই রাখুন। নতুন API route-টির জন্য server-side environment-এ নিচেরগুলো থাকতে হবে:

- `SUPABASE_URL` (অথবা server fallback হিসেবে `VITE_SUPABASE_URL`)
- `SUPABASE_SERVICE_ROLE_KEY` (শুধু Vercel server environment; কখনো `VITE_` prefix নয়)
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

এই project-এর browser-side Supabase config আগের মতো `VITE_SUPABASE_URL` ও `VITE_SUPABASE_ANON_KEY` ব্যবহার করে। API Secret বা Service Role Key browser code-এ দেবেন না।

## 4. Deploy & Test

1. Updated project files GitHub/Vercel project-এ দিন।
2. `npm install` চালান, তারপর `npm run build`।
3. Vercel-এ deploy করুন।
4. আগে verified user দিয়ে login করুন।
5. `https://YOUR-DOMAIN/motion-studio` খুলুন।
6. Image/voice/SRT আপলোড করে SRT থেকে scenes তৈরি করুন।
7. Claude Prompt copy করে Claude Web-এ দিন। Claude-এ images/reference files প্রয়োজন হলে manually attach করুন। Claude JSON ফিরিয়ে দিলে JSON box-এ paste করে Import করুন।
8. Manual Scene Editor-এ text, timing, color, animation ও image বদলান। Save Project দিয়ে Supabase-এ সংরক্ষণ করুন।
9. Admin Vault → Motion Studio-তে licensed music track যোগ করুন। শুধু যে track-এর license যাচাই করা হয়েছে সেটিই ব্যবহার করুন।

## 5. Current implementation boundary

- Included: SRT parser, prompt builder, Claude Web handoff, strict JSON schema validation, user-scoped signed Cloudinary uploads, Supabase project/asset save, manual scene timeline, basic canvas WebM export, admin music library.
- WebM export-এ browser MediaRecorder ব্যবহার হয়। এটি MP4 নয়; MP4 muxing, advanced keyframe animation, per-layer transforms, waveform editor, full multi-track audio mixing এবং template marketplace এখনো পরবর্তী development phase।
- Claude Web file attachment স্বয়ংক্রিয় নয়; user-কে Claude-এ supported image/document manually attach করতে হবে। SRT prompt-এ text হিসেবে যুক্ত হয়।
- Music library-তে AI prompt-এর জন্য approved track IDs ও license details দেওয়া হয়। AI নিজে কোনো track-কে copyright-free বানায় না।
- Cloudinary storage plan/limits প্রযোজ্য। এই প্রথম সংস্করণে 90 MB/file client-side guard আছে; এটি Cloudinary plan limit বাড়ায় না।

## 6. Security notes

- Upload signature server-side তৈরি হয়; Cloudinary API secret browser-এ যায় না।
- Upload API verified signed-in user ছাড়া signature দেয় না।
- SQL-এর RLS policies user-owned project/asset rows isolate করে।
- Uploaded Cloudinary media public delivery URL হিসেবে accessible হতে পারে—গোপন/private media হিসেবে ব্যবহার করবেন না।

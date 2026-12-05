# Crop Doctor

**Problem statement:** AgriTech Bihar (PromptWars x Quad Patna). Stage: *Growing*, steps *Health checkups* and *Pests and disease*.

Every season a farmer in Bihar has to answer "what is wrong with my crop?" with little information. The nearest expert may be a day away,
and a wrong or random spray costs money and harms the soil. Crop Doctor gives a safe first answer in the field, in under a minute,
on a basic phone, even with no internet.

## What it does
1. **Photo check (AI).** The farmer takes a photo. The phone shrinks it from MBs to about 100-250 KB, warns if it is dark or blurry,
   and sends it to the backend, which asks Gemini (vision) for up to 3 likely causes, evidence, severity and low-cost steps.
2. **Symptom check (offline, no AI).** The farmer ticks plain-language signs (for example "spindle-shaped spots with grey centre").
   A rule-based knowledge base of 25 common Bihar crop problems (paddy, wheat, maize, mustard, potato, lentil, sugarcane, brinjal, tomato)
   ranks the likely problems on the phone itself.
3. **Offline queue.** A photo taken without a network is stored on the phone (IndexedDB) and checked automatically when the network returns.
4. **Satellite context.** If the farmer picks a district, the AI also gets the month and the district's NDVI / water / heat signals from the existing
   MAGADHA satellite pipeline (as a weak hint only).
5. **Safety first.** No chemical names, brands or doses are ever shown: the prompt forbids them and a server-side filter removes any dose-like line.
   Every result ends with the Kisan Call Centre (1800-180-1551) as a tap-to-call button and a WhatsApp share button.

## Why it fits real farmers
| Constraint from the brief | What was built |
|---|---|
| Basic smartphones | Light pages (lazy-loaded routes, WebP images, no extra fonts), big tap targets, camera opens directly |
| Patchy internet | Photo compressed on device, offline symptom checker, offline queue with auto-retry, installable PWA (service worker) |
| Build in English | All UI text, prompts and documentation are English |
| Real, not just a demo | Works without a Gemini key (symptom check), rate limited, cached, validated, tested |

## Architecture
```
Phone (React PWA)                                  Backend (FastAPI)                     Google
 photo -> canvas resize 1024px JPEG -> base64  --> POST /api/crop-doctor
 IndexedDB queue (offline)                          size / type / magic-byte checks
 symptom checker (src/data/cropProblems.js)         rate limit (40 / 10 min / client)
                                                    SQLite cache (same photo = no new AI call)
                                                    Gemini vision (JSON) ------------------> Gemini API
                                                    doctor_schema.sanitize_result (enums, caps, dose filter)
 ResultCard <-- {result} ---------------------------
```

## Files
* `frontend/src/pages/CropDoctor.jsx` page and offline-sync logic
* `frontend/src/components/doctor/` result card, saved checks
* `frontend/src/data/cropProblems.js` + `utils/diagnose.js` offline knowledge base and ranking
* `frontend/src/utils/imageCompress.js`, `photoQuality.js`, `caseStore.js` on-device photo shrinking, quality hints, offline storage
* `frontend/public/sw.js`, `manifest.webmanifest` offline app shell
* `backend/app/routes/doctor.py`, `services/gemini_service.py`, `services/doctor_schema.py`, `utils/ratelimit.py`

## Limits (honest)
A photo is never proof. Results are labelled "most likely", with a confidence, and always point to the KVK / block agriculture officer.
The offline knowledge base is general guidance and should be reviewed by an agronomist (for example Bihar Agricultural University) before large-scale use.

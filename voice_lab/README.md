# Voice lab: free "James-style" voices made with code only (0 credits)

These are not clones of any ElevenLabs "James" voice (those belong to real people). Each sample uses a different free,
offline Piper voice, shaped by code (ffmpeg: pitch, speed, EQ, compression, room echo) to match a style.

| Sample | Style it aims for | Free base voice | Code settings |
|---|---|---|---|
| 1_deep_cinematic_narrator | deep, warm cinematic narrator (like the "James Marshall" style) | en_US ryan (high) | pitch ×0.88, slower ×1.15, bass +8 dB, presence +2 dB, compression, light room echo |
| 2_deep_british_narrator | same style, British accent | en_GB alan | pitch ×0.90, slower ×1.12, bass +7 dB, compression, light echo |
| 3_old_resonant_storyteller | older, resonant audiobook voice (like the "Earl James Narrator" style) | en_US hfc_male | pitch ×0.86, slower ×1.22, bass +9 dB, soft top end, bigger echo |
| 4_energetic_punchy_social | young, punchy Shorts voice (like the "Conversational, Energetic, Punchy" style) | en_US joe | normal pitch, faster ×0.92, presence +5 dB, heavy compression |

**Chosen: voice 1.** Use `sh voice_lab/say_voice1.sh "text" out.wav [speed]`.

Voices live in `~/piper/` (downloaded from the public rhasspy/piper-voices collection).

## Kokoro TTS (installed)
Free, offline, open-source (Apache-2.0) voice model, more natural than Piper. 0 credits.
- Install on a fresh machine: `sh voice_lab/install_kokoro.sh`
- Speak: `python3 voice_lab/kokoro_say.py "Text" out.wav` (default voice: **am_fenrir**, US male, deeper; the channel narrator)
- List voices: `python3 voice_lab/kokoro_say.py --list`
- Male English voices: US `am_adam am_echo am_eric am_fenrir am_liam am_michael am_onyx am_puck am_santa`, UK `bm_daniel bm_fable bm_george bm_lewis`
- Samples: `kokoro_am_michael.mp3`, `kokoro_am_fenrir.mp3`, `kokoro_am_onyx.mp3`, `kokoro_bm_george.mp3`, `kokoro_bm_fable.mp3`

## Bahasa Indonesia
- Free offline: Piper `id_ID-news_tts-medium` (in ~/piper). Sample: `indo_piper_news.mp3`.
  `echo "Teks" | python3 -m piper -m ~/piper/id_ID-news_tts-medium.onnx -f out.wav`

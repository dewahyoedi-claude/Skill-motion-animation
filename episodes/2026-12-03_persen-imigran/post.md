# Persen Imigran di Tiap Negara (YouTube Short)

**Judul (< 60 karakter):** Negara Mana Paling Banyak Imigran? Qatar 77%! 🤯

**Deskripsi:**
Berapa persen penduduk sebuah negara yang ternyata imigran? Bang Bule mengurutkan 13 negara dari yang paling kecil (Indonesia, cuma 0,16%) sampai yang paling besar (Qatar, 76,7%)!
Kamu mau tinggal di negara mana? Tulis di komentar 👇
Data: PBB (UN DESA), International Migrant Stock 2024 (% penduduk yang lahir di luar negeri).

**Hashtag:** #LifeToonDaily #Shorts #BangBule #Imigran #FaktaUnik #Qatar #Indonesia #Geografi

## Data (UN DESA 2024, via Our World in Data)
| # | Negara | % imigran |
|---|---|---|
| 1 | Indonesia | 0,16 |
| 2 | India | 0,33 |
| 3 | Jepang | 2,76 |
| 4 | Korea Selatan | 3,50 |
| 5 | Malaysia | 10,71 |
| 6 | Amerika Serikat | 15,16 (52,4 juta, terbanyak di dunia) |
| 7 | Jerman | 19,81 |
| 8 | Kanada | 22,16 |
| 9 | Australia | 30,36 |
| 10 | Arab Saudi | 40,29 |
| 11 | Singapura | 48,72 |
| 12 | Uni Emirat Arab | 73,97 |
| 13 | Qatar | 76,66 |

Sources: https://ourworldindata.org/grapher/migrant-stock-share ,
https://www.un.org/development/desa/pd/content/international-migrant-stock ,
https://www.migrationpolicy.org/article/top-statistics-global-migration-migrants-2025

## Rebuild
1. `python3 tts.py` — Kokoro v1.0, voice `am_fenrir`, Indonesian phonemes via espeak (needs kokoro-onnx + model files in /tmp/claude-0/kokoro)
2. `python3 mix.py` — synthesized music + SFX + voice -> mix.wav
3. `./build.sh && node ../../plugins/lifetoondaily-crew/skills/jake-and-crew/scripts/render.js scene.js persen_imigran_short.mp4 --audio mix.wav`
   (install fonts/ into ~/.fonts first)

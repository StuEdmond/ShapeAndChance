# Shape & Chance

An anime-style Year 9 (Key Stage 3) maths study app. Six champions, one for each strand of the national curriculum, take on Kuzure, the Mistake Demon, through 58 voiced episodes, practice and challenge battles, 32 interactive labs and the Final Battle against Roku-Orochi.

This is a static website with one small server function: no build step, no accounts. Each player's progress is saved only in their own browser.

## How it fits together

- `index.html`: all the sections, the battle engine and most styles. `views.js` / `views.css` turn the sections into screens (Home, Learn, Practise, Explore, Progress), with settings.
- `stories/`: the episode scripts, one file per topic. `quest.js`: the player, ordinary questions, levels and progress. `bank.js`: extra and challenge questions.
- `why.js`: works out which common mistake leads to a wrong answer. `labs.js`: the interactive labs. `words.js`: the glossary.
- `extras.js`: starting-point check, badges, progress code and curriculum map. `study.js`: flashcards. `parents.js`: downloads.
- `sw.js`, `offline.json`, `manifest.webmanifest`, `site.js`: offline use and installing. `privacy.html`: the privacy page.

## Ask a champion (AI tutor, stage 1)

In every episode, an **Ask** button opens a chat with that strand's champion, played by Claude as an AI maths tutor. Your Turn also has an "Ask … for a hint" button.

- `tutor-core.js`: the tutoring rules, the champions' personas and an exact calculator the tutor must use for every number.
- `tutor.js`: the chat panel.
- `api/tutor.js`: a Vercel serverless function that calls the Claude API. It needs the environment variable `ANTHROPIC_API_KEY` (set it in the Vercel project's settings, never in the code).

To protect the key's budget, the function only answers pages on the same site, reads each episode's notes itself, and limits replies (8 a minute and 80 a day per address, 600 a day per server copy; change the last with `TUTOR_DAILY_LIMIT`). Those counters are in memory and can reset, so **also set a monthly spend limit in the Anthropic Console**.

Chat messages are sent to Anthropic's Claude API to generate replies; nothing else is stored.

Fonts: Dela Gothic One and M PLUS Rounded 1c (SIL Open Font License), served from `fonts/`.

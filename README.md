# Shape & Chance

An anime-style Year 9 (Key Stage 3) maths study app. Six champions, one for each strand of the national curriculum, take on Kuzure, the Mistake Demon, through voiced episodes, practice battles and the Final Battle against Roku-Orochi.

This is a static website with one small server function: no build step, no accounts. Each player's progress is saved only in their own browser.

## Ask a champion (AI tutor, stage 1)

In Akano's "Angle facts" and Mei's "Theoretical probability" episodes, an **Ask** button opens a chat with that champion, played by Claude as an AI maths tutor. Your Turn also has an "Ask … for a hint" button.

- `tutor-core.js`: the tutoring rules, the champions' personas and an exact calculator the tutor must use for every number.
- `tutor.js`: the chat panel.
- `api/tutor.js`: a Vercel serverless function that calls the Claude API. It needs the environment variable `ANTHROPIC_API_KEY` (set it in the Vercel project's settings, never in the code).

Chat messages are sent to Anthropic's Claude API to generate replies; nothing else is stored.

Fonts: Dela Gothic One and M PLUS Rounded 1c (SIL Open Font License), served from `fonts/`.

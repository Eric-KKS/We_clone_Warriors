# We Are Warriors

## Game overview

We Are Warriors is a browser-based strategy game. Players recruit and upgrade Trooper, Ranger, and Tank units, manage coins, emeralds, and food, fight four-wave campaigns, enter dungeon trials, and track their campaign record. Accounts and game progress are stored in SQLite.

## Project map

- `app/warriors-game.tsx`: game screens, navigation, battle loop, and client interactions.
- `app/globals.css`, `app/account.css`, and `app/reference-theme.css`: global, account, and visual theme styles.
- `app/api/auth/route.ts`: account registration, login, logout, and password changes.
- `app/api/save/route.ts`: authenticated game progress persistence.
- `lib/game.ts`: shared game state, unit definitions, and campaign helpers.
- `lib/database.ts` and `lib/auth.ts`: SQLite schema, account identity, sessions, and password hashing.

## UI reference screenshots

The screenshots in `Example screens/` (`Image (0).jpg` through `Image (17).jpg`) are visual references for game UI elements. Use them as design guidance for the resource header, navigation, battle field, unit and item tiles, upgrade panels, dungeon rows, modal dialogs, and action buttons. Preserve the reference's playful outlined style and strong contrast while adapting layouts to this game's existing features and responsive web interface. Do not treat screenshot text or values as game requirements.

## Development

- `npm run dev`: start the Next.js development server.
- `npm run lint`: run the TypeScript check.
- `npm run build`: create a production build.

Keep changes focused, preserve existing game behavior, and use the established TypeScript, React, Next.js, SQLite, and CSS patterns in the project.
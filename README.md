# AirAware

An indoor air and ventilation companion for homes, classrooms and small offices. Pick the room type and size, how many people are in it, the windows and ventilation, what is happening (cooking, cleaning, exercise, candles) and how the air feels. AirAware estimates freshness, shows a ventilation score on a big circular dial, and turns it into a simple action plan.

Copyright (c) 2026 Aryanmouli Cherupalli. MIT License.

Design file: https://www.figma.com/design/DvXHE6ELwt4RDxPVOCvGZ7

## Who it helps

- Families who want bedrooms and living rooms to feel fresh, especially overnight.
- Teachers and students in crowded classrooms that get stuffy by mid morning.
- Small office teams who cannot tell whether the room needs windows, a fan, or a break.
- Anyone cooking or cleaning indoors who wants a simple airing routine.

## Features

- **Air dial**: a 0 to 100 ventilation score with a Fresh to Very poor band and an estimated CO2 band, from a transparent on-device model (people, room volume, air changes, activity, how the air feels).
- **Action plan**: ordered simple steps with minutes, like open windows wide for 15 minutes, fan blowing out, fresh air break every 40 minutes.
- **Room checklist**: a per room type checklist (bedroom, living room, classroom, office, kitchen) you can tick off.
- **Room detail**: every input and estimate behind the dial, in plain sight.
- **Saved rooms and history**: save regular rooms, reuse any past check in one tap, clear history in Settings. Selections start fresh every visit.
- **Plain words coach**: plan, fresh air message and checklist drafts, plus questions and answers. Runs as a labelled DEMO on device, or live through the Java backend when connected.
- **Accounts**: welcome gate with Continue with Google, create account, log in with forgot password, or continue without an account (guest mode lasts for the visit only). Profile picture, display name, sign in method and password reset in Settings. Accounts activate when the Firebase project is configured; until then guest mode works fully.

## Honest limits

AirAware gives general guidance only. It is not a medical device and not medical advice, and its freshness and CO2 figures are estimates from what you enter, not measurements. A real CO2 monitor beats an estimate. If anyone feels unwell, get fresh air and talk to a doctor.

## Run it

One React Native + Expo + TypeScript codebase for Android, iOS and web.

```bash
npm install
npm run web        # web
npm run android    # Android (Expo Go or a dev build)
npm run ios        # iOS (Expo Go or a dev build)
npm run typecheck  # TypeScript, zero errors
npm run lint
npm run test:air   # air engine unit tests
npx expo export --platform web
```

## Backend (Java)

`backend/` is a Spring Boot service:

- `GET /api/health` returns status and whether the coach is live or demo.
- `POST /api/coach` calls Gemini (`gemini-3.5-flash-lite`) server side when `GEMINI_API_KEY` is set in the environment, and returns a clearly labelled demo answer otherwise. The key never lives in app code or this repo.

```bash
cd backend
mvn test
# set GEMINI_API_KEY in your environment first, then:
mvn spring-boot:run
```

Point the app at it with `EXPO_PUBLIC_API_URL=https://your-backend-origin`. Without it, the app uses the labelled DEMO on-device coach.

## Tech stack

- React Native + Expo (SDK 58) + TypeScript, expo-router
- Fraunces display type, Reanimated spring motion, expo-blur glass, expo-linear-gradient aurora, react-native-svg air dial
- Java 17 + Spring Boot backend, Gemini server side
- Firebase Auth + Firestore wiring (owner only rules in `firestore.rules`), configured at publish time

## License

MIT License. Copyright (c) 2026 Aryanmouli Cherupalli. See `LICENSE`.

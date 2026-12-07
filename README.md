# FlatMate Finder

Find a flat or a flatmate you will get along with. People create a profile, say what they want in a flatmate and how much each thing matters, and get a ranked list with a match percentage and a per-category breakdown.

- **Backend:** Java 17, Spring Boot 3.4, Spring Security (JWT), Spring Data JPA, Flyway, MySQL 8
- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios
- **AI (optional):** Claude, called only from the backend, with built-in fallbacks when no key is set

## Prerequisites

- JDK 17 or newer and Maven 3.9+
- Node.js 18+ and npm
- MySQL 8 running locally (the database `flatmate` is created automatically)

## Setup

1. Copy the environment file and fill it in:

   ```bash
   cp .env.example .env
   ```

   | Variable | Required | Purpose |
   |---|---|---|
   | `DB_URL` | no | JDBC URL, defaults to `jdbc:mysql://localhost:3306/flatmate?...` |
   | `DB_USERNAME`, `DB_PASSWORD` | yes | MySQL credentials |
   | `JWT_SECRET` | yes | Signing key, at least 32 characters. Generate one with `openssl rand -base64 48` |
   | `CORS_ORIGINS` | no | Allowed frontend origins, comma separated. Default `http://localhost:5173` |
   | `UPLOAD_DIR` | no | Where profile photos are stored. Default `./uploads` |
   | `ANTHROPIC_API_KEY` | no | Enables AI features. Without it the app uses fallbacks |
   | `AI_MODEL` | no | Model id used for AI features |

2. Run the backend. It reads `../.env`, so start it from the `backend` folder:

   ```bash
   cd backend
   mvn spring-boot:run
   ```

   Flyway creates the schema and loads the test users on first start. The API is at `http://localhost:8080` and the Swagger UI at `http://localhost:8080/swagger-ui.html`.

3. Run the frontend in another terminal:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   Open `http://localhost:5173`. The dev server proxies `/api` and `/uploads` to the backend. To point at a backend elsewhere, set `VITE_PROXY_TARGET` for development, or `VITE_API_URL` when building.

## Test accounts

Seeded by `V2__seed_users.sql`. Every account uses the password `Password@123`.

| Email | Role | Notes |
|---|---|---|
| `admin@flatmate.test` | Admin | Admin panel at `/admin` |
| `aarav@flatmate.test` | User | Indore, Vijay Nagar |
| `priya@flatmate.test`, `ananya@flatmate.test` | User | Vegetarian early birds, a strong match |
| `rohan@flatmate.test`, `karan@flatmate.test` | User | Night owls who smoke |
| `sneha@flatmate.test`, `vikram@flatmate.test` | User | Indore |
| `neha@flatmate.test` | User | Bhopal |

Change or delete these before any real deployment.

## Tests

```bash
cd backend
mvn test
```

`MatchServiceTest` covers the scoring engine (distance, budget overlap, deal-breakers in both directions, importance, configurable weights). `KeywordSearchParserTest` covers the fallback that reads a sentence such as "quiet working girl near Vijay Nagar under 8000, vegetarian".

## How matching works

`MatchService` scores a candidate from your point of view in six categories, each 0-100: location, budget, lifestyle, schedule, age and gender. The overall percentage is their weighted average.

- **Weights** live in `backend/src/main/resources/application.yml` under `app.match`, along with the importance multipliers, the default radius and the deal-breaker behaviour.
- **Location** uses the Haversine distance against your radius: full marks at the same spot, half at the radius, zero at twice the radius.
- **Budget** is the overlap of the two ranges, with a little credit for near misses.
- **Lifestyle and schedule** average individual traits. A trait you set as a requirement is weighted by its importance (must have, important, nice to have). A trait you did not set is compared with your own habits at a low weight.
- **Deal-breakers:** a failed must-have, yours or theirs, removes the profile from results. Set `exclude-on-deal-breaker: false` to penalise the score instead.

## AI features

All AI calls go through `AiService`, which talks to a provider through the small `AiClient` interface. `ClaudeAiClient` is the provided implementation; implement the interface to use another provider.

| Feature | Endpoint |
|---|---|
| Match explanation | `GET /api/ai/explain/{userId}` |
| Natural-language search | `POST /api/ai/search` |
| Bio generator | `POST /api/ai/bio` |
| Conversation starters | `GET /api/ai/icebreakers/{userId}` |
| Moderation of bios and chat | automatic on save and on send |

AI calls time out after 15 seconds and fall back to built-in text, a keyword search parser, and a local abuse filter. Each user is limited to 20 AI requests per minute, and explanations are cached for six hours. Both limits are in `application.yml`.

## Project layout

```
backend/src/main/java/com/flatmate/
  auth/       registration, login, JWT access and refresh tokens
  profile/    profile, lifestyle preferences, requirements, photo upload
  match/      scoring engine, search and ranking
  interest/   interests, shortlist, blocking, reports
  chat/       messages between accepted interests (REST with polling)
  ai/         AI service, provider client, rate limiter
  admin/      stats, reports, user blocking
  common/     response format, exception handling, security and web config
backend/src/main/resources/db/migration/   Flyway migrations
frontend/src/{api,components,context,pages}
```

## Notes

- Chat uses REST with a four second poll rather than WebSockets. It needs no extra infrastructure and can be swapped later.
- Access tokens last 15 minutes and refresh tokens 7 days. Refresh tokens rotate, and reuse of an old one signs the user out everywhere.
- Photos are stored on local disk. Use object storage if you run more than one backend instance.

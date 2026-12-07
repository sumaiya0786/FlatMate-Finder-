FlatMate Finder

Find a flat or a flatmate you will get along with.

FlatMate Finder is a full-stack roommate-matching platform where users create profiles, define their flatmate preferences, and discover compatible people through a weighted matching algorithm. Each recommendation includes an overall match percentage and a category-wise compatibility breakdown.

Live Deployment

Frontend: https://flatmate-frontend-zkbb.onrender.com/

Backend: https://flatmate-finder-5iti.onrender.com

The application is deployed on Render. The production database uses TiDB Cloud Starter, a MySQL-compatible database.

Note: Render Free services may spin down after inactivity. The first request after inactivity can take some time to respond.

Tech Stack

Backend

Java 17

Spring Boot 3.4

Spring Security

JWT Authentication

Spring Data JPA

Flyway Database Migrations

MySQL-compatible database (TiDB Cloud in production)

Frontend

React 18

Vite

Tailwind CSS

React Router

Axios

AI Integration

Claude API (optional)

Backend-managed AI requests

Keyword-based search fallback

Built-in fallback responses when AI is unavailable

Deployment & Tools

Render (Frontend and Backend)

TiDB Cloud Starter (Production Database)

Git and GitHub

Maven

npm

Features

User registration and authentication with JWT.

User profiles with flatmate preferences and lifestyle details.

Weighted roommate matching with an overall compatibility percentage.

Category-wise match breakdown.

Location and budget-based matching.

Lifestyle, schedule, age and gender compatibility.

Must-have requirements and deal-breaker handling.

Interest requests and shortlisting.

Chat between users with accepted interests.

AI-powered natural-language search.

AI-generated profile bios.

Match explanations and conversation starters.

Admin dashboard for user management, reports and moderation.

Getting Started Locally

Prerequisites

JDK 17 or newer

Maven 3.9+

Node.js 18+ and npm

MySQL 8 running locally

1. Clone the Repository

git clone https://github.com/sumaiya0786/FlatMate-Finder-.git
cd FlatMate-Finder-

2. Configure Environment Variables

Copy the example environment file:

copy .env.example .env

Configure the required values in .env:

Variable

Required

Purpose

DB_URL

No

JDBC database connection URL

DB_USERNAME

Yes

Database username

DB_PASSWORD

Yes

Database password

JWT_SECRET

Yes

JWT signing key (at least 32 characters)

CORS_ORIGINS

No

Allowed frontend origins

UPLOAD_DIR

No

Directory for profile photo uploads

ANTHROPIC_API_KEY

No

Enables Claude AI features

AI_MODEL

No

AI model identifier

The default local database URL uses:

jdbc:mysql://localhost:3306/flatmate

Create the local database if it does not exist:

CREATE DATABASE flatmate;

Flyway automatically manages database migrations when the backend starts.

3. Run the Backend

Open a terminal in the project root:

cd backend
mvn spring-boot:run

Backend API:

http://localhost:8080

Swagger UI:

http://localhost:8080/swagger-ui.html

4. Run the Frontend

Open another terminal:

cd frontend
npm install
npm run dev

Open:

http://localhost:5173

For local development, Vite proxies API requests to the backend. Configure VITE_PROXY_TARGET if the backend runs at a different address.

For production builds, configure VITE_API_URL with the backend base URL.

Production Deployment

Frontend

Platform: Render Static Site

Build command: npm install && npm run build

Publish directory: dist

Root directory: frontend

Production environment variable:

VITE_API_URL=https://flatmate-finder-5iti.onrender.com

Backend

Platform: Render Web Service

Runtime: Docker

Dockerfile: ./Dockerfile

Branch: main

Port: 8080

The backend connects to the hosted TiDB Cloud database using environment variables. Production credentials and secrets must be configured in the Render dashboard, not committed to GitHub.

Configure CORS_ORIGINS with the deployed frontend origin:

https://flatmate-frontend-zkbb.onrender.com

Test Accounts

The following accounts are seeded by the Flyway migration V2__seed_users.sql.

All seeded accounts use the password:

Password@123

Email

Role

Profile

admin@flatmate.test

Admin

Admin dashboard

aarav@flatmate.test

User

Indore, Vijay Nagar

priya@flatmate.test

User

Vegetarian, early bird

ananya@flatmate.test

User

Vegetarian, early bird

rohan@flatmate.test

User

Night owl, smoker

karan@flatmate.test

User

Night owl, smoker

sneha@flatmate.test

User

Indore

vikram@flatmate.test

User

Indore

neha@flatmate.test

User

Bhopal

Security: These are development/demo credentials. Change or remove seeded accounts before using the application with real users. Never use these credentials in production.

How Matching Works

The matching engine is implemented in MatchService.

Each candidate is evaluated from the current user's perspective across six categories:

Location

Budget

Lifestyle

Schedule

Age

Gender

Each category receives a score from 0 to 100. The overall match percentage is calculated using a weighted average.

Matching Logic

Location: Uses the Haversine distance formula and the user's preferred search radius.

Budget: Evaluates the overlap between the two users' budget ranges, with partial credit for near matches.

Lifestyle: Compares individual lifestyle preferences and habits.

Schedule: Evaluates compatibility between daily routines.

Age and Gender: Evaluates compatibility based on configured preferences.

Importance: Must-have, important and nice-to-have preferences receive different weights.

Deal-breakers: Failed mandatory requirements can exclude a candidate from search results.

Matching weights, importance multipliers, default radius and deal-breaker behavior are configurable in:

backend/src/main/resources/application.yml

AI Features

AI functionality is handled through the backend AiService and an AiClient interface.

Claude is the provided AI implementation. AI is optional; the application includes fallback behavior when an API key is unavailable or an AI request fails.

Feature

API Endpoint

Match explanation

GET /api/ai/explain/{userId}

Natural-language search

POST /api/ai/search

Profile bio generator

POST /api/ai/bio

Conversation starters

GET /api/ai/icebreakers/{userId}

Additional behavior:

AI requests time out after 15 seconds.

Built-in fallback responses are used when AI is unavailable.

Natural-language search uses a keyword-based parser as a fallback.

Local moderation checks are applied to bios and chat messages.

AI requests are rate-limited to 20 requests per user per minute.

Match explanations are cached for six hours.

Authentication & Security

Spring Security handles application security.

JWT access tokens expire after 15 minutes.

Refresh tokens expire after 7 days.

Refresh tokens rotate when renewed.

Reuse of an old refresh token invalidates the user's sessions.

Passwords are stored using password hashing.

AI requests are routed through the backend.

Chat Architecture

Chat uses REST APIs with polling every four seconds instead of WebSockets.

This keeps the messaging implementation simple and avoids requiring additional infrastructure. WebSocket support can be introduced later if real-time messaging requirements increase.

Testing

Run backend tests:

cd backend
mvn test

The test suite includes:

MatchServiceTest: Matching scores, distance, budget overlap, deal-breakers, importance and configurable weights.

KeywordSearchParserTest: Natural-language keyword parsing and fallback search behavior.

Project Structure

FlatMate-Finder/
│
├── backend/
│   ├── src/main/java/com/flatmate/
│   │   ├── auth/        # Registration, login and JWT
│   │   ├── profile/     # Profiles and preferences
│   │   ├── match/       # Matching and ranking engine
│   │   ├── interest/    # Interests, shortlist and reports
│   │   ├── chat/        # Messaging
│   │   ├── ai/          # AI integration and fallbacks
│   │   ├── admin/       # Admin functionality
│   │   └── common/      # Shared configuration and utilities
│   │
│   └── src/main/resources/
│       └── db/migration/ # Flyway migrations
│
├── frontend/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       └── pages/
│
├── Dockerfile
├── .env.example
└── README.md

Future Improvements

Persistent cloud storage for profile photos.

More advanced real-time chat.

Improved AI-based roommate recommendations.

Additional profile verification and safety features.

Expanded automated integration and frontend tests.

Author

Sumaiya Shabab

GitHub: https://github.com/sumaiya0786

Project: FlatMate Finder

Live Website: https://flatmate-frontend-zkbb.onrender.com/

# StoryForge AI ⚒️✨

The ultimate AI-driven RPG generation engine. Forge universes, inhabit them with unique characters, and hear them speak with high-fidelity backend audio.

## 🚀 Quick Start

### 1. Prerequisites
- **Node.js**: v20 or later.
- **PostgreSQL**: A connection string (Supabase recommended).
- **Cloudinary**: Account for image and audio storage.
- **Gemini AI**: API Key from Google AI Studio.

### 2. Backend Setup
1. `cd backend`
2. `npm install`
3. Create a `.env` file with these values:
   ```env
   PORT=3001
   GEMINI_API_KEY=your_key
   CLOUDINARY_CLOUD_NAME=your_name
   CLOUDINARY_API_KEY=your_key
   CLOUDINARY_API_SECRET=your_secret
   DATABASE_URL=your_postgres_uri
   ```
4. **Initialize DB**: `node init-db.js`
5. **Start**: `npm start` (Runs on http://localhost:3001)

### 3. Frontend Setup
1. `cd frontend`
2. `npm install`
3. `npm run dev` (Runs on http://localhost:5173)

## 🛠 Features

- **Granular Generation**: Lore -> Characters -> Visuals -> Dialogues.
- **Gemini 3 Engine**: Latest AI narrations and reasoning.
- **Backend Audio 🎙️**: Persistent voices via Gemini TTS + Cloudinary.
- **Prompt Caching**: MD5 hashing to save costs and time.
- **Rich Editor**: Add custom quests and inhabitants.
- **Full Persistence**: Export to JSON or rely on the PostgreSQL database.

## 🛠 Technical Stack
- **Frontend**: React 18, Tailwind CSS 3, Vite.
- **Backend**: Node.js, Express, PostgreSQL (pg).
- **Storage**: Cloudinary (Images/Audio).
- **AI**: Google Generative AI (Gemini 3 Flash/Pro/TTS).

---
*Forged with precision by StoryForge AI.*

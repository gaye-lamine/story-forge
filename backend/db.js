import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

/**
 * Saves a universe lore.
 */
export const saveUniverse = async (title, description) => {
    const res = await pool.query(
        'INSERT INTO universes (title, description) VALUES ($1, $2) RETURNING id',
        [title, description]
    );
    return res.rows[0].id;
};

/**
 * Saves a character.
 */
export const saveCharacter = async (universeId, char) => {
    await pool.query(
        'INSERT INTO characters (universe_id, name, role, traits, bio, avatar_url) VALUES ($1, $2, $3, $4, $5, $6)',
        [universeId, char.name, char.role, char.traits, char.bio, char.avatar_url]
    );
};



/**
 * Saves an asset (image/audio).
 */
export const saveAsset = async (universeId, type, url, promptUsed) => {
    await pool.query(
        'INSERT INTO assets (universe_id, type, url, prompt_used) VALUES ($1, $2, $3, $4)',
        [universeId, type, url, promptUsed]
    );
};

/**
 * Saves a dialogue.
 */
export const saveDialogue = async (universeId, content) => {
    await pool.query(
        'INSERT INTO dialogues (universe_id, content) VALUES ($1, $2)',
        [universeId, JSON.stringify(content)]
    );
};

/**
 * Saves a quest.
 */
export const saveQuest = async (universeId, quest) => {
    const res = await pool.query(
        'INSERT INTO quests (universe_id, title, description, type, status) VALUES ($1, $2, $3, $4, $5) RETURNING id',
        [universeId, quest.title, quest.description, quest.type, 'available']
    );
    return res.rows[0].id;
};
/**
 * Gets a cached response for a prompt hash.
 */
export const getCachedPrompt = async (promptHash) => {
    const res = await pool.query(
        'SELECT response FROM prompt_cache WHERE prompt_hash = $1',
        [promptHash]
    );
    return res.rows.length > 0 ? res.rows[0].response : null;
};

/**
 * Saves a prompt and its response to the cache.
 */
export const saveCachedPrompt = async (promptHash, response) => {
    await pool.query(
        'INSERT INTO prompt_cache (prompt_hash, response) VALUES ($1, $2) ON CONFLICT (prompt_hash) DO NOTHING',
        [promptHash, JSON.stringify(response)]
    );
};

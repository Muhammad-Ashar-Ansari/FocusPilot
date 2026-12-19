# Independent deployment

The ChatGPT-specific hosting manifest is intentionally omitted; the source, tests, quota migration and example Worker deployment config are included.

Run npm run build, npm test and npm run dev to verify locally. For external hosting, copy wrangler.example.toml to wrangler.toml, create a D1 database, set its ID, apply drizzle/0000_ai_quota.sql, configure GEMINI_API_KEY as a hosted secret and deploy the build. Never commit any API key, .env file, credentials or tokens.

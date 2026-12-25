CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS users (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 email TEXT UNIQUE, phone TEXT UNIQUE, password_hash TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','active','suspended','closed')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS user_profiles (
 user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 display_name TEXT, date_of_birth DATE, country_code CHAR(2) NOT NULL DEFAULT 'NG',
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS jurisdiction_permissions (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), state_code TEXT NOT NULL,
 licence_reference TEXT, regulator_name TEXT, valid_from DATE, valid_until DATE,
 verified BOOLEAN NOT NULL DEFAULT FALSE, notes TEXT,
 UNIQUE(state_code,licence_reference)
);
CREATE TABLE IF NOT EXISTS responsible_gaming_limits (
 user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 daily_deposit_limit_kobo BIGINT, weekly_deposit_limit_kobo BIGINT,
 monthly_deposit_limit_kobo BIGINT, self_excluded_until TIMESTAMPTZ,
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS audit_logs (
 id BIGSERIAL PRIMARY KEY, actor_user_id UUID REFERENCES users(id),
 action TEXT NOT NULL, resource_type TEXT NOT NULL, resource_id TEXT,
 metadata JSONB NOT NULL DEFAULT '{}'::jsonb, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Jurisdictions are NOT authorised by default. Do not enable real wagering until permissions are verified.

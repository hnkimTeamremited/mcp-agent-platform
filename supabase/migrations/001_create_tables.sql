-- Migration 001: Create core tables for MCP Agent Platform
-- Run this in the Supabase SQL Editor

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- Table: user_profiles
-- Stores encryption keys alongside user identity.
-- Linked to auth.users via id (same UUID).
-- ============================================================
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  encrypted_dek TEXT,
  dek_iv TEXT,
  dek_salt TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Table: mcp_connections
-- Stores encrypted MCP service credentials per user.
-- ============================================================
CREATE TABLE IF NOT EXISTS mcp_connections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  service_name TEXT NOT NULL,
  encrypted_credentials TEXT NOT NULL,
  encryption_iv TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mcp_connections_user
  ON mcp_connections(user_id);

-- Prevent duplicate active connections per service per user
CREATE UNIQUE INDEX IF NOT EXISTS idx_mcp_connections_unique_active
  ON mcp_connections(user_id, service_name)
  WHERE is_active = true;

-- ============================================================
-- Table: agent_configs
-- User-defined agent configurations with allowed services.
-- ============================================================
CREATE TABLE IF NOT EXISTS agent_configs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  system_prompt TEXT,
  allowed_services TEXT[],
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_agent_configs_user
  ON agent_configs(user_id);

-- ============================================================
-- Table: action_history
-- Log of all agent-executed actions with status tracking.
-- ============================================================
CREATE TABLE IF NOT EXISTS action_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  agent_config_id UUID REFERENCES agent_configs(id) ON DELETE SET NULL,
  query TEXT NOT NULL,
  executed_actions JSONB,
  status TEXT NOT NULL CHECK (status IN ('success', 'partial', 'failed')),
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_action_history_user
  ON action_history(user_id, created_at DESC);

-- ============================================================
-- Table: rate_limits
-- Sliding window rate limit tracking per user per endpoint.
-- ============================================================
CREATE TABLE IF NOT EXISTS rate_limits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL,
  count INTEGER DEFAULT 1,
  window_start TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_lookup
  ON rate_limits(user_id, endpoint, window_start);

-- ============================================================
-- Row Level Security (RLS) Policies
-- ============================================================

-- user_profiles: users can only read/update their own profile
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = id);

-- mcp_connections: full CRUD scoped to own user_id
ALTER TABLE mcp_connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own connections"
  ON mcp_connections FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own connections"
  ON mcp_connections FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own connections"
  ON mcp_connections FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own connections"
  ON mcp_connections FOR DELETE
  USING (auth.uid() = user_id);

-- agent_configs: full CRUD scoped to own user_id
ALTER TABLE agent_configs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own agent configs"
  ON agent_configs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own agent configs"
  ON agent_configs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own agent configs"
  ON agent_configs FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own agent configs"
  ON agent_configs FOR DELETE
  USING (auth.uid() = user_id);

-- action_history: read + insert only (no update/delete by users)
ALTER TABLE action_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own action history"
  ON action_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own action history"
  ON action_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- rate_limits: managed by service role key in API routes
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own rate limits"
  ON rate_limits FOR SELECT
  USING (auth.uid() = user_id);

-- Service role key bypasses RLS for insert/update operations
-- No additional policies needed for API route operations

-- ============================================================
-- Function: auto-create user_profiles on signup
-- Triggered by Supabase Auth on new user creation.
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists, then create
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- Function: auto-update updated_at on mcp_connections
-- ============================================================
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS mcp_connections_updated_at ON mcp_connections;
CREATE TRIGGER mcp_connections_updated_at
  BEFORE UPDATE ON mcp_connections
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

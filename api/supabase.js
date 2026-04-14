// ════════════════════════════════════════
// api/supabase.js – Supabase client wrapper
// ════════════════════════════════════════

let _supabase = null;

function getSupabase() {
  if (_supabase) return _supabase;
  const url = localStorage.getItem('4learn_sb_url');
  const key = localStorage.getItem('4learn_sb_key');
  if (!url || !key) return null;
  _supabase = supabase.createClient(url, key);
  return _supabase;
}

function resetSupabaseClient() { _supabase = null; }

// ── Generic CRUD helpers ───────────────

async function dbSelect(table, query = {}) {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase not configured');
  let req = sb.from(table).select(query.select || '*');
  if (query.eq)     Object.entries(query.eq).forEach(([k, v]) => { req = req.eq(k, v); });
  if (query.order)  req = req.order(query.order, { ascending: query.asc ?? true });
  if (query.limit)  req = req.limit(query.limit);
  const { data, error } = await req;
  if (error) throw error;
  return data;
}

async function dbInsert(table, row) {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase not configured');
  const { data, error } = await sb.from(table).insert(row).select().single();
  if (error) throw error;
  return data;
}

async function dbUpdate(table, id, updates) {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase not configured');
  const { data, error } = await sb.from(table).update(updates).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

async function dbDelete(table, id) {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase not configured');
  const { error } = await sb.from(table).delete().eq('id', id);
  if (error) throw error;
  return true;
}

async function dbUpsert(table, row, conflictCol) {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase not configured');
  const opts = conflictCol ? { onConflict: conflictCol } : {};
  const { data, error } = await sb.from(table).upsert(row, opts).select().single();
  if (error) throw error;
  return data;
}

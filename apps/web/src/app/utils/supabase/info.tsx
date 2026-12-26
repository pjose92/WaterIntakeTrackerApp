const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

if (!url || !anonKey) {
  throw new Error(
    'Missing Supabase configuration. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
  );
}

const parsedUrl = new URL(url);

if (!['https:', 'http:'].includes(parsedUrl.protocol)) {
  throw new Error('Invalid Supabase URL protocol.');
}

export const supabaseUrl = url.replace(/\/+$/, '');
export const publicAnonKey = anonKey;

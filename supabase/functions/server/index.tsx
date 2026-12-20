import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'jsr:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// Sign up route
app.post('/make-server-9f8cc048/signup', async (c) => {
  try {
    const { email, password, name } = await c.req.json();

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true,
    });

    if (error) {
      console.error('Sign up error:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ user: data.user });
  } catch (error: any) {
    console.error('Sign up error:', error);
    return c.json({ error: error.message || 'Failed to sign up' }, 500);
  }
});

// Get user profile
app.get('/make-server-9f8cc048/profile', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);

    if (!user?.id || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const profile = await kv.get(`profile:${user.id}`);
    return c.json({ profile });
  } catch (error: any) {
    console.error('Error getting profile:', error);
    return c.json({ error: error.message || 'Failed to get profile' }, 500);
  }
});

// Create or update user profile
app.post('/make-server-9f8cc048/profile', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);

    if (!user?.id || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { gender, reminderInterval, unit } = await c.req.json();

    const profile = {
      gender,
      reminderInterval,
      unit: unit || 'cups',
      createdAt: Date.now(),
    };

    await kv.set(`profile:${user.id}`, profile);

    return c.json({ success: true, profile });
  } catch (error: any) {
    console.error('Error creating profile:', error);
    return c.json({ error: error.message || 'Failed to create profile' }, 500);
  }
});

// Update reminder interval
app.put('/make-server-9f8cc048/profile', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);

    if (!user?.id || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { reminderInterval, unit } = await c.req.json();
    const profile = await kv.get(`profile:${user.id}`);

    if (!profile) {
      return c.json({ error: 'Profile not found' }, 404);
    }

    const updatedProfile = {
      ...profile,
      reminderInterval: reminderInterval !== undefined ? reminderInterval : profile.reminderInterval,
      unit: unit !== undefined ? unit : profile.unit,
    };

    await kv.set(`profile:${user.id}`, updatedProfile);

    return c.json({ success: true, profile: updatedProfile });
  } catch (error: any) {
    console.error('Error updating profile:', error);
    return c.json({ error: error.message || 'Failed to update profile' }, 500);
  }
});

// Get water entries
app.get('/make-server-9f8cc048/water-entries', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);

    if (!user?.id || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const entries = await kv.get(`water-entries:${user.id}`);
    return c.json({ entries: entries || [] });
  } catch (error: any) {
    console.error('Error getting water entries:', error);
    return c.json({ error: error.message || 'Failed to get water entries' }, 500);
  }
});

// Add water entry
app.post('/make-server-9f8cc048/water-entries', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);

    if (!user?.id || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { amount } = await c.req.json();

    const entries = (await kv.get(`water-entries:${user.id}`)) || [];
    
    const newEntry = {
      timestamp: Date.now(),
      amount: parseFloat(amount),
    };

    entries.push(newEntry);

    // Keep only last 100 entries to avoid storage bloat
    const recentEntries = entries.slice(-100);

    await kv.set(`water-entries:${user.id}`, recentEntries);

    return c.json({ success: true, entry: newEntry });
  } catch (error: any) {
    console.error('Error adding water entry:', error);
    return c.json({ error: error.message || 'Failed to add water entry' }, 500);
  }
});

Deno.serve(app.fetch);
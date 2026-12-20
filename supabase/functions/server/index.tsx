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

    const { gender, reminderInterval, unit, phoneNumber, customGoal, darkMode, presets } = await c.req.json();

    const profile = {
      gender,
      reminderInterval,
      unit: unit || 'cups',
      phoneNumber: phoneNumber || '',
      customGoal: customGoal || null,
      darkMode: darkMode || false,
      presets: presets || null,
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

    const { reminderInterval, unit, phoneNumber, customGoal, darkMode, presets } = await c.req.json();
    const profile = await kv.get(`profile:${user.id}`);

    if (!profile) {
      return c.json({ error: 'Profile not found' }, 404);
    }

    const updatedProfile = {
      ...profile,
      reminderInterval: reminderInterval !== undefined ? reminderInterval : profile.reminderInterval,
      unit: unit !== undefined ? unit : profile.unit,
      phoneNumber: phoneNumber !== undefined ? phoneNumber : profile.phoneNumber,
      customGoal: customGoal !== undefined ? customGoal : profile.customGoal,
      darkMode: darkMode !== undefined ? darkMode : profile.darkMode,
      presets: presets !== undefined ? presets : profile.presets,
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

// Update water entry
app.put('/make-server-9f8cc048/water-entries', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);

    if (!user?.id || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { timestamp, newAmount } = await c.req.json();

    const entries = (await kv.get(`water-entries:${user.id}`)) || [];
    
    const updatedEntries = entries.map((entry: any) => 
      entry.timestamp === timestamp ? { ...entry, amount: parseFloat(newAmount) } : entry
    );

    await kv.set(`water-entries:${user.id}`, updatedEntries);

    return c.json({ success: true });
  } catch (error: any) {
    console.error('Error updating water entry:', error);
    return c.json({ error: error.message || 'Failed to update water entry' }, 500);
  }
});

// Delete water entry
app.delete('/make-server-9f8cc048/water-entries', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);

    if (!user?.id || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { timestamp } = await c.req.json();

    const entries = (await kv.get(`water-entries:${user.id}`)) || [];
    
    const filteredEntries = entries.filter((entry: any) => entry.timestamp !== timestamp);

    await kv.set(`water-entries:${user.id}`, filteredEntries);

    return c.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting water entry:', error);
    return c.json({ error: error.message || 'Failed to delete water entry' }, 500);
  }
});

// Send SMS reminder
app.post('/make-server-9f8cc048/send-reminder', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);

    if (!user?.id || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const profile = await kv.get(`profile:${user.id}`);

    if (!profile || !profile.phoneNumber) {
      return c.json({ error: 'Phone number not found in profile' }, 400);
    }

    const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID');
    const authToken = Deno.env.get('TWILIO_AUTH_TOKEN');
    const twilioNumber = Deno.env.get('TWILIO_PHONE_NUMBER');

    if (!accountSid || !authToken || !twilioNumber) {
      console.error('Missing Twilio credentials in environment variables');
      return c.json({ error: 'SMS service not configured' }, 500);
    }

    const message = `💧 HydroTracker Reminder: Time to drink water! Stay hydrated and healthy. 🌊`;

    // Send SMS using Twilio
    const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    
    const formData = new URLSearchParams();
    formData.append('To', profile.phoneNumber);
    formData.append('From', twilioNumber);
    formData.append('Body', message);

    const response = await fetch(twilioUrl, {
      method: 'POST',
      headers: {
        'Authorization': 'Basic ' + btoa(`${accountSid}:${authToken}`),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Twilio API error:', errorData);
      return c.json({ error: 'Failed to send SMS', details: errorData }, 500);
    }

    const data = await response.json();
    console.log('SMS sent successfully:', data.sid);

    return c.json({ success: true, messageSid: data.sid });
  } catch (error: any) {
    console.error('Error sending SMS reminder:', error);
    return c.json({ error: error.message || 'Failed to send SMS reminder' }, 500);
  }
});

// Delete user account and data
app.delete('/make-server-9f8cc048/delete-account', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userId = user.id;

    // 1. Delete KV data
    await kv.mdel([`profile:${userId}`, `water-entries:${userId}`]);

    // 2. Delete user from Supabase Auth
    const { error: deleteError } = await supabase.auth.admin.deleteUser(userId);

    if (deleteError) {
      console.error('Error deleting user from auth:', deleteError);
      return c.json({ error: 'Failed to delete user account' }, 500);
    }

    return c.json({ success: true });
  } catch (error: any) {
    console.error('Error in delete account flow:', error);
    return c.json({ error: error.message || 'Failed to delete account' }, 500);
  }
});

Deno.serve(app.fetch);
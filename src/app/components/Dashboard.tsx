import { useState, useEffect } from 'react';
import { projectId } from '../utils/supabase/info';
import { Droplet, Plus, LogOut, Settings, TrendingUp } from 'lucide-react';

interface DashboardProps {
  accessToken: string;
  onLogout: () => void;
}

interface WaterEntry {
  timestamp: number;
  amount: number;
}

interface Profile {
  gender: 'male' | 'female';
  reminderInterval: number;
}

export function Dashboard({ accessToken, onLogout }: DashboardProps) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [entries, setEntries] = useState<WaterEntry[]>([]);
  const [customAmount, setCustomAmount] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [lastReminder, setLastReminder] = useState<number>(Date.now());
  const [showSettings, setShowSettings] = useState(false);
  const [newReminderInterval, setNewReminderInterval] = useState(2);

  useEffect(() => {
    loadProfile();
    loadEntries();
  }, []);

  useEffect(() => {
    if (!profile) return;

    const checkReminder = () => {
      const now = Date.now();
      const hoursSinceLastReminder = (now - lastReminder) / (1000 * 60 * 60);

      if (hoursSinceLastReminder >= profile.reminderInterval) {
        if (Notification.permission === 'granted') {
          new Notification('Time to Drink Water! 💧', {
            body: `It's been ${profile.reminderInterval} hour(s). Stay hydrated!`,
            icon: '/favicon.ico',
          });
        }
        setLastReminder(now);
      }
    };

    // Request notification permission
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    const interval = setInterval(checkReminder, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [profile, lastReminder]);

  const loadProfile = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-9f8cc048/profile`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setProfile(data.profile);
        setNewReminderInterval(data.profile.reminderInterval);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const loadEntries = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-9f8cc048/water-entries`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setEntries(data.entries || []);
      }
    } catch (error) {
      console.error('Error loading entries:', error);
    }
  };

  const addWaterEntry = async (amount: number) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-9f8cc048/water-entries`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ amount }),
        }
      );

      if (response.ok) {
        loadEntries();
        setShowCustomInput(false);
        setCustomAmount('');
      }
    } catch (error) {
      console.error('Error adding water entry:', error);
    }
  };

  const updateReminderInterval = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-9f8cc048/profile`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ reminderInterval: newReminderInterval }),
        }
      );

      if (response.ok) {
        loadProfile();
        setShowSettings(false);
      }
    } catch (error) {
      console.error('Error updating reminder interval:', error);
    }
  };

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const dailyGoalCups = profile.gender === 'male' ? 15.5 : 11.5;
  const dailyGoalLiters = profile.gender === 'male' ? 3.7 : 2.7;

  // Calculate today's total
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayTimestamp = today.getTime();

  const todayEntries = entries.filter((entry) => entry.timestamp >= todayTimestamp);
  const totalToday = todayEntries.reduce((sum, entry) => sum + entry.amount, 0);
  const progressPercentage = Math.min((totalToday / dailyGoalCups) * 100, 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 p-4 pb-24">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 pt-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
              <Droplet className="w-6 h-6 text-white" fill="white" />
            </div>
            <h1 className="text-gray-900">HydroTracker</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-white rounded-lg transition-colors"
            >
              <Settings className="w-6 h-6" />
            </button>
            <button
              onClick={onLogout}
              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-white rounded-lg transition-colors"
            >
              <LogOut className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="text-gray-900 mb-4">Settings</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="reminderIntervalSetting" className="block text-gray-700 mb-2">
                  Reminder Interval
                </label>
                <select
                  id="reminderIntervalSetting"
                  value={newReminderInterval}
                  onChange={(e) => setNewReminderInterval(Number(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={1}>Every 1 hour</option>
                  <option value={2}>Every 2 hours</option>
                  <option value={3}>Every 3 hours</option>
                  <option value={4}>Every 4 hours</option>
                </select>
              </div>
              <button
                onClick={updateReminderInterval}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        )}

        {/* Progress Card */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-gray-900">Today's Progress</h2>
            <div className="flex items-center gap-1 text-blue-500">
              <TrendingUp className="w-5 h-5" />
              <span>{Math.round(progressPercentage)}%</span>
            </div>
          </div>

          <div className="mb-6">
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-400 to-cyan-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <p className="text-gray-600 mb-1">Current</p>
              <p className="text-blue-700">{totalToday.toFixed(1)} cups</p>
              <p className="text-gray-500 text-sm">{(totalToday * 0.24).toFixed(2)} L</p>
            </div>
            <div className="text-center p-4 bg-cyan-50 rounded-xl">
              <p className="text-gray-600 mb-1">Goal</p>
              <p className="text-cyan-700">{dailyGoalCups} cups</p>
              <p className="text-gray-500 text-sm">{dailyGoalLiters} L</p>
            </div>
          </div>

          {/* Quick Add Buttons */}
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => addWaterEntry(1)}
              className="py-3 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors"
            >
              +1 cup
            </button>
            <button
              onClick={() => addWaterEntry(2)}
              className="py-3 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors"
            >
              +2 cups
            </button>
            <button
              onClick={() => setShowCustomInput(!showCustomInput)}
              className="py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Custom
            </button>
          </div>

          {showCustomInput && (
            <div className="mt-4 flex gap-2">
              <input
                type="number"
                step="0.1"
                placeholder="Enter cups"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={() => {
                  const amount = parseFloat(customAmount);
                  if (amount > 0) {
                    addWaterEntry(amount);
                  }
                }}
                className="px-6 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
              >
                Add
              </button>
            </div>
          )}
        </div>

        {/* Recent Entries */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-gray-900 mb-4">Recent Entries</h2>
          <div className="space-y-3">
            {todayEntries.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No water logged today. Start tracking your hydration!
              </p>
            ) : (
              todayEntries
                .sort((a, b) => b.timestamp - a.timestamp)
                .slice(0, 10)
                .map((entry, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Droplet className="w-5 h-5 text-blue-500" fill="currentColor" />
                      </div>
                      <div>
                        <p className="text-gray-900">{entry.amount.toFixed(1)} cups</p>
                        <p className="text-gray-500 text-sm">
                          {new Date(entry.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <p className="text-gray-600">{(entry.amount * 0.24).toFixed(2)} L</p>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

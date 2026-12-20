import { useState, useEffect } from 'react';
import { projectId } from '../utils/supabase/info';
import { Droplet, Plus, LogOut, Settings, TrendingUp, Edit2, Trash2, Check, X } from 'lucide-react';

interface DashboardProps {
  accessToken: string;
  onLogout: () => void;
}

type Unit = 'oz' | 'cups' | 'liters';

interface WaterEntry {
  timestamp: number;
  amount: number;
}

interface Profile {
  gender: 'male' | 'female';
  reminderInterval: number;
  unit: Unit;
  phoneNumber?: string;
}

export function Dashboard({ accessToken, onLogout }: DashboardProps) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [entries, setEntries] = useState<WaterEntry[]>([]);
  const [customAmount, setCustomAmount] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [lastReminder, setLastReminder] = useState<number>(Date.now());
  const [showSettings, setShowSettings] = useState(false);
  const [newReminderInterval, setNewReminderInterval] = useState(2);
  const [newUnit, setNewUnit] = useState<Unit>('cups');
  const [newPhoneNumber, setNewPhoneNumber] = useState('');
  const [editingEntryIndex, setEditingEntryIndex] = useState<number | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [showWeeklyView, setShowWeeklyView] = useState(false);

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
        setNewUnit(data.profile.unit);
        setNewPhoneNumber(data.profile.phoneNumber || '');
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
          body: JSON.stringify({ reminderInterval: newReminderInterval, unit: newUnit, phoneNumber: newPhoneNumber }),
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

  const sendTestSMS = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-9f8cc048/send-reminder`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        alert('Test SMS sent! Check your phone.');
      } else {
        const data = await response.json();
        alert(`Failed to send SMS: ${data.error}`);
      }
    } catch (error) {
      console.error('Error sending test SMS:', error);
      alert('Failed to send test SMS');
    }
  };

  const updateWaterEntry = async (timestamp: number, newAmount: number) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-9f8cc048/water-entries`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ timestamp, newAmount }),
        }
      );

      if (response.ok) {
        loadEntries();
        setEditingEntryIndex(null);
        setEditAmount('');
      }
    } catch (error) {
      console.error('Error updating water entry:', error);
    }
  };

  const deleteWaterEntry = async (timestamp: number) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-9f8cc048/water-entries`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ timestamp }),
        }
      );

      if (response.ok) {
        loadEntries();
      }
    } catch (error) {
      console.error('Error deleting water entry:', error);
    }
  };

  const getWeeklyData = () => {
    const weekData = [];
    const currentDate = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(currentDate);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const dayStart = date.getTime();
      const dayEnd = dayStart + 24 * 60 * 60 * 1000;
      
      const dayEntries = entries.filter(
        (entry) => entry.timestamp >= dayStart && entry.timestamp < dayEnd
      );
      const totalCups = dayEntries.reduce((sum, entry) => sum + entry.amount, 0);
      
      weekData.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        totalCups,
        totalInUnit: convertFromCups(totalCups, profile.unit),
        percentage: Math.min((totalCups / dailyGoalCups) * 100, 100),
      });
    }
    
    return weekData;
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

  // Helper functions for unit conversion
  const convertFromCups = (cups: number, unit: Unit): number => {
    if (unit === 'oz') return cups * 8;
    if (unit === 'liters') return cups * 0.24;
    return cups;
  };

  const convertToCups = (amount: number, unit: Unit): number => {
    if (unit === 'oz') return amount / 8;
    if (unit === 'liters') return amount / 0.24;
    return amount;
  };

  const getUnitLabel = (unit: Unit): string => {
    if (unit === 'oz') return 'oz';
    if (unit === 'liters') return 'L';
    return 'cups';
  };

  const dailyGoalCups = profile.gender === 'male' ? 15.5 : 11.5;
  const dailyGoalInUnit = convertFromCups(dailyGoalCups, profile.unit);

  // Calculate today's total
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayTimestamp = today.getTime();

  const todayEntries = entries.filter((entry) => entry.timestamp >= todayTimestamp);
  const totalTodayCups = todayEntries.reduce((sum, entry) => sum + entry.amount, 0);
  const totalTodayInUnit = convertFromCups(totalTodayCups, profile.unit);
  const progressPercentage = Math.min((totalTodayCups / dailyGoalCups) * 100, 100);

  const quickAddAmount1 = profile.unit === 'oz' ? 8 : profile.unit === 'liters' ? 0.25 : 1;
  const quickAddAmount2 = profile.unit === 'oz' ? 16 : profile.unit === 'liters' ? 0.5 : 2;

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
              <div>
                <label htmlFor="unitSetting" className="block text-gray-700 mb-2">
                  Unit
                </label>
                <select
                  id="unitSetting"
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value as Unit)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="oz">Ounces (oz)</option>
                  <option value="cups">Cups</option>
                  <option value="liters">Liters (L)</option>
                </select>
              </div>
              <div>
                <label htmlFor="phoneNumberSetting" className="block text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  id="phoneNumberSetting"
                  type="text"
                  value={newPhoneNumber}
                  onChange={(e) => setNewPhoneNumber(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={updateReminderInterval}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg transition-colors"
              >
                Save Changes
              </button>
              {profile.phoneNumber && (
                <button
                  onClick={sendTestSMS}
                  className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg transition-colors mt-2"
                >
                  Send Test SMS
                </button>
              )}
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
              <p className="text-blue-700">{totalTodayInUnit.toFixed(1)} {getUnitLabel(profile.unit)}</p>
            </div>
            <div className="text-center p-4 bg-cyan-50 rounded-xl">
              <p className="text-gray-600 mb-1">Goal</p>
              <p className="text-cyan-700">{dailyGoalInUnit.toFixed(1)} {getUnitLabel(profile.unit)}</p>
            </div>
          </div>

          {/* Quick Add Buttons */}
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => addWaterEntry(quickAddAmount1)}
              className="py-3 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors"
            >
              +{quickAddAmount1} {getUnitLabel(profile.unit)}
            </button>
            <button
              onClick={() => addWaterEntry(quickAddAmount2)}
              className="py-3 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors"
            >
              +{quickAddAmount2} {getUnitLabel(profile.unit)}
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
                placeholder={`Enter ${getUnitLabel(profile.unit)}`}
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={() => {
                  const amount = parseFloat(customAmount);
                  if (amount > 0) {
                    const amountInCups = convertToCups(amount, profile.unit);
                    addWaterEntry(amountInCups);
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
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-gray-900">Recent Entries</h2>
            <button
              onClick={() => setShowWeeklyView(!showWeeklyView)}
              className="text-blue-500 hover:text-blue-600 text-sm"
            >
              {showWeeklyView ? 'Hide' : 'View'} Weekly Stats
            </button>
          </div>
          <div className="space-y-3">
            {todayEntries.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No water logged today. Start tracking your hydration!
              </p>
            ) : (
              todayEntries
                .sort((a, b) => b.timestamp - a.timestamp)
                .slice(0, 10)
                .map((entry, index) => {
                  const isEditing = editingEntryIndex === index;
                  return (
                    <div
                      key={entry.timestamp}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      {isEditing ? (
                        <>
                          <div className="flex items-center gap-3 flex-1">
                            <input
                              type="number"
                              step="0.1"
                              value={editAmount}
                              onChange={(e) => setEditAmount(e.target.value)}
                              className="w-24 px-3 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <span className="text-gray-600">{getUnitLabel(profile.unit)}</span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                const amount = parseFloat(editAmount);
                                if (amount > 0) {
                                  const amountInCups = convertToCups(amount, profile.unit);
                                  updateWaterEntry(entry.timestamp, amountInCups);
                                }
                              }}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            >
                              <Check className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingEntryIndex(null);
                                setEditAmount('');
                              }}
                              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <Droplet className="w-5 h-5 text-blue-500" fill="currentColor" />
                            </div>
                            <div>
                              <p className="text-gray-900">
                                {convertFromCups(entry.amount, profile.unit).toFixed(1)} {getUnitLabel(profile.unit)}
                              </p>
                              <p className="text-gray-500 text-sm">
                                {new Date(entry.timestamp).toLocaleTimeString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setEditingEntryIndex(index);
                                setEditAmount(convertFromCups(entry.amount, profile.unit).toFixed(1));
                              }}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm('Delete this entry?')) {
                                  deleteWaterEntry(entry.timestamp);
                                }
                              }}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })
            )}
          </div>
        </div>

        {/* Weekly View */}
        {showWeeklyView && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-gray-900 mb-4">Weekly Overview</h2>
            <div className="space-y-4">
              {getWeeklyData().map((day) => (
                <div key={day.date} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-900">{day.day}</p>
                      <p className="text-gray-500 text-sm">{day.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-900">
                        {day.totalInUnit.toFixed(1)} {getUnitLabel(profile.unit)}
                      </p>
                      <p className="text-gray-500 text-sm">{Math.round(day.percentage)}% of goal</p>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-blue-400 to-cyan-500 h-full rounded-full transition-all"
                      style={{ width: `${day.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
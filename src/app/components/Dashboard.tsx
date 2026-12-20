import { useState, useEffect } from 'react';
import { projectId } from '../utils/supabase/info';
import { Droplet, Plus, LogOut, Settings, TrendingUp, Edit2, Trash2, Check, X, Calendar, Info, ChevronLeft, ChevronRight } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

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
  const [showEducationModal, setShowEducationModal] = useState(false);
  const [showCharts, setShowCharts] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'today' | 'date' | 'range'>('today');
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());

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

  const getFilteredEntries = () => {
    if (viewMode === 'today') {
      return todayEntries;
    } else if (viewMode === 'date') {
      const dateStart = new Date(selectedDate);
      dateStart.setHours(0, 0, 0, 0);
      const dateEnd = new Date(selectedDate);
      dateEnd.setHours(23, 59, 59, 999);
      return entries.filter(
        (entry) => entry.timestamp >= dateStart.getTime() && entry.timestamp <= dateEnd.getTime()
      );
    } else if (viewMode === 'range') {
      const rangeStart = new Date(startDate);
      rangeStart.setHours(0, 0, 0, 0);
      const rangeEnd = new Date(endDate);
      rangeEnd.setHours(23, 59, 59, 999);
      return entries.filter(
        (entry) => entry.timestamp >= rangeStart.getTime() && entry.timestamp <= rangeEnd.getTime()
      );
    }
    return todayEntries;
  };

  const getChartData = () => {
    const chartData = [];
    const daysToShow = 14; // Last 14 days
    const currentDate = new Date();
    
    for (let i = daysToShow - 1; i >= 0; i--) {
      const date = new Date(currentDate);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const dayStart = date.getTime();
      const dayEnd = dayStart + 24 * 60 * 60 * 1000;
      
      const dayEntries = entries.filter(
        (entry) => entry.timestamp >= dayStart && entry.timestamp < dayEnd
      );
      const totalCups = dayEntries.reduce((sum, entry) => sum + entry.amount, 0);
      
      chartData.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        amount: parseFloat(convertFromCups(totalCups, profile.unit).toFixed(1)),
        goal: parseFloat(dailyGoalInUnit.toFixed(1)),
      });
    }
    
    return chartData;
  };

  const formatDateForInput = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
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

        {/* Charts Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-gray-900">Hydration Trends</h2>
            <button
              onClick={() => setShowCharts(!showCharts)}
              className="text-blue-500 hover:text-blue-600 text-sm"
            >
              {showCharts ? 'Hide' : 'Show'} Charts
            </button>
          </div>
          {showCharts && (
            <div className="space-y-6">
              <div>
                <h3 className="text-gray-700 mb-3">14-Day Trend (Line Chart)</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={getChartData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" stroke="#6b7280" style={{ fontSize: '12px' }} />
                    <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2} name={`Water (${getUnitLabel(profile.unit)})`} />
                    <Line type="monotone" dataKey="goal" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" name="Daily Goal" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div>
                <h3 className="text-gray-700 mb-3">14-Day Comparison (Bar Chart)</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={getChartData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" stroke="#6b7280" style={{ fontSize: '12px' }} />
                    <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="amount" fill="#3b82f6" name={`Water (${getUnitLabel(profile.unit)})`} />
                    <Bar dataKey="goal" fill="#10b981" opacity={0.5} name="Daily Goal" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>

        {/* Date Filtering */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-gray-900">Filter Entries</h2>
            <Calendar className="w-5 h-5 text-blue-500" />
          </div>
          <div className="space-y-4">
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('today')}
                className={`flex-1 py-2 px-4 rounded-lg transition-colors ${\n                  viewMode === 'today'\n                    ? 'bg-blue-500 text-white'\n                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'\n                }`}\n              >\n                Today\n              </button>\n              <button\n                onClick={() => setViewMode('date')}\n                className={`flex-1 py-2 px-4 rounded-lg transition-colors ${\n                  viewMode === 'date'\n                    ? 'bg-blue-500 text-white'\n                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'\n                }`}\n              >\n                Specific Date\n              </button>\n              <button\n                onClick={() => setViewMode('range')}\n                className={`flex-1 py-2 px-4 rounded-lg transition-colors ${\n                  viewMode === 'range'\n                    ? 'bg-blue-500 text-white'\n                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'\n                }`}\n              >\n                Date Range\n              </button>\n            </div>\n\n            {viewMode === 'date' && (\n              <div>\n                <label htmlFor="singleDate" className="block text-gray-700 mb-2">\n                  Select Date\n                </label>\n                <input\n                  id="singleDate"\n                  type="date"\n                  value={formatDateForInput(selectedDate)}\n                  onChange={(e) => setSelectedDate(new Date(e.target.value))}\n                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"\n                />\n              </div>\n            )}\n\n            {viewMode === 'range' && (\n              <div className="grid grid-cols-2 gap-4">\n                <div>\n                  <label htmlFor="startDate" className="block text-gray-700 mb-2">\n                    Start Date\n                  </label>\n                  <input\n                    id="startDate"\n                    type="date"\n                    value={formatDateForInput(startDate)}\n                    onChange={(e) => setStartDate(new Date(e.target.value))}\n                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"\n                  />\n                </div>\n                <div>\n                  <label htmlFor="endDate" className="block text-gray-700 mb-2">\n                    End Date\n                  </label>\n                  <input\n                    id="endDate"\n                    type="date"\n                    value={formatDateForInput(endDate)}\n                    onChange={(e) => setEndDate(new Date(e.target.value))}\n                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"\n                  />\n                </div>\n              </div>\n            )}\n\n            <div className="pt-4 border-t border-gray-200">\n              <h3 className="text-gray-700 mb-3">Filtered Results</h3>\n              <div className="space-y-2">\n                {getFilteredEntries().length === 0 ? (\n                  <p className="text-gray-500 text-center py-4">No entries found for selected period</p>\n                ) : (\n                  <>\n                    <div className="p-4 bg-blue-50 rounded-lg">\n                      <p className="text-gray-600 mb-1">Total Water</p>\n                      <p className="text-blue-700 text-lg">\n                        {convertFromCups(\n                          getFilteredEntries().reduce((sum, e) => sum + e.amount, 0),\n                          profile.unit\n                        ).toFixed(1)}{' '}\n                        {getUnitLabel(profile.unit)}\n                      </p>\n                    </div>\n                    <div className="max-h-48 overflow-y-auto space-y-2">\n                      {getFilteredEntries()\n                        .sort((a, b) => b.timestamp - a.timestamp)\n                        .map((entry) => (\n                          <div\n                            key={entry.timestamp}\n                            className="flex items-center justify-between p-2 bg-gray-50 rounded-lg text-sm"\n                          >\n                            <span className="text-gray-900">\n                              {convertFromCups(entry.amount, profile.unit).toFixed(1)} {getUnitLabel(profile.unit)}\n                            </span>\n                            <span className="text-gray-500">\n                              {new Date(entry.timestamp).toLocaleDateString()} {new Date(entry.timestamp).toLocaleTimeString()}\n                            </span>\n                          </div>\n                        ))}\n                    </div>\n                  </>\n                )}\n              </div>\n            </div>\n          </div>\n        </div>

        {/* Education Button */}
        <div className="flex justify-center mb-6">
          <button
            onClick={() => setShowEducationModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg"
          >
            <Info className="w-5 h-5" />
            Learn About Hydration
          </button>
        </div>

        {/* Education Modal */}
        {showEducationModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={() => setShowEducationModal(false)}>
            <div className="bg-white rounded-2xl shadow-xl max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
                <h2 className="text-gray-900">Hydration Education</h2>
                <button
                  onClick={() => setShowEducationModal(false)}
                  className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <h3 className="text-blue-600 mb-3">💧 Why Water is Essential</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Water makes up about 60% of your body weight and is crucial for every cell, tissue, and organ to function properly.
                    It regulates body temperature, transports nutrients, removes waste, cushions joints, and protects sensitive tissues.
                  </p>
                </div>

                <div>
                  <h3 className="text-blue-600 mb-3">📊 Daily Water Intake Recommendations</h3>
                  <div className="space-y-2 text-gray-700">
                    <p><strong>For Men:</strong> About 15.5 cups (3.7 liters) per day</p>
                    <p><strong>For Women:</strong> About 11.5 cups (2.7 liters) per day</p>
                    <p className="text-sm text-gray-600 mt-2">
                      *These are general guidelines from the U.S. National Academies of Sciences, Engineering, and Medicine.
                      Individual needs vary based on activity level, climate, and health status.
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-blue-600 mb-3">✨ Benefits of Proper Hydration</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-1">•</span>
                      <span><strong>Improved Physical Performance:</strong> Prevents muscle fatigue and enhances endurance</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-1">•</span>
                      <span><strong>Better Brain Function:</strong> Enhances concentration, mood, and memory</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-1">•</span>
                      <span><strong>Weight Management:</strong> Helps control appetite and boosts metabolism</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-1">•</span>
                      <span><strong>Healthier Skin:</strong> Maintains skin moisture and reduces appearance of wrinkles</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-1">•</span>
                      <span><strong>Digestive Health:</strong> Prevents constipation and aids in nutrient absorption</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-1">•</span>
                      <span><strong>Kidney Function:</strong> Helps flush out toxins and prevents kidney stones</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-1">•</span>
                      <span><strong>Energy Boost:</strong> Reduces fatigue and increases alertness</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-blue-600 mb-3">⚠️ Signs of Dehydration</h3>
                  <div className="grid grid-cols-2 gap-3 text-gray-700">
                    <div className="p-3 bg-red-50 rounded-lg">
                      <p>• Thirst</p>
                      <p>• Dark urine</p>
                      <p>• Fatigue</p>
                      <p>• Dizziness</p>
                    </div>
                    <div className="p-3 bg-red-50 rounded-lg">
                      <p>• Dry mouth</p>
                      <p>• Headache</p>
                      <p>• Decreased urination</p>
                      <p>• Dry skin</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-blue-600 mb-3">💡 Tips for Staying Hydrated</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li className="flex items-start gap-2">
                      <span className="text-blue-500 mt-1">1.</span>
                      <span>Carry a reusable water bottle with you throughout the day</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-500 mt-1">2.</span>
                      <span>Drink water before, during, and after exercise</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-500 mt-1">3.</span>
                      <span>Set reminders on your phone or use an app like HydroTracker</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-500 mt-1">4.</span>
                      <span>Drink water when you wake up and before each meal</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-500 mt-1">5.</span>
                      <span>Eat water-rich foods like fruits and vegetables</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-500 mt-1">6.</span>
                      <span>Flavor your water with lemon, cucumber, or mint if you find it bland</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-blue-600 mb-3">🏃 When to Drink More Water</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• During hot weather or humid conditions</li>
                    <li>• When you're physically active or exercising</li>
                    <li>• If you have a fever, diarrhea, or vomiting</li>
                    <li>• During pregnancy or while breastfeeding</li>
                    <li>• In high-altitude environments</li>
                  </ul>
                </div>

                <div className="bg-cyan-50 p-4 rounded-lg border-l-4 border-cyan-500">
                  <p className="text-gray-800">
                    <strong>Remember:</strong> Listen to your body! Thirst is a good indicator, but don't wait until you're thirsty.
                    Your urine color is also a helpful guide—pale yellow indicates good hydration, while dark yellow suggests you need more water.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
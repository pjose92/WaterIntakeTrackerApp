import { useState, useEffect } from 'react';
import { projectId } from '../utils/supabase/info';
import { supabase } from '../utils/supabase/client';
import { Droplet, Plus, LogOut, Settings, TrendingUp, Edit2, Trash2, Check, X, Calendar, Info, ChevronLeft, ChevronRight, Undo2, Award, Flame, Share2, Copy, Moon, Sun, Download, PlusCircle } from 'lucide-react';
import { Facebook, Twitter } from 'lucide-react-0.487.0';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from "sonner-2.0.3";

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
  customGoal?: number; // in CUPS
  darkMode?: boolean;
  presets?: number[]; // in CUPS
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
  const [newCustomGoal, setNewCustomGoal] = useState<string>('');
  const [newDarkMode, setNewDarkMode] = useState(false);
  const [newPresets, setNewPresets] = useState<number[]>([1, 2]); // default cups
  const [editingEntryIndex, setEditingEntryIndex] = useState<number | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [showWeeklyView, setShowWeeklyView] = useState(false);
  const [showEducationModal, setShowEducationModal] = useState(false);
  const [showCharts, setShowCharts] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'today' | 'date' | 'range'>('today');
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [showCelebration, setShowCelebration] = useState(false);
  const [lastGoalReached, setLastGoalReached] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    loadProfile();
    loadEntries();
  }, []);

  useEffect(() => {
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [newDarkMode]);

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
        setNewCustomGoal(data.profile.customGoal ? data.profile.customGoal.toString() : '');
        setNewDarkMode(data.profile.darkMode || false);
        setNewPresets(data.profile.presets || [1, 2]);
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
        toast.success(`Added ${amount.toFixed(1)} cups of water!`);
      }
    } catch (error) {
      console.error('Error adding water entry:', error);
      toast.error('Failed to add water entry');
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
          body: JSON.stringify({ 
            reminderInterval: newReminderInterval, 
            unit: newUnit, 
            phoneNumber: newPhoneNumber,
            customGoal: newCustomGoal ? parseFloat(newCustomGoal) : null,
            darkMode: newDarkMode,
            presets: newPresets
          }),
        }
      );

      if (response.ok) {
        loadProfile();
        setShowSettings(false);
        toast.success('Settings updated successfully!');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update settings');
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
        toast.success('Test SMS sent! Check your phone.');
      } else {
        const data = await response.json();
        toast.error(`Failed to send SMS: ${data.error}`);
      }
    } catch (error) {
      console.error('Error sending test SMS:', error);
      toast.error('Failed to send test SMS');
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
        toast.success('Entry updated');
      }
    } catch (error) {
      console.error('Error updating water entry:', error);
      toast.error('Failed to update entry');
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
        toast.success('Entry deleted');
      }
    } catch (error) {
      console.error('Error deleting water entry:', error);
      toast.error('Failed to delete entry');
    }
  };

  const undoLastEntry = () => {
    if (entries.length === 0) return;
    const sorted = [...entries].sort((a, b) => b.timestamp - a.timestamp);
    const last = sorted[0];
    deleteWaterEntry(last.timestamp);
    toast.success('Undid last entry');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      toast.success('Password updated successfully');
      setShowChangePassword(false);
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-9f8cc048/delete-account`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        toast.success('Account deleted successfully');
        onLogout();
      } else {
        const data = await response.json();
        toast.error(`Error: ${data.error}`);
      }
    } catch (error: any) {
      toast.error('Failed to delete account');
    }
  };

  const exportData = () => {
    try {
      if (entries.length === 0) {
        toast.error('No data to export');
        return;
      }

      const headers = ['Timestamp', 'Date', 'Time', `Amount (${getUnitLabel(profile!.unit)})`, 'Amount (Cups)'];
      const rows = entries.map(entry => {
        const date = new Date(entry.timestamp);
        return [
          entry.timestamp,
          date.toLocaleDateString(),
          date.toLocaleTimeString(),
          convertFromCups(entry.amount, profile!.unit).toFixed(2),
          entry.amount.toFixed(2)
        ];
      });

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `hydrotracker_export_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Data exported successfully!');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export data');
    }
  };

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

  // Calculate values that depend on profile
  const dailyGoalCups = profile?.customGoal || (profile?.gender === 'male' ? 15.5 : 11.5);
  const dailyGoalInUnit = profile ? convertFromCups(dailyGoalCups, profile.unit) : dailyGoalCups;

  // Calculate today's total
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayTimestamp = today.getTime();

  const todayEntries = entries.filter((entry) => entry.timestamp >= todayTimestamp);
  const totalTodayCups = todayEntries.reduce((sum, entry) => sum + entry.amount, 0);
  const totalTodayInUnit = profile ? convertFromCups(totalTodayCups, profile.unit) : totalTodayCups;
  const progressPercentage = Math.min((totalTodayCups / dailyGoalCups) * 100, 100);
  const strokeDasharray = 2 * Math.PI * 90;
  const strokeDashoffset = strokeDasharray - (strokeDasharray * progressPercentage) / 100;

  const quickAddAmount1 = profile?.presets?.[0] ? convertFromCups(profile.presets[0], profile.unit) : (profile?.unit === 'oz' ? 8 : profile?.unit === 'liters' ? 0.25 : 1);
  const quickAddAmount2 = profile?.presets?.[1] ? convertFromCups(profile.presets[1], profile.unit) : (profile?.unit === 'oz' ? 16 : profile?.unit === 'liters' ? 0.5 : 2);

  // Calculate streak
  const calculateStreak = () => {
    if (!profile) return { current: 0, best: 0 };
    
    const daysData = [];
    const currentDate = new Date();
    
    // Go back up to 100 days to calculate streaks
    for (let i = 0; i < 100; i++) {
      const date = new Date(currentDate);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const dayStart = date.getTime();
      const dayEnd = dayStart + 24 * 60 * 60 * 1000;
      
      const dayEntries = entries.filter(
        (entry) => entry.timestamp >= dayStart && entry.timestamp < dayEnd
      );
      const totalCups = dayEntries.reduce((sum, entry) => sum + entry.amount, 0);
      const goalMet = totalCups >= dailyGoalCups;
      
      daysData.push({ date: dayStart, goalMet });
    }
    
    // Calculate current streak (starts from today)
    let currentStreak = 0;
    for (let i = 0; i < daysData.length; i++) {
      if (daysData[i].goalMet) {
        currentStreak++;
      } else {
        break;
      }
    }
    
    // Calculate best streak
    let bestStreak = 0;
    let tempStreak = 0;
    for (let i = 0; i < daysData.length; i++) {
      if (daysData[i].goalMet) {
        tempStreak++;
        if (tempStreak > bestStreak) {
          bestStreak = tempStreak;
        }
      } else {
        tempStreak = 0;
      }
    }
    
    return { current: currentStreak, best: bestStreak };
  };

  const streakData = calculateStreak();

  // Get motivational message based on progress
  const getMotivationalMessage = () => {
    const percentage = progressPercentage;
    
    if (percentage === 0) {
      return "🌅 Start your hydration journey! Every drop counts.";
    } else if (percentage < 25) {
      return "💪 Great start! Keep sipping to reach your goal.";
    } else if (percentage < 50) {
      return "🚀 You're making progress! Halfway there, keep it up!";
    } else if (percentage < 75) {
      return "⭐ Excellent work! You're over halfway to your goal!";
    } else if (percentage < 100) {
      return "🎯 Almost there! Just a little more to reach your goal!";
    } else {
      return "🏆 Outstanding! You've achieved your hydration goal today!";
    }
  };

  // Social sharing functions
  const shareToTwitter = () => {
    if (!profile) return;
    const text = [
      "I'm staying hydrated with HydroTracker! 💧",
      "",
      `🔥 Current streak: ${streakData.current} days`,
      `📊 Today's progress: ${Math.round(progressPercentage)}%`,
      `🎯 Goal: ${dailyGoalInUnit.toFixed(1)} ${getUnitLabel(profile.unit)}`,
      "",
      "#HydroTracker #StayHydrated"
    ].join('\n');
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'width=550,height=420');
  };

  const shareToFacebook = () => {
    if (!profile) return;
    const text = `I'm staying hydrated with HydroTracker! My current streak is ${streakData.current} days and I'm ${Math.round(progressPercentage)}% towards today's goal!`;
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}&quote=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'width=550,height=420');
  };

  const copyShareText = async () => {
    if (!profile) return;
    const text = [
      "🌊 HydroTracker Stats 🌊",
      "",
      `💧 Current Streak: ${streakData.current} days`,
      `🏆 Best Streak: ${streakData.best} days`,
      `📊 Today's Progress: ${Math.round(progressPercentage)}%`,
      `✨ Amount: ${totalTodayInUnit.toFixed(1)} / ${dailyGoalInUnit.toFixed(1)} ${getUnitLabel(profile.unit)}`,
      "",
      "Stay hydrated! 💪"
    ].join('\n');
    
    // Try clipboard API, but catch errors and use fallback
    let copied = false;
    
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (err) {
      // Clipboard API blocked - will use fallback (this is expected in some environments)
    }
    
    // Fallback method for browsers that block clipboard API
    if (!copied) {
      try {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        
        if (successful) {
          copied = true;
        }
      } catch (execErr) {
        // Silently handle - will show manual copy prompt below
      }
    }
    
    // Show appropriate message
    if (copied) {
      alert('✅ Copied to clipboard! Share your achievement with friends.');
    } else {
      alert('📋 Please copy manually:\n\n' + text);
    }
  };

  // Check if goal is reached and trigger celebration
  useEffect(() => {
    if (!profile) return;
    
    const goalReached = progressPercentage >= 100;
    
    if (goalReached && !lastGoalReached) {
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 5000); // Hide after 5 seconds
    }
    
    setLastGoalReached(goalReached);
  }, [progressPercentage, profile]);

  const getWeeklyData = () => {
    if (!profile) return [];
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
    if (!profile) return [];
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-slate-950 dark:to-slate-900 p-4 pb-24 transition-colors duration-200">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 pt-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
              <Droplet className="w-6 h-6 text-white" fill="white" />
            </div>
            <h1 className="text-gray-900 dark:text-white">HydroTracker</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              <Settings className="w-6 h-6" />
            </button>
            <button
              onClick={onLogout}
              className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              <LogOut className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6 mb-6 transition-colors duration-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-gray-900 dark:text-white mb-0">Settings</h2>
              <button 
                onClick={() => setNewDarkMode(!newDarkMode)}
                className="p-2 bg-gray-100 dark:bg-slate-800 rounded-full text-gray-600 dark:text-gray-300 transition-colors"
                title={newDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {newDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="unitSetting" className="block text-gray-700 dark:text-gray-300 mb-2 text-sm">
                    Display Unit
                  </label>
                  <select
                    id="unitSetting"
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value as Unit)}
                    className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="oz">Ounces (oz)</option>
                    <option value="cups">Cups</option>
                    <option value="liters">Liters (L)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="customGoalSetting" className="block text-gray-700 dark:text-gray-300 mb-2 text-sm">
                    Daily Goal ({getUnitLabel(newUnit)})
                  </label>
                  <input
                    id="customGoalSetting"
                    type="number"
                    step="0.1"
                    placeholder={`e.g. ${dailyGoalInUnit}`}
                    value={newCustomGoal ? convertFromCups(parseFloat(newCustomGoal), newUnit).toFixed(1) : ''}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!isNaN(val)) {
                        setNewCustomGoal(convertToCups(val, newUnit).toString());
                      } else {
                        setNewCustomGoal('');
                      }
                    }}
                    className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-700 dark:text-gray-300 mb-2 text-sm">
                  Quick Add Presets ({getUnitLabel(newUnit)})
                </label>
                <div className="flex gap-2">
                  {newPresets.map((preset, idx) => (
                    <input
                      key={idx}
                      type="number"
                      step="0.1"
                      value={convertFromCups(preset, newUnit).toFixed(1)}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!isNaN(val)) {
                          const updated = [...newPresets];
                          updated[idx] = convertToCups(val, newUnit);
                          setNewPresets(updated);
                        }
                      }}
                      className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  ))}
                  <button 
                    onClick={() => setNewPresets([...newPresets, convertToCups(1, 'cups')])}
                    className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-slate-800 rounded-lg"
                  >
                    <PlusCircle className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="reminderIntervalSetting" className="block text-gray-700 dark:text-gray-300 mb-2 text-sm">
                  Reminder Interval
                </label>
                <select
                  id="reminderIntervalSetting"
                  value={newReminderInterval}
                  onChange={(e) => setNewReminderInterval(Number(e.target.value))}
                  className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={1}>Every 1 hour</option>
                  <option value={2}>Every 2 hours</option>
                  <option value={3}>Every 3 hours</option>
                  <option value={4}>Every 4 hours</option>
                </select>
              </div>

              <div>
                <label htmlFor="phoneNumberSetting" className="block text-gray-700 dark:text-gray-300 mb-2 text-sm">
                  Phone Number (for SMS)
                </label>
                <input
                  id="phoneNumberSetting"
                  type="text"
                  placeholder="+1234567890"
                  value={newPhoneNumber}
                  onChange={(e) => setNewPhoneNumber(e.target.value)}
                  className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={updateReminderInterval}
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg transition-colors font-medium"
                >
                  Save Changes
                </button>
                <button
                  onClick={exportData}
                  className="px-4 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 py-2 rounded-lg transition-colors flex items-center gap-2 hover:bg-gray-200 dark:hover:bg-slate-700"
                >
                  <Download className="w-4 h-4" />
                  Export
                </button>
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-gray-100 dark:border-slate-800 mt-4">
                <button
                  onClick={() => setShowChangePassword(true)}
                  className="w-full text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/10 py-2 rounded-lg transition-colors text-sm font-medium border border-blue-200 dark:border-blue-800"
                >
                  Change Password
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="w-full text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 py-2 rounded-lg transition-colors text-sm font-medium border border-red-200 dark:border-red-800"
                >
                  Delete Account
                </button>
              </div>

              {profile.phoneNumber && (
                <button
                  onClick={sendTestSMS}
                  className="w-full bg-green-500/10 hover:bg-green-500/20 text-green-600 dark:text-green-400 py-2 rounded-lg transition-colors mt-2 text-sm font-medium border border-green-200 dark:border-green-800"
                >
                  Send Test SMS
                </button>
              )}
            </div>
          </div>
        )}

        {/* Change Password Modal */}
        <AnimatePresence>
          {showChangePassword && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-6 w-full max-w-sm"
              >
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Change Password</h3>
                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div>
                    <label className="block text-gray-700 dark:text-gray-300 mb-1 text-sm">New Password</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg text-gray-900 dark:text-white"
                      required
                      minLength={6}
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 dark:text-gray-300 mb-1 text-sm">Confirm Password</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg text-gray-900 dark:text-white"
                      required
                      minLength={6}
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowChangePassword(false)}
                      className="flex-1 px-4 py-2 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg font-bold"
                    >
                      Update
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Delete Confirmation Modal */}
        <AnimatePresence>
          {showDeleteConfirm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-6 w-full max-w-sm text-center"
              >
                <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trash2 className="w-8 h-8 text-red-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Delete Account?</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6 text-sm">
                  This action is permanent. All your hydration data, streaks, and profile settings will be deleted forever. You can always sign up again later.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 px-4 py-2 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 rounded-lg font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteAccount}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-bold"
                  >
                    Delete Now
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Progress Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6 mb-6 transition-colors duration-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-gray-900 dark:text-white">Today's Progress</h2>
            <div className="flex items-center gap-1 text-blue-500">
              <TrendingUp className="w-5 h-5" />
              <span>{Math.round(progressPercentage)}%</span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center mb-8 relative py-4">
            <svg className="w-64 h-64 transform -rotate-90">
              <circle
                cx="128"
                cy="128"
                r="90"
                stroke="currentColor"
                strokeWidth="16"
                fill="transparent"
                className="text-gray-200 dark:text-slate-800"
              />
              <motion.circle
                cx="128"
                cy="128"
                r="90"
                stroke="url(#blueGradient)"
                strokeWidth="16"
                fill="transparent"
                strokeDasharray={strokeDasharray}
                initial={{ strokeDashoffset: strokeDasharray }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1, ease: "easeOut" }}
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="blueGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#60a5fa" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-gray-900 dark:text-white">
                {totalTodayInUnit.toFixed(1)}
              </span>
              <span className="text-gray-500 dark:text-gray-400 text-sm font-medium">
                {getUnitLabel(profile.unit)}
              </span>
              <div className="mt-2 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 rounded-full text-blue-600 dark:text-blue-400 text-xs font-bold">
                {Math.round(progressPercentage)}%
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <p className="text-gray-600 dark:text-gray-400 mb-1 text-sm">Current</p>
              <p className="text-blue-700 dark:text-blue-400 font-bold">{totalTodayInUnit.toFixed(1)} {getUnitLabel(profile.unit)}</p>
            </div>
            <div className="text-center p-4 bg-cyan-50 dark:bg-cyan-900/20 rounded-xl">
              <p className="text-gray-600 dark:text-gray-400 mb-1 text-sm">Goal</p>
              <p className="text-cyan-700 dark:text-cyan-400 font-bold">{dailyGoalInUnit.toFixed(1)} {getUnitLabel(profile.unit)}</p>
            </div>
          </div>

          {/* Quick Add Buttons */}
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => addWaterEntry(convertToCups(quickAddAmount1, profile.unit))}
              className="py-3 bg-blue-100 dark:bg-blue-900/40 hover:bg-blue-200 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 rounded-lg transition-colors font-medium"
            >
              +{quickAddAmount1.toFixed(profile.unit === 'liters' ? 2 : 0)} {getUnitLabel(profile.unit)}
            </button>
            <button
              onClick={() => addWaterEntry(convertToCups(quickAddAmount2, profile.unit))}
              className="py-3 bg-blue-100 dark:bg-blue-900/40 hover:bg-blue-200 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 rounded-lg transition-colors font-medium"
            >
              +{quickAddAmount2.toFixed(profile.unit === 'liters' ? 2 : 0)} {getUnitLabel(profile.unit)}
            </button>
            <button
              onClick={() => setShowCustomInput(!showCustomInput)}
              className="py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors flex items-center justify-center gap-2 font-medium"
            >
              <Plus className="w-5 h-5" />
              Custom
            </button>
          </div>

          {entries.length > 0 && (
            <div className="mt-3">
              <button
                onClick={undoLastEntry}
                className="w-full py-2 text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 flex items-center justify-center gap-1 transition-colors"
              >
                <Undo2 className="w-3 h-3" />
                Undo Last Drink
              </button>
            </div>
          )}

          {showCustomInput && (
            <div className="mt-4 flex gap-2">
              <input
                type="number"
                step="0.1"
                placeholder={`Enter ${getUnitLabel(profile.unit)}`}
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="flex-1 px-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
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

        {/* Streak & Achievements Card */}
        <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/10 dark:to-amber-900/10 rounded-2xl shadow-lg p-6 mb-6 border-2 border-orange-200 dark:border-orange-900/50 transition-colors duration-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Flame className="w-6 h-6 text-orange-500" />
              <h2 className="text-gray-900 dark:text-white mb-0 text-lg font-bold">Streak</h2>
            </div>
            <div className="text-right">
              <p className="text-orange-600 dark:text-orange-400 font-bold">🔥 {streakData.current} {streakData.current === 1 ? 'day' : 'days'}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-white dark:bg-slate-800 rounded-xl border-2 border-orange-100 dark:border-orange-900/30 transition-colors">
              <p className="text-gray-600 dark:text-gray-400 mb-1 text-xs">Current Streak</p>
              <div className="flex items-center justify-center gap-2">
                <Flame className="w-8 h-8 text-orange-500" />
                <p className="text-orange-700 dark:text-orange-400 text-2xl font-bold">{streakData.current}</p>
              </div>
              <p className="text-gray-500 dark:text-gray-500 text-[10px] mt-1 uppercase tracking-wider">days</p>
            </div>
            <div className="text-center p-4 bg-white dark:bg-slate-800 rounded-xl border-2 border-yellow-100 dark:border-yellow-900/30 transition-colors">
              <p className="text-gray-600 dark:text-gray-400 mb-1 text-xs">Best Streak</p>
              <div className="flex items-center justify-center gap-2">
                <Award className="w-8 h-8 text-yellow-500" />
                <p className="text-yellow-700 dark:text-yellow-400 text-2xl font-bold">{streakData.best}</p>
              </div>
              <p className="text-gray-500 dark:text-gray-500 text-[10px] mt-1 uppercase tracking-wider">personal record</p>
            </div>
          </div>
          {streakData.current >= 3 && (
            <div className="mt-4 p-3 bg-gradient-to-r from-orange-100 to-amber-100 dark:from-orange-900/30 dark:to-amber-900/30 rounded-lg text-center">
              <p className="text-orange-800 dark:text-orange-200 text-sm">🎊 Amazing! You're on fire! Keep the streak alive!</p>
            </div>
          )}
          {streakData.current === 0 && (
            <div className="mt-4 p-3 bg-white dark:bg-slate-800 rounded-lg text-center border border-orange-200 dark:border-orange-900/50">
              <p className="text-gray-700 dark:text-gray-300 text-sm">💪 Start a new streak by reaching your goal today!</p>
            </div>
          )}
        </div>

        {/* Motivational Message Card */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/10 dark:to-pink-900/10 rounded-2xl shadow-lg p-6 mb-6 border-2 border-purple-200 dark:border-purple-900/50 transition-colors duration-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center shrink-0">
              <span className="text-2xl">
                {progressPercentage === 0 ? '🌅' : progressPercentage < 50 ? '💪' : progressPercentage < 75 ? '⭐' : progressPercentage < 100 ? '🎯' : '🏆'}
              </span>
            </div>
            <div className="flex-1">
              <p className="text-purple-900 dark:text-purple-200 font-medium">{getMotivationalMessage()}</p>
            </div>
          </div>
        </div>

        {/* Social Sharing Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6 mb-6 transition-colors duration-200">
          <div className="flex items-center gap-2 mb-4">
            <Share2 className="w-5 h-5 text-blue-500" />
            <h2 className="text-gray-900 dark:text-white mb-0">Share Your Progress</h2>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm">Celebrate your achievements and inspire others!</p>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={shareToTwitter}
              className="flex flex-col items-center gap-2 p-4 bg-sky-50 dark:bg-sky-900/20 hover:bg-sky-100 dark:hover:bg-sky-900/30 rounded-lg transition-colors border border-sky-200 dark:border-sky-900/50"
            >
              <Twitter className="w-6 h-6 text-sky-500" />
              <span className="text-xs text-gray-700 dark:text-gray-300">Twitter</span>
            </button>
            <button
              onClick={shareToFacebook}
              className="flex flex-col items-center gap-2 p-4 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors border border-blue-200 dark:border-blue-900/50"
            >
              <Facebook className="w-6 h-6 text-blue-600" />
              <span className="text-xs text-gray-700 dark:text-gray-300">Facebook</span>
            </button>
            <button
              onClick={copyShareText}
              className="flex flex-col items-center gap-2 p-4 bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors border border-gray-200 dark:border-slate-700"
            >
              <Copy className="w-6 h-6 text-gray-600 dark:text-gray-400" />
              <span className="text-xs text-gray-700 dark:text-gray-300">Copy</span>
            </button>
          </div>
        </div>

        {/* Recent Entries */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6 mb-6 transition-colors duration-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-gray-900 dark:text-white mb-0">Recent Entries</h2>
            <button
              onClick={() => setShowWeeklyView(!showWeeklyView)}
              className="text-blue-500 hover:text-blue-600 dark:hover:text-blue-400 text-sm font-medium"
            >
              {showWeeklyView ? 'Hide' : 'View'} Weekly Stats
            </button>
          </div>
          <div className="space-y-3">
            {todayEntries.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-500 text-center py-8">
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
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-800 rounded-lg border border-transparent dark:border-slate-700 transition-colors"
                    >
                      {isEditing ? (
                        <>
                          <div className="flex items-center gap-3 flex-1">
                            <input
                              type="number"
                              step="0.1"
                              value={editAmount}
                              onChange={(e) => setEditAmount(e.target.value)}
                              className="w-24 px-3 py-1 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <span className="text-gray-600 dark:text-gray-400 text-sm">{getUnitLabel(profile.unit)}</span>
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
                              className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                            >
                              <Check className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingEntryIndex(null);
                                setEditAmount('');
                              }}
                              className="p-2 text-gray-600 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                              <Droplet className="w-5 h-5 text-blue-500" fill="currentColor" />
                            </div>
                            <div>
                              <p className="text-gray-900 dark:text-white font-medium">
                                {convertFromCups(entry.amount, profile.unit).toFixed(1)} {getUnitLabel(profile.unit)}
                              </p>
                              <p className="text-gray-500 dark:text-gray-500 text-xs">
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
                              className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm('Delete this entry?')) {
                                  deleteWaterEntry(entry.timestamp);
                                }
                              }}
                              className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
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
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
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
                className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
                  viewMode === 'today'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Today
              </button>
              <button
                onClick={() => setViewMode('date')}
                className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
                  viewMode === 'date'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Specific Date
              </button>
              <button
                onClick={() => setViewMode('range')}
                className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
                  viewMode === 'range'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Date Range
              </button>
            </div>

            {viewMode === 'date' && (
              <div>
                <label htmlFor="singleDate" className="block text-gray-700 mb-2">
                  Select Date
                </label>
                <DatePicker
                  id="singleDate"
                  selected={selectedDate}
                  onChange={(date: Date | null) => { if (date) setSelectedDate(date); }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {viewMode === 'range' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="startDate" className="block text-gray-700 mb-2">
                    Start Date
                  </label>
                  <DatePicker
                    id="startDate"
                    selected={startDate}
                    onChange={(date: Date | null) => { if (date) setStartDate(date); }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="endDate" className="block text-gray-700 mb-2">
                    End Date
                  </label>
                  <DatePicker
                    id="endDate"
                    selected={endDate}
                    onChange={(date: Date | null) => { if (date) setEndDate(date); }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-gray-200">
              <h3 className="text-gray-700 mb-3">Filtered Results</h3>
              <div className="space-y-2">
                {getFilteredEntries().length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No entries found for selected period</p>
                ) : (
                  <>
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <p className="text-gray-600 mb-1">Total Water</p>
                      <p className="text-blue-700 text-lg">
                        {convertFromCups(
                          getFilteredEntries().reduce((sum, e) => sum + e.amount, 0),
                          profile.unit
                        ).toFixed(1)}{' '}
                        {getUnitLabel(profile.unit)}
                      </p>
                    </div>
                    <div className="max-h-48 overflow-y-auto space-y-2">
                      {getFilteredEntries()
                        .sort((a, b) => b.timestamp - a.timestamp)
                        .map((entry) => (
                          <div
                            key={entry.timestamp}
                            className="flex items-center justify-between p-2 bg-gray-50 rounded-lg text-sm"
                          >
                            <span className="text-gray-900">
                              {convertFromCups(entry.amount, profile.unit).toFixed(1)} {getUnitLabel(profile.unit)}
                            </span>
                            <span className="text-gray-500">
                              {new Date(entry.timestamp).toLocaleDateString()} {new Date(entry.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                        ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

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

        {/* Celebration Animation */}
        <AnimatePresence>
          {showCelebration && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            >
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 180 }}
                transition={{ type: "spring", duration: 0.8 }}
                className="bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 rounded-2xl shadow-2xl p-8 max-w-md text-center"
              >
                <motion.div
                  animate={{ 
                    scale: [1, 1.2, 1],
                    rotate: [0, 360, 0]
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="inline-block mb-6"
                >
                  <Award className="w-24 h-24 text-yellow-300" />
                </motion.div>
                <motion.h2 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-white mb-4 text-3xl"
                >
                  🎉 Goal Achieved! 🎉
                </motion.h2>
                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-white text-lg mb-6"
                >
                  Fantastic job! You've reached your daily hydration goal. Keep up the excellent work!
                </motion.p>
                <motion.button
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  onClick={() => setShowCelebration(false)}
                  className="px-6 py-3 bg-white text-blue-600 rounded-lg hover:bg-gray-100 transition-colors shadow-lg"
                >
                  Amazing!
                </motion.button>
              </motion.div>

              {/* Floating confetti elements */}
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ 
                    y: -100, 
                    x: Math.random() * window.innerWidth,
                    opacity: 1 
                  }}
                  animate={{ 
                    y: window.innerHeight + 100,
                    rotate: Math.random() * 720 - 360,
                  }}
                  transition={{
                    duration: Math.random() * 3 + 2,
                    repeat: Infinity,
                    ease: "linear",
                    delay: Math.random() * 2
                  }}
                  className="fixed w-3 h-3 rounded-full"
                  style={{
                    backgroundColor: ['#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'][Math.floor(Math.random() * 5)]
                  }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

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

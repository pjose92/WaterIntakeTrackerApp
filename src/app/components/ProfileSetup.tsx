import { useState } from 'react';
import { projectId } from '../utils/supabase/info';
import { UserCircle } from 'lucide-react';

interface ProfileSetupProps {
  accessToken: string;
  onComplete: () => void;
}

type Unit = 'oz' | 'cups' | 'liters';

export function ProfileSetup({ accessToken, onComplete }: ProfileSetupProps) {
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [reminderInterval, setReminderInterval] = useState(2);
  const [unit, setUnit] = useState<Unit>('cups');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-9f8cc048/profile`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            gender,
            reminderInterval,
            unit,
            phoneNumber,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to save profile');
      } else {
        onComplete();
      }
    } catch (err: any) {
      console.error('Error saving profile:', err);
      setError(err.message || 'An error occurred while saving profile');
    } finally {
      setLoading(false);
    }
  };

  const getDailyGoal = () => {
    if (gender === 'male') {
      if (unit === 'oz') return '124 oz';
      if (unit === 'liters') return '3.7 liters';
      return '15.5 cups';
    } else {
      if (unit === 'oz') return '92 oz';
      if (unit === 'liters') return '2.7 liters';
      return '11.5 cups';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500 rounded-full mb-4">
            <UserCircle className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-gray-900 mb-2">Set Up Your Profile</h1>
          <p className="text-gray-600">Help us personalize your hydration goals</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-gray-700 mb-3">Gender</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setGender('male')}
                className={`py-4 px-6 rounded-lg border-2 transition-all ${
                  gender === 'male'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                Male
              </button>
              <button
                type="button"
                onClick={() => setGender('female')}
                className={`py-4 px-6 rounded-lg border-2 transition-all ${
                  gender === 'female'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                Female
              </button>
            </div>
          </div>

          <div>
            <label className="block text-gray-700 mb-3">Measurement Unit</label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setUnit('oz')}
                className={`py-3 px-4 rounded-lg border-2 transition-all ${
                  unit === 'oz'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                Oz
              </button>
              <button
                type="button"
                onClick={() => setUnit('cups')}
                className={`py-3 px-4 rounded-lg border-2 transition-all ${
                  unit === 'cups'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                Cups
              </button>
              <button
                type="button"
                onClick={() => setUnit('liters')}
                className={`py-3 px-4 rounded-lg border-2 transition-all ${
                  unit === 'liters'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                Liters
              </button>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-gray-700">
              <span>Daily Goal: </span>
              <span className="text-blue-700">{getDailyGoal()}</span>
            </p>
          </div>

          <div>
            <label htmlFor="reminderInterval" className="block text-gray-700 mb-3">
              Reminder Interval
            </label>
            <select
              id="reminderInterval"
              value={reminderInterval}
              onChange={(e) => setReminderInterval(Number(e.target.value))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={1}>Every 1 hour</option>
              <option value={2}>Every 2 hours</option>
              <option value={3}>Every 3 hours</option>
              <option value={4}>Every 4 hours</option>
            </select>
          </div>

          <div>
            <label htmlFor="phoneNumber" className="block text-gray-700 mb-3">
              Phone Number (for SMS reminders)
            </label>
            <input
              type="tel"
              id="phoneNumber"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+1234567890"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-gray-500 text-sm mt-2">Include country code (e.g., +1 for US)</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Saving...' : 'Complete Setup'}
          </button>
        </form>
      </div>
    </div>
  );
}
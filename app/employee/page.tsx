'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Menu, MealSelection } from '@/lib/types';

export default function EmployeeDashboard() {
  const [menu, setMenu] = useState<Menu | null>(null);
  const [selection, setSelection] = useState({
    breakfast: false,
    lunch: false,
    snacks: false,
    specialRequests: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [userName, setUserName] = useState('');
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('userRole');
    const name = localStorage.getItem('userName');

    if (!token || role !== 'employee') {
      router.push('/');
      return;
    }

    setUserName(name || '');
    fetchMenu(token);
    fetchSelection(token);
  }, [router]);

  const fetchMenu = async (token: string) => {
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const date = tomorrow.toISOString().split('T')[0];

      const response = await fetch(`/api/menus?date=${date}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setMenu(data);
      }
    } catch (error) {
      console.error('Failed to fetch menu:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSelection = async (token: string) => {
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const date = tomorrow.toISOString().split('T')[0];

      const response = await fetch(`/api/selections?date=${date}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.length > 0) {
          const existing = data[0];
          setSelection({
            breakfast: existing.breakfast,
            lunch: existing.lunch,
            snacks: existing.snacks,
            specialRequests: existing.specialRequests || '',
          });
        }
      }
    } catch (error) {
      console.error('Failed to fetch selection:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const date = tomorrow.toISOString().split('T')[0];

      const response = await fetch('/api/selections', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          menuId: menu?.id,
          date,
          ...selection,
        }),
      });

      if (response.ok) {
        setMessage('✅ Your meal preferences have been saved successfully!');
      } else {
        throw new Error('Failed to save preferences');
      }
    } catch (error) {
      setMessage('❌ Failed to save preferences. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-indigo-600">🍽️ Karmic Canteen</h1>
            <p className="text-sm text-gray-600">Welcome, {userName}!</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            Tomorrow's Menu
          </h2>
          <p className="text-gray-600 mb-6">
            {menu ? new Date(menu.date).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            }) : 'No menu available'}
          </p>

          {!menu ? (
            <div className="text-center py-12">
              <p className="text-xl text-gray-500">No menu available for tomorrow yet.</p>
              <p className="text-sm text-gray-400 mt-2">Please check back later.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                <h3 className="font-semibold text-yellow-800 flex items-center gap-2 mb-3">
                  ☀️ Breakfast
                </h3>
                <div className="space-y-2 mb-4">
                  {menu.breakfast.map((item) => (
                    <div key={item.id} className="bg-white p-3 rounded-lg">
                      <p className="font-medium text-gray-800">{item.name}</p>
                      <p className="text-sm text-gray-600">{item.description}</p>
                      <span className={`text-xs px-2 py-1 rounded ${
                        item.category === 'veg' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {item.category === 'veg' ? '🌱 Veg' : '🍗 Non-Veg'}
                      </span>
                    </div>
                  ))}
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selection.breakfast}
                    onChange={(e) => setSelection({ ...selection, breakfast: e.target.checked })}
                    className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="font-medium text-gray-700">I want breakfast</span>
                </label>
              </div>

              <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded">
                <h3 className="font-semibold text-orange-800 flex items-center gap-2 mb-3">
                  🌞 Lunch
                </h3>
                <div className="space-y-2 mb-4">
                  {menu.lunch.map((item) => (
                    <div key={item.id} className="bg-white p-3 rounded-lg">
                      <p className="font-medium text-gray-800">{item.name}</p>
                      <p className="text-sm text-gray-600">{item.description}</p>
                      <span className={`text-xs px-2 py-1 rounded ${
                        item.category === 'veg' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {item.category === 'veg' ? '🌱 Veg' : '🍗 Non-Veg'}
                      </span>
                    </div>
                  ))}
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selection.lunch}
                    onChange={(e) => setSelection({ ...selection, lunch: e.target.checked })}
                    className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="font-medium text-gray-700">I want lunch</span>
                </label>
              </div>

              <div className="bg-purple-50 border-l-4 border-purple-400 p-4 rounded">
                <h3 className="font-semibold text-purple-800 flex items-center gap-2 mb-3">
                  ☕ Evening Snacks
                </h3>
                <div className="space-y-2 mb-4">
                  {menu.snacks.map((item) => (
                    <div key={item.id} className="bg-white p-3 rounded-lg">
                      <p className="font-medium text-gray-800">{item.name}</p>
                      <p className="text-sm text-gray-600">{item.description}</p>
                      <span className={`text-xs px-2 py-1 rounded ${
                        item.category === 'veg' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {item.category === 'veg' ? '🌱 Veg' : '🍗 Non-Veg'}
                      </span>
                    </div>
                  ))}
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selection.snacks}
                    onChange={(e) => setSelection({ ...selection, snacks: e.target.checked })}
                    className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="font-medium text-gray-700">I want snacks</span>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Special Requests (Optional)
                </label>
                <textarea
                  value={selection.specialRequests}
                  onChange={(e) => setSelection({ ...selection, specialRequests: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  rows={3}
                  placeholder="Any dietary restrictions or special requests?"
                />
              </div>

              {message && (
                <div className={`p-4 rounded-lg ${
                  message.includes('✅') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                }`}>
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-indigo-600 text-white py-4 rounded-lg font-semibold text-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? 'Saving...' : 'Save My Preferences'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

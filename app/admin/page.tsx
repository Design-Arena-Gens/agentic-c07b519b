'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Menu, MealItem } from '@/lib/types';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'menu' | 'selections' | 'reports'>('menu');
  const [userName, setUserName] = useState('');
  const [selections, setSelections] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();

  const [menuForm, setMenuForm] = useState({
    date: '',
    breakfast: [] as MealItem[],
    lunch: [] as MealItem[],
    snacks: [] as MealItem[],
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('userRole');
    const name = localStorage.getItem('userName');

    if (!token || role !== 'admin') {
      router.push('/');
      return;
    }

    setUserName(name || '');

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setMenuForm(prev => ({ ...prev, date: tomorrow.toISOString().split('T')[0] }));
  }, [router]);

  const handleLogout = () => {
    localStorage.clear();
    router.push('/');
  };

  const addMealItem = (mealType: 'breakfast' | 'lunch' | 'snacks') => {
    const newItem: MealItem = {
      id: Date.now().toString(),
      name: '',
      description: '',
      category: 'veg',
    };
    setMenuForm(prev => ({
      ...prev,
      [mealType]: [...prev[mealType], newItem],
    }));
  };

  const updateMealItem = (
    mealType: 'breakfast' | 'lunch' | 'snacks',
    index: number,
    field: keyof MealItem,
    value: string
  ) => {
    setMenuForm(prev => ({
      ...prev,
      [mealType]: prev[mealType].map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const removeMealItem = (mealType: 'breakfast' | 'lunch' | 'snacks', index: number) => {
    setMenuForm(prev => ({
      ...prev,
      [mealType]: prev[mealType].filter((_, i) => i !== index),
    }));
  };

  const handleSubmitMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/menus', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(menuForm),
      });

      if (response.ok) {
        setMessage('✅ Menu created successfully!');
      } else {
        throw new Error('Failed to create menu');
      }
    } catch (error) {
      setMessage('❌ Failed to create menu. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchSelections = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const date = tomorrow.toISOString().split('T')[0];

      const response = await fetch(`/api/admin/selections?date=${date}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setSelections(data);
      }
    } catch (error) {
      console.error('Failed to fetch selections:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'selections') {
      fetchSelections();
    }
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-purple-600">🍽️ Karmic Canteen - Admin</h1>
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

      <div className="max-w-7xl mx-auto p-6">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('menu')}
              className={`flex-1 py-4 px-6 font-semibold transition ${
                activeTab === 'menu'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              📋 Create Menu
            </button>
            <button
              onClick={() => setActiveTab('selections')}
              className={`flex-1 py-4 px-6 font-semibold transition ${
                activeTab === 'selections'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              📊 View Selections
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`flex-1 py-4 px-6 font-semibold transition ${
                activeTab === 'reports'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              📈 Reports
            </button>
          </div>

          <div className="p-8">
            {activeTab === 'menu' && (
              <form onSubmit={handleSubmitMenu} className="space-y-8">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Menu Date
                  </label>
                  <input
                    type="date"
                    value={menuForm.date}
                    onChange={(e) => setMenuForm({ ...menuForm, date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>

                {(['breakfast', 'lunch', 'snacks'] as const).map((mealType) => (
                  <div key={mealType} className="border-t pt-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-xl font-bold text-gray-800 capitalize">
                        {mealType === 'snacks' ? 'Evening Snacks' : mealType}
                      </h3>
                      <button
                        type="button"
                        onClick={() => addMealItem(mealType)}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                      >
                        + Add Item
                      </button>
                    </div>

                    <div className="space-y-4">
                      {menuForm[mealType].map((item, index) => (
                        <div key={item.id} className="bg-gray-50 p-4 rounded-lg space-y-3">
                          <div className="grid grid-cols-2 gap-4">
                            <input
                              type="text"
                              placeholder="Item Name"
                              value={item.name}
                              onChange={(e) =>
                                updateMealItem(mealType, index, 'name', e.target.value)
                              }
                              className="px-3 py-2 border border-gray-300 rounded-lg"
                              required
                            />
                            <select
                              value={item.category}
                              onChange={(e) =>
                                updateMealItem(mealType, index, 'category', e.target.value)
                              }
                              className="px-3 py-2 border border-gray-300 rounded-lg"
                            >
                              <option value="veg">Vegetarian</option>
                              <option value="non-veg">Non-Vegetarian</option>
                            </select>
                          </div>
                          <textarea
                            placeholder="Description"
                            value={item.description}
                            onChange={(e) =>
                              updateMealItem(mealType, index, 'description', e.target.value)
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                            rows={2}
                            required
                          />
                          <button
                            type="button"
                            onClick={() => removeMealItem(mealType, index)}
                            className="text-red-600 hover:text-red-800 font-medium"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {message && (
                  <div
                    className={`p-4 rounded-lg ${
                      message.includes('✅')
                        ? 'bg-green-50 text-green-800'
                        : 'bg-red-50 text-red-800'
                    }`}
                  >
                    {message}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-purple-600 text-white py-4 rounded-lg font-semibold text-lg hover:bg-purple-700 transition disabled:opacity-50"
                >
                  {loading ? 'Creating Menu...' : 'Create Menu'}
                </button>
              </form>
            )}

            {activeTab === 'selections' && (
              <div>
                {loading ? (
                  <div className="text-center py-12">
                    <p className="text-xl text-gray-500">Loading selections...</p>
                  </div>
                ) : selections ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-yellow-50 p-6 rounded-lg border-l-4 border-yellow-400">
                        <p className="text-sm text-gray-600 mb-1">Breakfast</p>
                        <p className="text-3xl font-bold text-yellow-800">{selections.breakfast}</p>
                      </div>
                      <div className="bg-orange-50 p-6 rounded-lg border-l-4 border-orange-400">
                        <p className="text-sm text-gray-600 mb-1">Lunch</p>
                        <p className="text-3xl font-bold text-orange-800">{selections.lunch}</p>
                      </div>
                      <div className="bg-purple-50 p-6 rounded-lg border-l-4 border-purple-400">
                        <p className="text-sm text-gray-600 mb-1">Snacks</p>
                        <p className="text-3xl font-bold text-purple-800">{selections.snacks}</p>
                      </div>
                    </div>

                    <div className="bg-blue-50 p-6 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Total Employees Opted In</p>
                      <p className="text-3xl font-bold text-blue-800">{selections.totalSelections}</p>
                    </div>

                    <div className="mt-6">
                      <h3 className="text-lg font-bold text-gray-800 mb-4">Detailed Selections</h3>
                      <div className="overflow-x-auto">
                        <table className="min-w-full bg-white border rounded-lg">
                          <thead className="bg-gray-100">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                                Employee ID
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                                Breakfast
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                                Lunch
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                                Snacks
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                                Special Requests
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y">
                            {selections.selections.map((sel: any) => (
                              <tr key={sel.id}>
                                <td className="px-6 py-4 text-sm text-gray-900">{sel.userId}</td>
                                <td className="px-6 py-4 text-sm">
                                  {sel.breakfast ? '✅' : '❌'}
                                </td>
                                <td className="px-6 py-4 text-sm">
                                  {sel.lunch ? '✅' : '❌'}
                                </td>
                                <td className="px-6 py-4 text-sm">
                                  {sel.snacks ? '✅' : '❌'}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-600">
                                  {sel.specialRequests || '-'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-xl text-gray-500">No selections found.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'reports' && (
              <div className="text-center py-12">
                <p className="text-xl text-gray-600 mb-4">📊 Waste Reports</p>
                <p className="text-gray-500">
                  Analytics and waste reduction reports will be displayed here.
                </p>
                <div className="mt-8 grid grid-cols-2 gap-6 max-w-2xl mx-auto">
                  <div className="bg-green-50 p-6 rounded-lg">
                    <p className="text-sm text-gray-600 mb-2">Food Saved This Week</p>
                    <p className="text-4xl font-bold text-green-600">85%</p>
                  </div>
                  <div className="bg-blue-50 p-6 rounded-lg">
                    <p className="text-sm text-gray-600 mb-2">Active Users</p>
                    <p className="text-4xl font-bold text-blue-600">142</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

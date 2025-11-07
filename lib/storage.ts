import { User, Menu, MealSelection, WasteReport } from './types';

// In-memory storage (replace with database in production)
export const storage = {
  users: new Map<string, User & { password: string }>(),
  menus: new Map<string, Menu>(),
  selections: new Map<string, MealSelection>(),
  wasteReports: new Map<string, WasteReport>(),
};

// Initialize with demo data
export function initializeStorage() {
  // Demo users
  const demoUsers = [
    {
      id: '1',
      email: 'employee@karmic.com',
      name: 'John Doe',
      role: 'employee' as const,
      department: 'Engineering',
      password: '$2a$10$8K1p/a0dL3.dS9Y5YQZ9c.Y5dVYW3Q5Q8Z5Q8Z5Q8Z5Q8Z5Q8Z5Qe', // 'password123'
    },
    {
      id: '2',
      email: 'admin@karmic.com',
      name: 'Admin User',
      role: 'admin' as const,
      password: '$2a$10$8K1p/a0dL3.dS9Y5YQZ9c.Y5dVYW3Q5Q8Z5Q8Z5Q8Z5Q8Z5Q8Z5Qe', // 'password123'
    },
  ];

  demoUsers.forEach(user => {
    storage.users.set(user.email, user);
  });

  // Demo menu
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const demoMenu: Menu = {
    id: '1',
    date: tomorrowStr,
    breakfast: [
      {
        id: 'b1',
        name: 'Idli Sambar',
        description: 'Steamed rice cakes with lentil soup',
        category: 'veg',
      },
      {
        id: 'b2',
        name: 'Masala Dosa',
        description: 'Crispy crepe with potato filling',
        category: 'veg',
      },
    ],
    lunch: [
      {
        id: 'l1',
        name: 'Paneer Butter Masala',
        description: 'Cottage cheese in creamy tomato gravy',
        category: 'veg',
      },
      {
        id: 'l2',
        name: 'Chicken Biryani',
        description: 'Aromatic rice with chicken',
        category: 'non-veg',
      },
      {
        id: 'l3',
        name: 'Dal Tadka',
        description: 'Lentils with tempering',
        category: 'veg',
      },
    ],
    snacks: [
      {
        id: 's1',
        name: 'Samosa',
        description: 'Crispy pastry with potato filling',
        category: 'veg',
      },
      {
        id: 's2',
        name: 'Tea/Coffee',
        description: 'Hot beverages',
        category: 'veg',
      },
    ],
    createdAt: new Date().toISOString(),
  };

  storage.menus.set(demoMenu.date, demoMenu);
}

// Initialize on module load
initializeStorage();

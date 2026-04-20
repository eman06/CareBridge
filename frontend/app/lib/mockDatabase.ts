/**
 * Mock Database using localStorage
 * 
 * Provides a compatibility layer when Firebase is not configured
 * Data is stored in browser localStorage (lost on browser clear)
 * Intended for development/demo purposes only
 */

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  role: 'admin' | 'volunteer' | 'donor';
  active: boolean;
  createdAt: number;
  updatedAt: number;
}

interface AllData {
  users: Record<string, User>;
  volunteers: Record<string, any>;
  tasks: Record<string, any>;
  hourLogs: Record<string, any>;
}

const STORAGE_KEY = '__carebridge_mock_db';

// Initialize with default admin for testing
const defaultData: AllData = {
  users: {
    'admin@carebridge.org': {
      id: 'user-admin-001',
      email: 'admin@carebridge.org',
      firstName: 'Admin',
      lastName: 'User',
      password: '$2a$10$admin_hash_placeholder', // Hash of: Admin@123
      role: 'admin',
      active: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
  },
  volunteers: {},
  tasks: {},
  hourLogs: {},
};

function getDatabase(): AllData {
  if (typeof window === 'undefined') {
    return defaultData;
  }
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : JSON.parse(JSON.stringify(defaultData));
}

function saveDatabase(data: AllData): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export const mockDatabase = {
  // User operations
  async getUserByEmail(email: string): Promise<User | null> {
    const db = getDatabase();
    return db.users[email.toLowerCase()] || null;
  },

  async createUser(user: Omit<User, 'createdAt' | 'updatedAt'>): Promise<User> {
    const db = getDatabase();
    const emailLower = user.email.toLowerCase();

    if (db.users[emailLower]) {
      throw new Error('User already exists');
    }

    const newUser: User = {
      ...user,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    db.users[emailLower] = newUser;
    saveDatabase(db);
    return newUser;
  },

  async updateUser(email: string, updates: Partial<User>): Promise<User> {
    const db = getDatabase();
    const emailLower = email.toLowerCase();
    const user = db.users[emailLower];

    if (!user) {
      throw new Error('User not found');
    }

    const updated: User = {
      ...user,
      ...updates,
      email: user.email,
      updatedAt: Date.now(),
    };

    db.users[emailLower] = updated;
    saveDatabase(db);
    return updated;
  },

  async deleteUser(email: string): Promise<void> {
    const db = getDatabase();
    delete db.users[email.toLowerCase()];
    saveDatabase(db);
  },

  // Volunteer profile operations
  async getVolunteerByUserId(userId: string): Promise<any | null> {
    const db = getDatabase();
    return db.volunteers[userId] || null;
  },

  async createVolunteer(volunteerId: string, data: any): Promise<any> {
    const db = getDatabase();
    const volunteer = {
      id: volunteerId,
      ...data,
      appliedTasks: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    db.volunteers[volunteerId] = volunteer;
    saveDatabase(db);
    return volunteer;
  },

  // Task operations
  async getAllTasks(): Promise<any[]> {
    const db = getDatabase();
    return Object.values(db.tasks);
  },

  async getTaskById(taskId: string): Promise<any | null> {
    const db = getDatabase();
    return db.tasks[taskId] || null;
  },

  // Hour log operations
  async createHourLog(log: any): Promise<any> {
    const db = getDatabase();
    const id = `log-${Date.now()}`;
    db.hourLogs[id] = { id, ...log, createdAt: Date.now() };
    saveDatabase(db);
    return db.hourLogs[id];
  },

  async getHourLogs(volunteerId?: string): Promise<any[]> {
    const db = getDatabase();
    const logs = Object.values(db.hourLogs);
    if (volunteerId) {
      return logs.filter((log) => log.volunteerId === volunteerId);
    }
    return logs;
  },

  // Reset for testing
  resetDatabase(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEY);
  },

  // Get all data (for debugging)
  getAllData(): AllData {
    return getDatabase();
  },
};

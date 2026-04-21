/**
 * Mock Infrastructure for Supabase Database
 * Provides dummy data to emulate actual DB interactions, now isolated per user.
 */
import { getCurrentDate } from './dateUtils';
import dayjs from 'dayjs';

const mockSettings = {
  id: '1',
  auto_rest_threshold: 360, // 6 hours in minutes
  standard_shift_length: 480, // 8 hours in minutes
  auto_rest_deduction: 60, // 1 hour in minutes
};

// Start today at 8:00 AM
const today8AM = dayjs().hour(8).minute(0).second(0);
const today10AM = dayjs().hour(10).minute(0).second(0);
const today1015AM = dayjs().hour(10).minute(15).second(0);

// Default seed user ID
const seedUserId = 'usr-123';

let mockDB = {
  session: null, // Holds the authenticated user session
  users: {
    [seedUserId]: {
      id: seedUserId,
      full_name: 'Lucas Bennett',
      email: 'lucas@company.com',
      role: 'Employee',
      dept_id: 'Engineering',
      avatar: 'https://i.pravatar.cc/150?img=11',
      group_ids: ['g-1', 'g-2']
    },
    'admin-123': {
      id: 'admin-123',
      full_name: 'Admin User',
      email: 'admin@company.com',
      role: 'Admin',
      dept_id: 'Operations',
      avatar: 'https://i.pravatar.cc/150?img=50',
      group_ids: ['g-1']
    }
  },
  groups: [
    { id: 'g-1', name: 'General HQ' },
    { id: 'g-2', name: 'Project Alpha' }
  ],
  sessions: [
    {
      id: 'session-1',
      user_id: seedUserId,
      group_id: 'g-1',
      start_time: today8AM.toISOString(),
      end_time: null,
      status: 'working',
      pauses: [
        { id: 'p-1', start: today10AM.toISOString(), end: today1015AM.toISOString() }
      ]
    },
    ...Array.from({ length: 30 }).map((_, i) => {
       const day = dayjs().subtract(i + 1, 'day');
       if (day.day() === 0 || day.day() === 6) return null;

       return {
         id: `session-prev-${i+1}`,
         user_id: seedUserId,
         group_id: i % 2 === 0 ? 'g-1' : 'g-2',
         date: day.format('YYYY-MM-DD'),
         start_time: day.hour(8).minute(Math.floor(Math.random() * 30)).second(0).toISOString(),
         end_time: day.hour(17).minute(Math.floor(Math.random() * 30)).second(0).toISOString(),
         status: 'ended',
         pauses: [
           { 
             id: `p-prev-${i+1}`, 
             start: day.hour(12).minute(0).second(0).toISOString(), 
             end: day.hour(13).minute(0).second(0).toISOString() 
           }
         ]
       };
    }).filter(Boolean)
  ],
  summaries: [
    { id: 'sum-1', user_id: seedUserId, date: dayjs().subtract(1, 'day').format('YYYY-MM-DD'), total_work_minutes: 450, total_rest_minutes: 60 },
    { id: 'sum-2', user_id: seedUserId, date: dayjs().subtract(2, 'day').format('YYYY-MM-DD'), total_work_minutes: 480, total_rest_minutes: 60 },
    { id: 'sum-3', user_id: seedUserId, date: dayjs().subtract(3, 'day').format('YYYY-MM-DD'), total_work_minutes: 400, total_rest_minutes: 60 },
  ]
};

// Simulate network delay
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

export const supabaseMock = {
  // Auth Mocks
  getSession: async () => {
    await delay(300);
    return mockDB.session;
  },
  signIn: async (email, password) => {
    await delay(800);
    if (!email || !password) throw new Error("Email and password are required");
    
    const allUsers = Object.values(mockDB.users);
    const foundUser = allUsers.find(u => u.email === email);
    
    if (!foundUser) {
      throw new Error("Invalid credentials. Please make sure you have created an account.");
    }

    // Step 1 of Auth: Return the user and their assigned groups, but DO NOT set mockDB.session yet.
    const userGroups = mockDB.groups.filter(g => foundUser.group_ids?.includes(g.id));
    
    // If Admin, give access to all groups
    const availableGroups = foundUser.role === 'Admin' ? mockDB.groups : userGroups;

    return { 
      requiresGroupSelection: true, 
      user: { id: foundUser.id, email, role: foundUser.role },
      availableGroups: availableGroups.length > 0 ? availableGroups : [{ id: 'g-0', name: 'Personal Workspace' }]
    };
  },
  finalizeLogin: async (user, groupId) => {
    await delay(300);
    const sessionToken = `mock-token-${Date.now()}`;
    mockDB.session = {
      access_token: sessionToken,
      user: { ...user, group_id: groupId }
    };
    return mockDB.session;
  },
  signUp: async (email, password, metadata) => {
    await delay(800);
    if (!email || !password) throw new Error("Email and password are required");
    
    const newUserId = `usr-${Date.now()}`;
    const fullName = `${metadata.first_name} ${metadata.last_name}`;
    
    // Create UI Avatar using DiceBear
    const avatarUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(fullName)}&backgroundColor=8b5cf6`;

    mockDB.users[newUserId] = {
      id: newUserId,
      email: email,
      full_name: fullName,
      role: 'Employee',
      dept_id: metadata.department,
      employee_id: metadata.employee_id,
      avatar: avatarUrl,
      group_ids: ['g-1'] // Default assign to General HQ
    };

    return { success: true };
  },
  signOut: async () => {
    await delay(400);
    mockDB.session = null;
    return true;
  },

  // DB Mocks (Isolated by User)
  getProfile: async () => {
    await delay();
    if (!mockDB.session) return null;
    return mockDB.users[mockDB.session.user.id];
  },
  getSettings: async () => {
    await delay();
    return mockSettings;
  },
  getCurrentSession: async () => {
    await delay();
    if (!mockDB.session) return null;
    return mockDB.sessions.find(s => s.user_id === mockDB.session.user.id && s.status !== 'ended') || null;
  },
  clockIn: async () => {
    await delay();
    if (!mockDB.session) return null;
    const userId = mockDB.session.user.id;
    const groupId = mockDB.session.user.group_id;

    const newSession = {
      id: `session-${Date.now()}`,
      user_id: userId,
      group_id: groupId,
      start_time: getCurrentDate().toISOString(),
      end_time: null,
      status: 'working',
      pauses: []
    };
    mockDB.sessions.push(newSession);
    return newSession;
  },
  startPause: async () => {
    await delay();
    if (!mockDB.session) return null;
    const session = mockDB.sessions.find(s => s.user_id === mockDB.session.user.id && s.status === 'working');
    if (!session) return null;
    
    session.status = 'paused';
    session.pauses.push({
      id: `p-${Date.now()}`,
      start: getCurrentDate().toISOString(),
      end: null
    });
    return session;
  },
  endPause: async () => {
    await delay();
    if (!mockDB.session) return null;
    const session = mockDB.sessions.find(s => s.user_id === mockDB.session.user.id && s.status === 'paused');
    if (!session) return null;
    
    session.status = 'working';
    const activePause = session.pauses[session.pauses.length - 1];
    activePause.end = getCurrentDate().toISOString();
    return session;
  },
  clockOut: async () => {
    await delay();
    if (!mockDB.session) return null;
    const session = mockDB.sessions.find(s => s.user_id === mockDB.session.user.id && s.status !== 'ended');
    if (!session) return null;

    session.status = 'ended';
    session.end_time = getCurrentDate().toISOString();
    return session;
  },
  getTimeEntries: async () => {
    await delay(600);
    if (!mockDB.session) return [];
    const entries = mockDB.sessions.filter(s => 
      s.user_id === mockDB.session.user.id && 
      (!mockDB.session.user.group_id || s.group_id === mockDB.session.user.group_id)
    );
    return entries.map(s => {
      const g = mockDB.groups.find(group => group.id === s.group_id);
      return { ...s, group_name: g ? g.name : 'Unknown Workspace' };
    });
  },
  getWeeklySummaries: async () => {
    await delay();
    if (!mockDB.session) return [];
    return mockDB.summaries.filter(s => s.user_id === mockDB.session.user.id);
  },
  
  // ADMIN METHODS
  getAllUsers: async () => {
    await delay(400);
    if (!mockDB.session || mockDB.session.user.role !== 'Admin') return [];
    return Object.values(mockDB.users);
  },
  deleteUser: async (userId) => {
    await delay(600);
    if (!mockDB.session || mockDB.session.user.role !== 'Admin') return false;
    delete mockDB.users[userId];
    // Also cleanup their sessions
    mockDB.sessions = mockDB.sessions.filter(s => s.user_id !== userId);
    return true;
  },
  getAllSessions: async () => {
    await delay(500);
    if (!mockDB.session || mockDB.session.user.role !== 'Admin') return [];
    return mockDB.sessions;
  },
  getAllGroups: async () => {
    await delay(300);
    if (!mockDB.session || mockDB.session.user.role !== 'Admin') return [];
    return mockDB.groups;
  },
  createGroup: async (name) => {
    await delay(400);
    if (!mockDB.session || mockDB.session.user.role !== 'Admin') return false;
    const newGroup = { id: `g-${Date.now()}`, name };
    mockDB.groups.push(newGroup);
    return newGroup;
  },
  deleteGroup: async (groupId) => {
    await delay(400);
    if (!mockDB.session || mockDB.session.user.role !== 'Admin') return false;
    mockDB.groups = mockDB.groups.filter(g => g.id !== groupId);
    // Remove group from all users
    Object.values(mockDB.users).forEach(u => {
      if (u.group_ids) {
        u.group_ids = u.group_ids.filter(id => id !== groupId);
      }
    });
    return true;
  },
  assignUserToGroup: async (userId, groupId) => {
    await delay(300);
    if (!mockDB.session || mockDB.session.user.role !== 'Admin') return false;
    const user = mockDB.users[userId];
    if (user && !user.group_ids) user.group_ids = [];
    if (user && !user.group_ids.includes(groupId)) {
      user.group_ids.push(groupId);
    }
    return true;
  },
  removeUserFromGroup: async (userId, groupId) => {
    await delay(300);
    if (!mockDB.session || mockDB.session.user.role !== 'Admin') return false;
    const user = mockDB.users[userId];
    if (user && user.group_ids) {
      user.group_ids = user.group_ids.filter(id => id !== groupId);
    }
    return true;
  },
  getAllSummaries: async () => {
    await delay(300);
    if (!mockDB.session || mockDB.session.user.role !== 'Admin') return [];
    return mockDB.summaries;
  },
  getUserById: async (userId) => {
    await delay(400);
    if (!mockDB.session || mockDB.session.user.role !== 'Admin') return null;
    return mockDB.users[userId] || null;
  },
  getSessionsByUserId: async (userId) => {
    await delay(400);
    if (!mockDB.session || mockDB.session.user.role !== 'Admin') return [];
    const entries = mockDB.sessions.filter(s => s.user_id === userId);
    return entries.map(s => {
      const g = mockDB.groups.find(group => group.id === s.group_id);
      return { ...s, group_name: g ? g.name : 'Unknown Workspace' };
    });
  }
};

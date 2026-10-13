import { User, AnalysisResult } from '../types';

export const ADMIN_EMAIL = 'deepakthakur.123123@gmail.com';
export const ADMIN_PASS = '6006484371';

const STORAGE_USERS_KEY = 'resumex_users_list_v1';
const STORAGE_SESSION_KEY = 'resumex_current_session_v1';
const STORAGE_SCANS_KEY = 'resumex_scans_history_v1';

// Initial seed users so admin dashboard has real visual data on day 1
const DEFAULT_USERS: User[] = [
  {
    id: 'user_admin_01',
    email: ADMIN_EMAIL,
    password: ADMIN_PASS,
    name: 'Deepak Thakur (Super Admin)',
    role: 'admin',
    createdAt: '2026-03-15T10:00:00Z',
    scansCount: 14,
    isEmailVerified: true
  },
  {
    id: 'user_demo_02',
    email: 'rahul.developer@gmail.com',
    password: 'password123',
    name: 'Rahul Sharma',
    role: 'user',
    createdAt: '2026-03-24T14:30:00Z',
    scansCount: 4,
    isEmailVerified: true
  },
  {
    id: 'user_demo_03',
    email: 'priya.singh.tech@gmail.com',
    password: 'password123',
    name: 'Priya Singh',
    role: 'user',
    createdAt: '2026-03-27T09:15:00Z',
    scansCount: 6,
    isEmailVerified: true
  },
  {
    id: 'user_demo_04',
    email: 'aman.verma.cloud@gmail.com',
    password: 'password123',
    name: 'Aman Verma',
    role: 'user',
    createdAt: '2026-03-29T16:45:00Z',
    scansCount: 3,
    isEmailVerified: true
  }
];

export function getUsers(): User[] {
  try {
    const raw = localStorage.getItem(STORAGE_USERS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_USERS;
  }
}

export function saveUsers(users: User[]) {
  try {
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
  } catch (e) {
    console.error('Failed to save users', e);
  }
}

export function updateUserPassword(email: string, newPassword: string): boolean {
  try {
    const cleanEmail = email.trim().toLowerCase();
    const users = getUsers();
    const idx = users.findIndex((u) => u.email.toLowerCase() === cleanEmail);

    if (idx >= 0) {
      users[idx] = {
        ...users[idx],
        password: newPassword,
        isEmailVerified: true
      };
      saveUsers(users);
      return true;
    }

    // If account is ADMIN_EMAIL, ensure admin user record exists with the updated password
    if (cleanEmail === ADMIN_EMAIL.toLowerCase()) {
      const adminUser: User = {
        id: 'user_admin_01',
        email: ADMIN_EMAIL,
        password: newPassword,
        name: 'Deepak Thakur (Super Admin)',
        role: 'admin',
        createdAt: new Date().toISOString(),
        scansCount: 14,
        isEmailVerified: true
      };
      saveUsers([adminUser, ...users]);
      return true;
    }

    return false;
  } catch (e) {
    console.error('Failed to update user password', e);
    return false;
  }
}

export function getCurrentUser(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setCurrentUser(user: User | null) {
  try {
    if (!user) {
      localStorage.removeItem(STORAGE_SESSION_KEY);
    } else {
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(user));
    }
  } catch (e) {
    console.error('Failed to set current user', e);
  }
}

export function getScanHistory(): AnalysisResult[] {
  try {
    const raw = localStorage.getItem(STORAGE_SCANS_KEY);
    if (!raw) {
      const initialSeed: AnalysisResult[] = [
        {
          id: 'scan-seed-1',
          jobTitle: 'Full Stack Developer',
          score: 74,
          ratingLabel: 'Strong Candidate · 3 Gaps Identified',
          matchedSkills: [
            { name: 'JavaScript', category: 'Frontend' },
            { name: 'React', category: 'Frontend' },
            { name: 'Node.js', category: 'Backend' },
            { name: 'HTML5', category: 'Frontend' },
            { name: 'CSS3', category: 'Frontend' },
            { name: 'Git', category: 'Tools' }
          ],
          skillGaps: [
            { name: 'TypeScript', category: 'Language', priority: 'high', gapPercentage: 90, readinessPercentage: 10, description: 'Essential for large enterprise codebases and type safety.' },
            { name: 'Docker', category: 'DevOps', priority: 'high', gapPercentage: 85, readinessPercentage: 15, description: 'Containerization required for scalable deployments.' },
            { name: 'CI/CD Pipelines', category: 'DevOps', priority: 'medium', gapPercentage: 70, readinessPercentage: 30, description: 'Automated testing and deployment workflows.' }
          ],
          freeGoogleCourses: [],
          linkedInJobs: [],
          timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
          userEmail: 'rahul.developer@gmail.com'
        },
        {
          id: 'scan-seed-2',
          jobTitle: 'Data Analyst',
          score: 82,
          ratingLabel: 'High Compatibility · 2 Gaps',
          matchedSkills: [
            { name: 'SQL', category: 'Data' },
            { name: 'Python', category: 'Language' },
            { name: 'Excel', category: 'Analysis' },
            { name: 'Pandas', category: 'Data' }
          ],
          skillGaps: [
            { name: 'Tableau / Looker', category: 'Visualization', priority: 'high', gapPercentage: 88, readinessPercentage: 12, description: 'Interactive dashboard creation for business stakeholders.' },
            { name: 'Statistics & Hypothesis Testing', category: 'Analytics', priority: 'medium', gapPercentage: 65, readinessPercentage: 35, description: 'Core grounding for A/B testing and experimentation.' }
          ],
          freeGoogleCourses: [],
          linkedInJobs: [],
          timestamp: new Date(Date.now() - 3600000 * 18).toISOString(),
          userEmail: 'priya.singh.tech@gmail.com'
        }
      ];
      localStorage.setItem(STORAGE_SCANS_KEY, JSON.stringify(initialSeed));
      return initialSeed;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveScanResult(result: AnalysisResult) {
  try {
    const list = getScanHistory();
    const updated = [result, ...list];
    localStorage.setItem(STORAGE_SCANS_KEY, JSON.stringify(updated.slice(0, 50)));

    // Also update scans count for user
    const users = getUsers();
    const userIdx = users.findIndex(u => u.email.toLowerCase() === result.userEmail.toLowerCase());
    if (userIdx !== -1) {
      users[userIdx].scansCount = (users[userIdx].scansCount || 0) + 1;
      saveUsers(users);
    }
  } catch (e) {
    console.error('Failed to save scan history', e);
  }
}

const STORAGE_FAV_JOBS_KEY = 'resumex_favorite_jobs_v1';

export function getFavoriteJobs(userEmail?: string): any[] {
  try {
    const raw = localStorage.getItem(STORAGE_FAV_JOBS_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    if (!userEmail) return list;
    return list.filter((j: any) => !j.userEmail || j.userEmail === userEmail);
  } catch {
    return [];
  }
}

export function saveFavoriteJobs(jobs: any[]) {
  try {
    localStorage.setItem(STORAGE_FAV_JOBS_KEY, JSON.stringify(jobs));
  } catch (e) {
    console.error('Failed to save favorite jobs', e);
  }
}

export function toggleFavoriteJob(job: any, userEmail: string): boolean {
  try {
    const current = getFavoriteJobs();
    const existingIdx = current.findIndex(
      (j: any) => j.id === job.id && (!j.userEmail || j.userEmail === userEmail)
    );
    if (existingIdx >= 0) {
      current.splice(existingIdx, 1);
      saveFavoriteJobs(current);
      return false; // removed
    } else {
      current.unshift({ ...job, userEmail, savedAt: new Date().toISOString() });
      saveFavoriteJobs(current);
      return true; // added
    }
  } catch (e) {
    console.error('Failed toggle favorite job', e);
    return false;
  }
}

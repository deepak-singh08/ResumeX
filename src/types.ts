export interface User {
  id: string;
  email: string;
  password?: string;
  name?: string;
  role: 'admin' | 'user';
  createdAt: string;
  scansCount: number;
  isEmailVerified?: boolean;
}

export interface MatchedSkill {
  name: string;
  category: string;
  strengthPercentage?: number;
}

export interface SkillGap {
  name: string;
  category: string;
  priority: 'high' | 'medium';
  description: string;
  gapPercentage: number;
  readinessPercentage?: number;
}

export interface GoogleCourse {
  id: string;
  title: string;
  provider: 'Grow with Google' | 'Google Cloud Skills' | 'Google Developers' | 'Google Digital Garage' | 'Coursera - Google';
  url: string;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  tags: string[];
  description: string;
  freeType: '100% Free' | 'Free Audit' | 'Free with Badge';
}

export interface LinkedInJob {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  experience: string;
  salary: string;
  keySkills: string[];
  postedTime: string;
  applyUrl: string;
}

export interface AnalysisResult {
  id: string;
  jobTitle: string;
  jobDescription?: string;
  score: number;
  ratingLabel: string;
  matchedSkills: MatchedSkill[];
  skillGaps: SkillGap[];
  freeGoogleCourses: GoogleCourse[];
  linkedInJobs: LinkedInJob[];
  timestamp: string;
  userEmail: string;
}

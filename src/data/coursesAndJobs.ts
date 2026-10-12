import { GoogleCourse, LinkedInJob } from '../types';

export const GOOGLE_COURSES: GoogleCourse[] = [
  {
    id: 'g-cloud-fundamentals',
    title: 'Google Cloud Fundamentals: Core Infrastructure',
    provider: 'Google Cloud Skills',
    url: 'https://www.cloudskillsboost.google/course_templates/60',
    duration: '12 Hours (Self-paced)',
    level: 'Beginner',
    tags: ['Cloud', 'GCP', 'DevOps', 'Docker', 'Kubernetes', 'Infrastructure', 'Linux'],
    description: 'Learn foundational computing and storage services available in Google Cloud Platform, including Compute Engine and GKE.',
    freeType: '100% Free'
  },
  {
    id: 'g-it-automation-python',
    title: 'Google IT Automation with Python Professional Certificate',
    provider: 'Grow with Google',
    url: 'https://grow.google/certificates/it-automation/',
    duration: '6 Months (10 hrs/week) or Free Audit',
    level: 'Beginner',
    tags: ['Python', 'Automation', 'Git', 'GitHub', 'Bash', 'Linux', 'Troubleshooting'],
    description: 'Master Python programming, automate systems administration tasks, manage versions with Git and GitHub at scale.',
    freeType: 'Free Audit'
  },
  {
    id: 'g-data-analytics',
    title: 'Google Data Analytics Professional Certificate',
    provider: 'Grow with Google',
    url: 'https://grow.google/certificates/data-analytics/',
    duration: '6 Months or Free Audit',
    level: 'Beginner',
    tags: ['Data Analysis', 'SQL', 'Tableau', 'R', 'Spreadsheets', 'Data Visualization', 'Pandas'],
    description: 'Learn in-demand skills like data cleaning, analysis, SQL queries, visualizations, and data storytelling.',
    freeType: 'Free Audit'
  },
  {
    id: 'g-machine-learning-crash-course',
    title: 'Google Machine Learning Crash Course (with TensorFlow APIs)',
    provider: 'Google Developers',
    url: 'https://developers.google.com/machine-learning/crash-course',
    duration: '15 Hours',
    level: 'Intermediate',
    tags: ['Machine Learning', 'TensorFlow', 'Python', 'AI', 'Deep Learning', 'Neural Networks'],
    description: 'A fast-paced, practical introduction to machine learning featuring video lectures, case studies, and hands-on exercises.',
    freeType: '100% Free'
  },
  {
    id: 'g-generative-ai-learning-path',
    title: 'Google Cloud Generative AI Fundamentals & LLMs',
    provider: 'Google Cloud Skills',
    url: 'https://www.cloudskillsboost.google/course_templates/556',
    duration: '8 Hours',
    level: 'Beginner',
    tags: ['AI', 'Generative AI', 'LLMs', 'Prompt Engineering', 'Gemini', 'Machine Learning'],
    description: 'Learn the fundamentals of Generative AI, Large Language Models, and how to deploy responsible AI solutions with Google Cloud.',
    freeType: 'Free with Badge'
  },
  {
    id: 'g-web-dev-performance',
    title: 'Google Web.dev: Core Web Vitals & Modern CSS',
    provider: 'Google Developers',
    url: 'https://web.dev/learn',
    duration: '10 Hours',
    level: 'Intermediate',
    tags: ['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'Frontend', 'Performance', 'React', 'Responsive Design'],
    description: 'Master modern frontend fundamentals, responsive design, accessibility, and high performance web applications.',
    freeType: '100% Free'
  },
  {
    id: 'g-docker-kubernetes-boost',
    title: 'Deploying Containers with Docker & Google Kubernetes Engine',
    provider: 'Google Cloud Skills',
    url: 'https://www.cloudskillsboost.google/course_templates/14',
    duration: '6 Hours',
    level: 'Intermediate',
    tags: ['Docker', 'Kubernetes', 'CI/CD', 'Containers', 'Microservices', 'DevOps'],
    description: 'Build Docker container images, deploy to Google Container Registry, and orchestrate containers across GKE clusters.',
    freeType: '100% Free'
  },
  {
    id: 'g-cybersecurity',
    title: 'Google Cybersecurity Professional Certificate',
    provider: 'Grow with Google',
    url: 'https://grow.google/certificates/cybersecurity/',
    duration: '6 Months or Free Audit',
    level: 'Beginner',
    tags: ['Security', 'Linux', 'SQL', 'Networks', 'Python', 'Cybersecurity', 'SIEM'],
    description: 'Prepare for entry-level cybersecurity roles with practical experience in threat analysis, network defenses, and Python automation.',
    freeType: 'Free Audit'
  },
  {
    id: 'g-android-basics',
    title: 'Android Basics with Compose & Modern Architecture',
    provider: 'Google Developers',
    url: 'https://developer.android.com/courses/android-basics-compose/course',
    duration: '20 Hours',
    level: 'Beginner',
    tags: ['Android', 'Kotlin', 'Mobile App', 'REST APIs', 'UI/UX', 'State Management'],
    description: 'Learn Android app development fundamentals using Jetpack Compose, Kotlin, and modern reactive app architectures.',
    freeType: '100% Free'
  },
  {
    id: 'g-project-management',
    title: 'Google Project Management Certificate',
    provider: 'Grow with Google',
    url: 'https://grow.google/certificates/project-management/',
    duration: '6 Months or Free Audit',
    level: 'Beginner',
    tags: ['Agile', 'Scrum', 'Product Management', 'Project Planning', 'Documentation', 'JIRA'],
    description: 'Gain in-demand skills in traditional and agile project management methodologies, documentation, and stakeholder collaboration.',
    freeType: 'Free Audit'
  },
  {
    id: 'g-digital-garage',
    title: 'Fundamentals of Digital Marketing with Free Certification',
    provider: 'Google Digital Garage',
    url: 'https://learndigital.withgoogle.com/digitalgarage',
    duration: '40 Hours (Self-paced)',
    level: 'Beginner',
    tags: ['Digital Marketing', 'SEO', 'SEM', 'Google Analytics', 'Content Strategy', 'Social Media'],
    description: 'Master the basics of digital marketing, search engine optimization, web analytics, and online advertising with official Google badge.',
    freeType: '100% Free'
  },
  {
    id: 'g-ux-design',
    title: 'Google UX Design Professional Certificate',
    provider: 'Grow with Google',
    url: 'https://grow.google/certificates/ux-design/',
    duration: '6 Months or Free Audit',
    level: 'Beginner',
    tags: ['UI/UX', 'Figma', 'Prototyping', 'User Research', 'Wireframing', 'Design Systems'],
    description: 'Follow the design process: empathize with users, define pain points, ideate solutions, create wireframes & prototypes in Figma.',
    freeType: 'Free Audit'
  }
];

export interface RoleSkillsDefinition {
  title: string;
  category: string;
  requiredSkills: string[];
  recommendedSkills: string[];
}

export const ROLE_SKILLS_CATALOG: Record<string, RoleSkillsDefinition> = {
  'full stack developer': {
    title: 'Full Stack Developer',
    category: 'Software Engineering',
    requiredSkills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'PostgreSQL', 'REST APIs', 'Git', 'HTML5', 'CSS3'],
    recommendedSkills: ['Docker', 'Tailwind CSS', 'Next.js', 'MongoDB', 'Redis', 'CI/CD', 'GraphQL', 'AWS']
  },
  'frontend developer': {
    title: 'Frontend Developer',
    category: 'Software Engineering',
    requiredSkills: ['JavaScript', 'TypeScript', 'React', 'HTML5', 'CSS3', 'Tailwind CSS', 'Git', 'Responsive Design'],
    recommendedSkills: ['Next.js', 'Redux', 'REST APIs', 'Vue.js', 'Performance Optimization', 'Jest / Testing']
  },
  'backend developer': {
    title: 'Backend Developer',
    category: 'Software Engineering',
    requiredSkills: ['Node.js', 'Python', 'SQL', 'PostgreSQL', 'REST APIs', 'Git', 'Database Design', 'API Security'],
    recommendedSkills: ['Docker', 'MongoDB', 'Redis', 'Microservices', 'GraphQL', 'AWS', 'Linux', 'CI/CD']
  },
  'data analyst': {
    title: 'Data Analyst',
    category: 'Data Science',
    requiredSkills: ['SQL', 'Python', 'Excel', 'Data Visualization', 'Tableau', 'Pandas', 'Statistics'],
    recommendedSkills: ['PowerBI', 'R', 'Data Cleaning', 'Google Analytics', 'NumPy', 'Business Intelligence']
  },
  'data scientist': {
    title: 'Data Scientist',
    category: 'Data Science',
    requiredSkills: ['Python', 'SQL', 'Machine Learning', 'Pandas', 'NumPy', 'Scikit-Learn', 'Statistics', 'Data Modeling'],
    recommendedSkills: ['Deep Learning', 'TensorFlow', 'PyTorch', 'Data Visualization', 'BigQuery', 'NLP']
  },
  'devops engineer': {
    title: 'DevOps / Cloud Engineer',
    category: 'Infrastructure & Cloud',
    requiredSkills: ['Linux', 'Docker', 'Kubernetes', 'CI/CD', 'Git', 'Bash', 'Cloud (AWS/GCP/Azure)'],
    recommendedSkills: ['Terraform', 'GitHub Actions', 'Prometheus', 'Networking', 'Python', 'Security Hardening']
  },
  'mobile developer': {
    title: 'Mobile App Developer',
    category: 'Mobile Development',
    requiredSkills: ['React Native', 'Flutter', 'Kotlin', 'Mobile UI', 'REST APIs', 'Git', 'State Management'],
    recommendedSkills: ['Swift', 'Firebase', 'App Store Deployment', 'TypeScript', 'Offline Storage']
  },
  'ui/ux designer': {
    title: 'UI/UX Designer',
    category: 'Design & Product',
    requiredSkills: ['Figma', 'UI Design', 'Wireframing', 'Prototyping', 'User Research', 'Design Systems'],
    recommendedSkills: ['Usability Testing', 'Information Architecture', 'Mobile Design', 'HTML/CSS Basics']
  },
  'ai engineer': {
    title: 'AI / Machine Learning Engineer',
    category: 'Artificial Intelligence',
    requiredSkills: ['Python', 'Machine Learning', 'PyTorch', 'TensorFlow', 'LLMs', 'Prompt Engineering', 'Deep Learning'],
    recommendedSkills: ['LangChain', 'Vector Databases', 'Docker', 'API Deployment', 'NLP', 'Computer Vision']
  },
  'product manager': {
    title: 'Product Manager',
    category: 'Product & Strategy',
    requiredSkills: ['Product Roadmap', 'Agile / Scrum', 'User Stories', 'JIRA', 'Market Research', 'KPI Tracking'],
    recommendedSkills: ['Data Analytics', 'A/B Testing', 'Wireframing', 'Stakeholder Management', 'SQL']
  }
};

export function generateLinkedInJobsForRole(jobTitle: string, userSkills: string[]): LinkedInJob[] {
  const cleanTitle = jobTitle.trim();
  const searchKeyword = encodeURIComponent(cleanTitle);

  const sampleCompanies = [
    { name: 'Google Cloud Partners', loc: 'Bengaluru / Remote', exp: '2-5 Years', sal: '₹14L - ₹24L / yr' },
    { name: 'Tata Consultancy Services (TCS)', loc: 'Mumbai / Hybrid', exp: '1-4 Years', sal: '₹7L - ₹15L / yr' },
    { name: 'Infosys Tech Hub', loc: 'Pune / Remote', exp: '2-6 Years', sal: '₹8L - ₹18L / yr' },
    { name: 'Amazon Development Centre', loc: 'Hyderabad / On-site', exp: '3-7 Years', sal: '₹22L - ₹38L / yr' },
    { name: 'Microsoft India R&D', loc: 'Noida / Hybrid', exp: '2-5 Years', sal: '₹18L - ₹32L / yr' },
    { name: 'Fast-Growing FinTech Startup', loc: 'Delhi NCR / Remote', exp: '1-3 Years', sal: '₹10L - ₹20L / yr' }
  ];

  return sampleCompanies.map((comp, idx) => {
    return {
      id: `li-job-${idx + 1}`,
      title: `${cleanTitle} ${idx === 0 ? '(Immediate Opening)' : idx === 3 ? '(Senior / Core Team)' : ''}`,
      company: comp.name,
      location: comp.loc,
      type: 'Full-time · Direct Hire',
      experience: comp.exp,
      salary: comp.sal,
      keySkills: [cleanTitle, ...userSkills.slice(0, 3), 'Problem Solving'],
      postedTime: `${idx + 1}d ago`,
      applyUrl: `https://www.linkedin.com/jobs/search/?keywords=${searchKeyword}&location=India&f_TPR=r604800`
    };
  });
}

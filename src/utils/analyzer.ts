import { AnalysisResult, MatchedSkill, SkillGap, GoogleCourse } from '../types';
import { GOOGLE_COURSES, ROLE_SKILLS_CATALOG, generateLinkedInJobsForRole } from '../data/coursesAndJobs';

// Dictionary of searchable tech skills across engineering domains
const SKILL_KEYWORDS: Record<string, { category: string; aliases: string[] }> = {
  // Languages
  'Java': { category: 'Language', aliases: ['java', 'core java', 'java 8', 'java 11', 'java 17', 'java 21', 'j2ee'] },
  'JavaScript': { category: 'Language', aliases: ['javascript', 'js', 'es6', 'ecmascript'] },
  'TypeScript': { category: 'Language', aliases: ['typescript', 'ts'] },
  'Python': { category: 'Language', aliases: ['python', 'py', 'python3'] },
  'C++': { category: 'Language', aliases: ['c++', 'cpp'] },
  'C': { category: 'Language', aliases: ['c language', 'ansi c'] },
  'C#': { category: 'Language', aliases: ['c#', 'csharp', 'c sharp'] },
  '.NET': { category: 'Framework', aliases: ['.net', 'dotnet', 'asp.net', '.net core'] },
  'PHP': { category: 'Language', aliases: ['php', 'php8'] },
  'Ruby': { category: 'Language', aliases: ['ruby', 'ruby on rails', 'rails'] },
  'Go / Golang': { category: 'Language', aliases: ['golang', 'go language'] },
  'Rust': { category: 'Language', aliases: ['rust'] },
  'Kotlin': { category: 'Mobile', aliases: ['kotlin', 'android', 'compose'] },
  'Swift': { category: 'Mobile', aliases: ['swift', 'swiftui', 'ios'] },
  'Flutter / Dart': { category: 'Mobile', aliases: ['flutter', 'dart'] },

  // Frontend
  'React': { category: 'Frontend', aliases: ['react', 'react.js', 'reactjs'] },
  'Angular': { category: 'Frontend', aliases: ['angular', 'angularjs', 'angular 2'] },
  'Vue.js': { category: 'Frontend', aliases: ['vue', 'vue.js', 'vuejs', 'vue3'] },
  'Next.js': { category: 'Frontend', aliases: ['nextjs', 'next.js', 'next'] },
  'HTML5': { category: 'Frontend', aliases: ['html', 'html5'] },
  'CSS3': { category: 'Frontend', aliases: ['css', 'css3', 'scss', 'sass'] },
  'Tailwind CSS': { category: 'Frontend', aliases: ['tailwind', 'tailwindcss'] },
  'Bootstrap': { category: 'Frontend', aliases: ['bootstrap', 'bootstrap 5'] },
  'Redux': { category: 'Frontend', aliases: ['redux', 'redux toolkit', 'rtk'] },
  'jQuery': { category: 'Frontend', aliases: ['jquery'] },

  // Backend & APIs
  'Node.js': { category: 'Backend', aliases: ['node', 'node.js', 'nodejs'] },
  'Express.js': { category: 'Backend', aliases: ['express', 'express.js', 'expressjs'] },
  'Spring Boot': { category: 'Backend', aliases: ['spring', 'spring boot', 'springboot', 'spring mvc'] },
  'Django': { category: 'Backend', aliases: ['django'] },
  'Flask': { category: 'Backend', aliases: ['flask'] },
  'FastAPI': { category: 'Backend', aliases: ['fastapi'] },
  'NestJS': { category: 'Backend', aliases: ['nestjs', 'nest.js'] },
  'Laravel': { category: 'Backend', aliases: ['laravel'] },
  'REST APIs': { category: 'Backend', aliases: ['rest', 'restful', 'api', 'apis', 'rest api', 'endpoints'] },
  'GraphQL': { category: 'Backend', aliases: ['graphql'] },
  'Microservices': { category: 'Backend', aliases: ['microservices', 'microservice', 'distributed systems'] },

  // Databases
  'PostgreSQL': { category: 'Database', aliases: ['postgres', 'postgresql', 'psql'] },
  'SQL': { category: 'Database', aliases: ['sql', 'mysql', 'sqlite', 'rdbms'] },
  'MySQL': { category: 'Database', aliases: ['mysql'] },
  'MongoDB': { category: 'Database', aliases: ['mongo', 'mongodb', 'nosql', 'mongoose'] },
  'Redis': { category: 'Database', aliases: ['redis', 'caching'] },
  'Oracle': { category: 'Database', aliases: ['oracle', 'pl/sql'] },
  'Firebase / Firestore': { category: 'Database', aliases: ['firebase', 'firestore'] },
  'Supabase': { category: 'Database', aliases: ['supabase'] },

  // DevOps & Cloud
  'Docker': { category: 'DevOps', aliases: ['docker', 'containers', 'containerization'] },
  'Kubernetes': { category: 'DevOps', aliases: ['kubernetes', 'k8s'] },
  'CI/CD': { category: 'DevOps', aliases: ['ci/cd', 'cicd', 'github actions', 'jenkins', 'gitlab ci', 'pipeline', 'pipelines'] },
  'AWS': { category: 'Cloud', aliases: ['aws', 'amazon web services', 'ec2', 's3', 'lambda'] },
  'Google Cloud (GCP)': { category: 'Cloud', aliases: ['gcp', 'google cloud', 'cloud skills'] },
  'Microsoft Azure': { category: 'Cloud', aliases: ['azure', 'microsoft azure'] },
  'Cloud (AWS/GCP/Azure)': { category: 'Cloud', aliases: ['cloud', 'aws', 'gcp', 'google cloud', 'azure'] },
  'Linux': { category: 'System', aliases: ['linux', 'unix', 'ubuntu', 'bash', 'shell'] },
  'Git': { category: 'Tools', aliases: ['git', 'github', 'gitlab', 'version control', 'bitbucket'] },
  'Kafka': { category: 'DevOps', aliases: ['kafka', 'message queue', 'rabbitmq'] },

  // Data & AI
  'Machine Learning': { category: 'AI/ML', aliases: ['machine learning', 'ml', 'scikit-learn', 'deep learning'] },
  'TensorFlow / PyTorch': { category: 'AI/ML', aliases: ['tensorflow', 'pytorch', 'keras'] },
  'LLMs / Generative AI': { category: 'AI/ML', aliases: ['llm', 'llms', 'genai', 'generative ai', 'prompt engineering', 'openai'] },
  'Pandas & NumPy': { category: 'Data Science', aliases: ['pandas', 'numpy'] },
  'Tableau / Power BI': { category: 'Visualization', aliases: ['tableau', 'powerbi', 'power bi', 'looker', 'bi'] },

  // CS & Quality
  'Unit Testing': { category: 'Testing', aliases: ['unit testing', 'jest', 'mocha', 'pytest', 'junit', 'tdd'] },
  'DSA (Data Structures & Algorithms)': { category: 'CS Fundamentals', aliases: ['dsa', 'data structures', 'algorithms', 'problem solving'] },
  'OOP (Object Oriented Programming)': { category: 'CS Fundamentals', aliases: ['oop', 'oops', 'object oriented'] },
  'System Design': { category: 'Architecture', aliases: ['system design', 'high level design', 'low level design', 'hld', 'lld'] },
  'Agile / Scrum': { category: 'Management', aliases: ['agile', 'scrum', 'sprint', 'jira'] },
  'Postman': { category: 'Tools', aliases: ['postman', 'swagger'] },
  'Figma': { category: 'Design', aliases: ['figma', 'ui design', 'ux', 'wireframe', 'prototyping'] }
};

export function extractSkillsFromText(text: string): string[] {
  if (!text) return [];
  const lower = text.toLowerCase();
  const matched = new Set<string>();

  for (const [skillName, meta] of Object.entries(SKILL_KEYWORDS)) {
    const isFound = meta.aliases.some(alias => {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|[^a-zA-Z0-9+#])${escaped}($|[^a-zA-Z0-9+#])`, 'i');
      return regex.test(lower);
    });

    if (isFound) {
      matched.add(skillName);
    }
  }

  // Also extract bulleted skill items from text
  const lines = text.split('\n');
  for (const line of lines) {
    const bulletMatch = line.match(/^[\s*\-•\d.)]+\s*([a-zA-Z0-9+#.\s]{2,30})/);
    if (bulletMatch) {
      const candidate = bulletMatch[1].trim();
      if (candidate.length >= 2 && candidate.length <= 25 && !candidate.includes('.')) {
        for (const [skillName, meta] of Object.entries(SKILL_KEYWORDS)) {
          if (meta.aliases.some(a => candidate.toLowerCase().includes(a))) {
            matched.add(skillName);
          }
        }
      }
    }
  }

  return Array.from(matched);
}

export function extractRoleTitleFromJD(jdText?: string): string {
  if (!jdText || !jdText.trim()) return 'Software Engineer';
  
  const lower = jdText.toLowerCase();
  const knownRoles = [
    'Senior Full Stack Software Engineer',
    'Senior Software Engineer',
    'Full Stack Software Engineer',
    'Full Stack Developer',
    'Frontend Developer',
    'Backend Developer',
    'Java Developer',
    'Python Developer',
    'Data Analyst',
    'Data Scientist',
    'DevOps Engineer',
    'Cloud Architect',
    'Mobile Developer',
    'Android Developer',
    'iOS Developer',
    'AI / ML Engineer',
    'Machine Learning Engineer',
    'UI/UX Designer',
    'Software Engineer'
  ];
  for (const role of knownRoles) {
    if (lower.includes(role.toLowerCase())) {
      return role;
    }
  }

  // Check first line if short and title-like
  const firstLine = jdText.trim().split('\n')[0].replace(/^(job\s*title\s*:|role\s*:|position\s*:|#+)\s*/i, '').trim();
  if (firstLine.length >= 3 && firstLine.length <= 50 && !firstLine.includes('.')) {
    return firstLine;
  }

  return 'Software Engineer';
}

export function analyzeResume(
  resumeText: string,
  targetJobTitle?: string,
  userEmail: string = '',
  jobDescriptionText?: string
): AnalysisResult {
  const extractedSkills = extractSkillsFromText(resumeText);
  const effectiveTitle = (targetJobTitle && targetJobTitle.trim())
    ? targetJobTitle.trim()
    : extractRoleTitleFromJD(jobDescriptionText);
  const normalizedTitle = effectiveTitle.toLowerCase();

  // Find closest role definition or construct dynamic benchmark
  let roleDef = Object.entries(ROLE_SKILLS_CATALOG).find(([k]) => 
    normalizedTitle.includes(k) || k.includes(normalizedTitle)
  )?.[1];

  if (!roleDef) {
    // Dynamic fallback for custom job titles
    if (normalizedTitle.includes('data') || normalizedTitle.includes('analyst')) {
      roleDef = ROLE_SKILLS_CATALOG['data analyst'];
    } else if (normalizedTitle.includes('devops') || normalizedTitle.includes('cloud')) {
      roleDef = ROLE_SKILLS_CATALOG['devops engineer'];
    } else if (normalizedTitle.includes('ai') || normalizedTitle.includes('machine')) {
      roleDef = ROLE_SKILLS_CATALOG['ai engineer'];
    } else if (normalizedTitle.includes('design') || normalizedTitle.includes('ui') || normalizedTitle.includes('ux')) {
      roleDef = ROLE_SKILLS_CATALOG['ui/ux designer'];
    } else if (normalizedTitle.includes('front')) {
      roleDef = ROLE_SKILLS_CATALOG['frontend developer'];
    } else if (normalizedTitle.includes('back')) {
      roleDef = ROLE_SKILLS_CATALOG['backend developer'];
    } else {
      // General Software Developer profile
      roleDef = ROLE_SKILLS_CATALOG['full stack developer'];
    }
  }

  // If user provided a specific Job Description, extract requirements directly from it!
  const hasCustomJD = Boolean(jobDescriptionText && jobDescriptionText.trim().length > 20);
  const jdExtractedSkills = hasCustomJD ? extractSkillsFromText(jobDescriptionText!) : [];

  let allTargetSkills: Array<{ name: string; priority: 'high' | 'medium'; fromJD: boolean }> = [];

  if (hasCustomJD && jdExtractedSkills.length > 0) {
    // Skills explicitly mentioned in Job Description are marked High Priority
    const jdSkills = jdExtractedSkills.map(s => ({ name: s, priority: 'high' as const, fromJD: true }));
    
    // Also include role recommended skills that weren't in JD as medium priority
    const supplementalSkills = roleDef.requiredSkills
      .concat(roleDef.recommendedSkills)
      .filter(s => !jdExtractedSkills.includes(s))
      .slice(0, 4)
      .map(s => ({ name: s, priority: 'medium' as const, fromJD: false }));

    allTargetSkills = [...jdSkills, ...supplementalSkills];
  } else {
    allTargetSkills = [
      ...roleDef.requiredSkills.map(s => ({ name: s, priority: 'high' as const, fromJD: false })),
      ...roleDef.recommendedSkills.map(s => ({ name: s, priority: 'medium' as const, fromJD: false }))
    ];
  }

  const matchedSkills: MatchedSkill[] = [];
  const skillGaps: SkillGap[] = [];

  for (const target of allTargetSkills) {
    const isPresent = extractedSkills.some(userSkill => 
      userSkill.toLowerCase() === target.name.toLowerCase() ||
      (SKILL_KEYWORDS[target.name] && SKILL_KEYWORDS[target.name].aliases.some(a => resumeText.toLowerCase().includes(a)))
    );

    const category = SKILL_KEYWORDS[target.name]?.category || 'Technical';

    if (isPresent) {
      if (!matchedSkills.some(m => m.name === target.name)) {
        matchedSkills.push({
          name: target.name,
          category,
          strengthPercentage: 92
        });
      }
    } else {
      if (!skillGaps.some(g => g.name === target.name)) {
        const gapPercentage = target.fromJD
          ? (target.priority === 'high' ? 95 : 82)
          : (target.priority === 'high' ? 88 : 70);

        skillGaps.push({
          name: target.name,
          category,
          priority: target.priority,
          gapPercentage,
          readinessPercentage: 100 - gapPercentage,
          description: target.fromJD
            ? `Explicitly demanded in your pasted Job Description. Missing from your resume.`
            : target.priority === 'high' 
              ? `Critical core skill expected for ${effectiveTitle}. Frequently screened by ATS.`
              : `Recommended skill to outperform other candidates applying for ${effectiveTitle}.`
        });
      }
    }
  }

  // Sort skill gaps by gap percentage descending (weakest areas first)
  skillGaps.sort((a, b) => b.gapPercentage - a.gapPercentage);

  // Calculate score based on targets
  const highPriorityTargets = allTargetSkills.filter(t => t.priority === 'high');
  const medPriorityTargets = allTargetSkills.filter(t => t.priority === 'medium');

  const totalWeight = (highPriorityTargets.length * 2) + medPriorityTargets.length;
  const matchedHigh = highPriorityTargets.filter(req => 
    matchedSkills.some(m => m.name.toLowerCase() === req.name.toLowerCase())
  ).length;
  const matchedMed = medPriorityTargets.filter(rec => 
    matchedSkills.some(m => m.name.toLowerCase() === rec.name.toLowerCase())
  ).length;

  const earnedWeight = (matchedHigh * 2) + matchedMed;
  let score = Math.round((earnedWeight / Math.max(totalWeight, 1)) * 100);
  score = Math.min(Math.max(score, 20), 98);

  let ratingLabel = 'Good Foundation · Minor Gaps';
  if (score >= 85) {
    ratingLabel = 'Excellent Fit · Highly Aligned with Job Description';
  } else if (score >= 70) {
    ratingLabel = 'Strong Match · A Few Missing Requirements';
  } else if (score >= 50) {
    ratingLabel = 'Moderate Fit · Significant Gaps Against Job Description';
  } else {
    ratingLabel = 'Low Compatibility · Review Job Requirements & Upskill';
  }

  // Map identified skill gaps to Free Google Courses
  const gapNamesLower = skillGaps.map(g => g.name.toLowerCase());
  const freeGoogleCourses: GoogleCourse[] = [];

  for (const course of GOOGLE_COURSES) {
    const isRelevant = course.tags.some(t => 
      gapNamesLower.some(gap => gap.includes(t.toLowerCase()) || t.toLowerCase().includes(gap)) ||
      normalizedTitle.includes(t.toLowerCase())
    );

    if (isRelevant) {
      freeGoogleCourses.push(course);
    }
  }

  // If no courses matched directly, include Google Cloud Fundamentals and IT Python automation as foundational
  if (freeGoogleCourses.length === 0) {
    freeGoogleCourses.push(GOOGLE_COURSES[0], GOOGLE_COURSES[1], GOOGLE_COURSES[5]);
  }

  // Generate LinkedIn jobs
  const userMatchedSkillNames = matchedSkills.map(s => s.name);
  const linkedInJobs = generateLinkedInJobsForRole(effectiveTitle, userMatchedSkillNames);

  return {
    id: `scan-${Date.now()}`,
    jobTitle: effectiveTitle,
    jobDescription: jobDescriptionText,
    score,
    ratingLabel,
    matchedSkills,
    skillGaps,
    freeGoogleCourses: freeGoogleCourses.slice(0, 6),
    linkedInJobs,
    timestamp: new Date().toISOString(),
    userEmail
  };
}

export const TEN_SKILLS_JOB_DESCRIPTION = `Job Title: Senior Full Stack Software Engineer
Company: Apex Innovations
Location: Remote / Hybrid

About the Position:
We are seeking an experienced Full Stack Engineer to lead product development for our cloud-native platforms.

Mandatory Technical Skills (10 Core Competencies):
1. JavaScript - Advanced ES6+ application development.
2. React - Component lifecycle, custom hooks, and state management.
3. Node.js - Server-side architecture and asynchronous event loop.
4. HTML5 - Modern semantic web design and accessibility standards.
5. CSS3 - Complex responsive layouts, CSS grid, and styling frameworks.
6. TypeScript - Strict static type definitions and generic programming.
7. Docker - Containerizing applications and multi-stage Docker builds.
8. Kubernetes - Cluster deployments, services, and pod orchestration.
9. PostgreSQL - Complex relational queries, indexes, and schema design.
10. CI/CD - Automated build, test, and continuous delivery pipelines.`;

export const FIVE_SKILLS_MATCH_RESUME = `AMIT KUMAR
Email: amit.kumar.dev@example.com | Phone: +91 9876543210
Location: New Delhi, India | GitHub: github.com/amit-kumar

PROFESSIONAL SUMMARY:
Web Developer with 2+ years of experience crafting interactive web applications. Proven expertise in front-end development with React and JavaScript, complemented by core Node.js backend services.

TECHNICAL SKILLS:
- Core Languages: JavaScript (ES6+), HTML5, CSS3
- Frontend Engineering: React, Responsive Web Design, Component Architecture
- Backend APIs: Node.js, Express framework, RESTful Endpoints
- Other Tools: Git, VS Code, Postman, Linux basics

WORK EXPERIENCE:
Frontend Web Developer | WebCraft Technologies (2023 - Present)
- Built interactive customer dashboards utilizing React and JavaScript.
- Structured web applications using semantic HTML5 and modern responsive CSS3.
- Integrated client-side interfaces with backend microservices using Node.js.
- Participated in agile standups and code reviews.

EDUCATION:
Bachelor of Computer Applications (BCA) - 2023
CGPA: 8.2 / 10.0`;

export const SAMPLE_RESUME_TEXT = FIVE_SKILLS_MATCH_RESUME;
export const SAMPLE_JOB_DESCRIPTION = TEN_SKILLS_JOB_DESCRIPTION;

import React, { useState, useRef } from 'react';
import { User, AnalysisResult } from '../types';
import { analyzeResume, SAMPLE_RESUME_TEXT, SAMPLE_JOB_DESCRIPTION, TEN_SKILLS_JOB_DESCRIPTION, FIVE_SKILLS_MATCH_RESUME } from '../utils/analyzer';
import { extractTextFromPDF } from '../utils/pdfParser';
import { saveScanResult, getFavoriteJobs, saveFavoriteJobs, toggleFavoriteJob } from '../utils/storage';
import { ResumeXLogo } from './ResumeXLogo';
import {
  FileText,
  BookOpen,
  Briefcase,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Upload,
  RefreshCw,
  LogOut,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Award,
  Clock,
  MapPin,
  ClipboardList,
  SlidersHorizontal,
  Trash2,
  Menu,
  X,
  Bookmark,
  GraduationCap,
  History,
  Building2,
  Check,
  Star
} from 'lucide-react';

interface UserDashboardProps {
  user: User;
  onLogout: () => void;
  isAdminViewingAsUser?: boolean;
  onBackToAdmin?: () => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({
  user,
  onLogout,
  isAdminViewingAsUser = false,
  onBackToAdmin
}) => {
  const [resumeText, setResumeText] = useState(SAMPLE_RESUME_TEXT);
  const [jobDescription, setJobDescription] = useState(SAMPLE_JOB_DESCRIPTION);
  const [fileName, setFileName] = useState<string>('sample_resume.txt');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isExtractingPdf, setIsExtractingPdf] = useState(false);
  const [pdfExtractionStatus, setPdfExtractionStatus] = useState('');
  const [pdfSuccessMsg, setPdfSuccessMsg] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'gaps' | 'courses' | 'jobs'>('all');
  const [validationError, setValidationError] = useState('');
  const resultsRef = useRef<HTMLDivElement>(null);
  
  // Initial auto-analyzed state comparing default resume vs default JD
  const [result, setResult] = useState<AnalysisResult>(() => {
    return analyzeResume(SAMPLE_RESUME_TEXT, '', user.email, SAMPLE_JOB_DESCRIPTION);
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setPdfSuccessMsg('');

    // Check if the uploaded file is a PDF
    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      setIsExtractingPdf(true);
      setPdfExtractionStatus('Reading PDF pages and extracting text...');

      try {
        const extraction = await extractTextFromPDF(file, (status) => {
          setPdfExtractionStatus(status);
        });

        if (extraction.text && extraction.text.length > 20) {
          setResumeText(extraction.text);
          setPdfSuccessMsg(`PDF parsed successfully! Extracted ${extraction.wordCount} words from ${extraction.numPages} ${extraction.numPages === 1 ? 'page' : 'pages'}.`);
          setTimeout(() => setPdfSuccessMsg(''), 6000);
        } else {
          setPdfExtractionStatus('Could not find readable text in PDF. It might be a scanned document image.');
        }
      } catch (err) {
        console.error('PDF parsing error:', err);
        setPdfExtractionStatus('Failed to extract text from PDF. You can paste the resume text directly.');
      } finally {
        setIsExtractingPdf(false);
      }
      return;
    }

    // Plain text files
    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          setResumeText(text);
          setPdfSuccessMsg(`Loaded text file "${file.name}"`);
          setTimeout(() => setPdfSuccessMsg(''), 4000);
        }
      };
      reader.readAsText(file);
      return;
    }

    // Fallback for DOCX or other formats
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        setResumeText(content);
      } else {
        const textDecoder = new TextDecoder('utf-8');
        const decoded = textDecoder.decode(content as ArrayBuffer);
        const cleaned = decoded.replace(/[^\x20-\x7E\t\n\r]/g, ' ');
        if (cleaned.length > 50) {
          setResumeText(cleaned);
        }
      }
      setPdfSuccessMsg(`Loaded file "${file.name}"`);
      setTimeout(() => setPdfSuccessMsg(''), 4000);
    };
    reader.readAsText(file);
  };

  const runAnalysis = () => {
    setValidationError('');
    if (!resumeText.trim()) {
      setValidationError('Please paste your Resume or upload a resume file (.pdf or .txt) in Slot 1.');
      return;
    }
    if (!jobDescription.trim()) {
      setValidationError('Please paste the target Job Description in Slot 2 to compare skill gaps.');
      return;
    }

    setIsAnalyzing(true);
    setTimeout(() => {
      try {
        const analysis = analyzeResume(resumeText, '', user.email, jobDescription.trim());
        setResult(analysis);
        saveScanResult(analysis);
      } catch (err) {
        console.error('Scan error:', err);
      } finally {
        setIsAnalyzing(false);
        setTimeout(() => {
          resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    }, 350);
  };



  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [favoriteJobs, setFavoriteJobs] = useState<any[]>(() => getFavoriteJobs(user.email));
  const [activeModal, setActiveModal] = useState<null | 'favJobs' | 'history'>(null);

  const handleToggleFavJob = (job: any) => {
    toggleFavoriteJob(job, user.email);
    setFavoriteJobs(getFavoriteJobs(user.email));
  };

  const isJobFav = (jobId: string) => favoriteJobs.some(j => j.id === jobId);

  const resumeWordCount = resumeText.split(/\s+/).filter(Boolean).length;
  const jdWordCount = jobDescription.split(/\s+/).filter(Boolean).length;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Three Bars (Hamburger Menu) Button */}
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            title="Open Menu"
            className="p-2 -ml-1 text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-700 rounded-xl transition-all flex items-center justify-center cursor-pointer shadow-sm group"
          >
            <Menu className="w-5 h-5 group-hover:scale-105 transition-transform" />
          </button>

          <ResumeXLogo size="md" />
          <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
            Resume vs JD Skill Gap Finder
          </span>
        </div>

        {/* User Account / Navigation */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isAdminViewingAsUser && onBackToAdmin && (
            <button
              onClick={onBackToAdmin}
              className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span>Back to Admin Panel</span>
            </button>
          )}

          {/* Quick Favorite Jobs Counter Button */}
          <button
            type="button"
            onClick={() => setActiveModal('favJobs')}
            title="Saved Favorite Jobs"
            className="px-2.5 py-1.5 bg-slate-800/80 hover:bg-slate-700 text-amber-300 hover:text-amber-200 border border-amber-500/30 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5 fill-amber-400/30 text-amber-400" />
            <span className="hidden md:inline">Fav Jobs</span>
            <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">
              {favoriteJobs.length}
            </span>
          </button>



          <div className="hidden sm:flex flex-col text-right">
            <span className="text-xs font-medium text-slate-300">
              {user.name || user.email.split('@')[0]}
            </span>
            <span className="text-[11px] text-slate-500 truncate max-w-[180px]">
              {user.email}
            </span>
          </div>

          <button
            onClick={onLogout}
            title="Log Out"
            className="p-2 sm:px-3 sm:py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-medium border border-slate-700 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        
        {/* Step 1: Input Comparison Card */}
        <section className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-5 sm:p-7 shadow-xl space-y-6">
          
          {/* Header Row without 1-Click Test or Sample Buttons */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-700/60">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-400 uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Compare Resume & Job Description</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                Skill Set Match & Gap Comparison
              </h2>
              <p className="text-slate-400 text-xs sm:text-sm mt-0.5">
                Apna Resume aur target Job Description dono daalein taaki app exact skill gaps aur matching percentage nikaal sake.
              </p>
            </div>
          </div>

          {/* TWO SIDE-BY-SIDE SLOTS: RESUME (SLOT 1) & JOB DESCRIPTION (SLOT 2) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            
            {/* SLOT 1: Candidate Resume */}
            <div className="flex flex-col bg-slate-900/70 border border-slate-700 rounded-xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-blue-500/20 text-blue-400 rounded-lg">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">
                      Slot 1: Your Resume (CV)
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Upload resume or paste text directly
                    </p>
                  </div>
                </div>

                <span className="text-[11px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                  {resumeWordCount} words
                </span>
              </div>

              {/* Upload bar */}
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <label className="flex-1 flex items-center justify-between px-3.5 py-2.5 border border-dashed border-slate-700 hover:border-blue-500 bg-slate-900 rounded-lg cursor-pointer transition-all text-xs text-slate-300 group">
                    <div className="flex items-center gap-2 truncate">
                      <Upload className="w-4 h-4 text-blue-400 shrink-0" />
                      <span className="truncate font-medium">{fileName ? `File: ${fileName}` : 'Upload PDF Resume (Auto-Text Extract)'}</span>
                    </div>
                    <span className="text-[10px] text-blue-400 shrink-0 font-bold bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20 group-hover:bg-blue-500 group-hover:text-white transition-all">
                      Browse PDF / TXT
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.txt,.docx,application/pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* PDF Live Extraction Progress Status */}
                {isExtractingPdf && (
                  <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs animate-pulse">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-400 shrink-0" />
                    <span className="font-semibold">{pdfExtractionStatus || 'Extracting text from PDF resume...'}</span>
                  </div>
                )}

                {/* PDF Success Toast Message */}
                {pdfSuccessMsg && (
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{pdfSuccessMsg}</span>
                  </div>
                )}
              </div>

              {/* Resume Textarea */}
              <textarea
                rows={10}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your resume skills, experience, and profile here..."
                className="w-full p-3.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-200 text-xs sm:text-sm font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-y"
              />
            </div>

            {/* SLOT 2: Job Description (JD) */}
            <div className="flex flex-col bg-slate-900/70 border border-purple-500/30 rounded-xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-purple-500/20 text-purple-400 rounded-lg">
                    <ClipboardList className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">
                      Slot 2: Job Description (JD)
                    </h3>
                    <p className="text-[11px] text-purple-300">
                      Paste job requirements to compare skill set
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {jobDescription && (
                    <button
                      type="button"
                      onClick={() => setJobDescription('')}
                      className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                      title="Clear Job Description"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <span className="text-[11px] font-mono text-purple-300 bg-purple-950/60 px-2 py-0.5 rounded border border-purple-800/40">
                    {jdWordCount} words
                  </span>
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-[11px] text-purple-300 flex items-center justify-between">
                <span>Direct 1-on-1 comparison against exact JD keywords & skills.</span>
                <span className="text-[10px] text-purple-400 font-mono">Job Description Slot</span>
              </div>

              {/* JD Textarea */}
              <textarea
                rows={10}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the Job Description here (Role Requirements, Qualifications, Tech Stack, Responsibilities)..."
                className="w-full p-3.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-200 text-xs sm:text-sm font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all resize-y"
              />
            </div>

          </div>

          {/* Validation Error Alert Banner */}
          {validationError && (
            <div className="p-4 bg-rose-500/15 border border-rose-500/40 rounded-xl text-rose-300 text-xs sm:text-sm flex items-center gap-3 animate-pulse">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Full-width Scan CTA Button */}
          <button
            type="button"
            onClick={runAnalysis}
            disabled={isAnalyzing}
            className="w-full py-4 px-6 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-sm sm:text-base rounded-xl shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2.5 transition-all transform active:scale-[0.99] disabled:opacity-50 cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>Comparing Resume with Job Description & Checking Google Courses...</span>
              </>
            ) : (
              <>
                <SlidersHorizontal className="w-5 h-5" />
                <span>Compare Resume Skill Set Against Job Description</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </section>

        {/* Step 2: Analysis Results Overview */}
        {result && (
          <section ref={resultsRef} id="results-section" className="space-y-6 scroll-mt-20">
            
            {/* Score & Summary Card */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-850 border border-slate-700 rounded-2xl p-5 sm:p-7 shadow-xl">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                
                {/* Score Dial */}
                <div className="flex items-center gap-5">
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-slate-900 border border-slate-700 flex flex-col items-center justify-center shadow-inner">
                    <span className={`text-3xl sm:text-4xl font-black ${
                      result.score >= 80 ? 'text-emerald-400' : result.score >= 60 ? 'text-amber-400' : 'text-rose-400'
                    }`}>
                      {result.score}%
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
                      Match Score
                    </span>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-700/60 border border-slate-600 text-blue-300">
                        <Award className="w-3.5 h-3.5" />
                        <span>Role: {result.jobTitle}</span>
                      </div>
                      {result.jobDescription && result.jobDescription.trim().length > 20 && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/20 border border-purple-500/40 text-purple-300">
                          <ClipboardList className="w-3.5 h-3.5" />
                          <span>Compared with Job Description</span>
                        </div>
                      )}
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white">
                      {result.ratingLabel}
                    </h3>
                    <p className="text-slate-400 text-xs sm:text-sm mt-1">
                      Identified <span className="text-rose-400 font-semibold">{result.skillGaps.length} Skill Gaps</span> to close and <span className="text-emerald-400 font-semibold">{result.matchedSkills.length} Matched Competencies</span>.
                    </p>
                  </div>
                </div>

                {/* Quick Navigation Filter */}
                <div className="flex flex-wrap md:flex-nowrap gap-2 bg-slate-900/80 p-1.5 rounded-xl border border-slate-700/80 self-start md:self-center">
                  <button
                    onClick={() => setActiveTab('all')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      activeTab === 'all' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    All Details
                  </button>
                  <button
                    onClick={() => setActiveTab('gaps')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      activeTab === 'gaps' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Skill Gaps ({result.skillGaps.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('courses')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      activeTab === 'courses' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Free Google Courses ({result.freeGoogleCourses.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('jobs')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      activeTab === 'jobs' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    LinkedIn Jobs ({result.linkedInJobs.length})
                  </button>
                </div>
              </div>
            </div>

            {/* Side-by-side Skill Breakdown */}
            {(activeTab === 'all' || activeTab === 'gaps') && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Identified Skill Gaps (Missing) with Visual Progress Bars */}
                <div className="bg-slate-800/80 border border-rose-500/20 rounded-2xl p-5 sm:p-6 shadow-lg flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-700/80">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          <AlertTriangle className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-base">
                            Identified Skill Gaps (Visual Gap Deficit)
                          </h4>
                          <p className="text-[11px] text-slate-400">
                            {result.jobDescription ? 'Deficits ranked by weakest areas against Job Description' : `Skills expected for ${result.jobTitle}`}
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        {result.skillGaps.length} Gaps
                      </span>
                    </div>

                    {/* Quick Callout of the #1 Weakest Area */}
                    {result.skillGaps.length > 0 && (
                      <div className="mb-4 p-3 rounded-xl bg-gradient-to-r from-rose-950/70 to-slate-900 border border-rose-500/30 flex items-center justify-between gap-3 shadow-inner">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-rose-600 text-white shadow-sm">
                            #1 Weakest Area
                          </span>
                          <span className="text-xs font-bold text-white">
                            {result.skillGaps[0].name}
                          </span>
                        </div>
                        <span className="text-xs font-extrabold text-rose-400 font-mono">
                          {result.skillGaps[0].gapPercentage ?? 92}% Gap Deficit
                        </span>
                      </div>
                    )}

                    {result.skillGaps.length === 0 ? (
                      <div className="text-center py-8 text-slate-400 text-xs">
                        🎉 No major skill gaps detected! Your resume covers all primary requirements in the Job Description.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {result.skillGaps.map((gap, i) => {
                          const gapPct = gap.gapPercentage ?? (gap.priority === 'high' ? 90 : 70);
                          const isHighGap = gapPct >= 80;

                          return (
                            <div
                              key={i}
                              className="p-4 rounded-xl bg-slate-900/80 border border-slate-700/80 hover:border-rose-500/40 transition-all space-y-2.5"
                            >
                              {/* Header info */}
                              <div className="flex items-center justify-between flex-wrap gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                                  <span className="font-bold text-sm text-white">
                                    {gap.name}
                                  </span>
                                  <span className="text-[10px] font-medium text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                                    {gap.category}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2">
                                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                                    gap.priority === 'high'
                                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                  }`}>
                                    {gap.priority === 'high' ? 'Critical Deficit' : 'Moderate Gap'}
                                  </span>
                                  <span className="text-xs font-black font-mono px-2 py-0.5 rounded bg-rose-950/90 text-rose-300 border border-rose-600/40 shadow-sm">
                                    {gapPct}% Gap
                                  </span>
                                </div>
                              </div>

                              {/* Visual Progress Bar for Gap Percentage */}
                              <div className="space-y-1.5 pt-1">
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                                    <span className={`w-2 h-2 rounded-full ${isHighGap ? 'bg-rose-400' : 'bg-amber-400'}`} />
                                    Skill Deficiency Progress Bar
                                  </span>
                                  <span className="font-mono font-bold text-rose-400">
                                    {gapPct}% Deficit
                                  </span>
                                </div>

                                <div className="w-full h-3 rounded-full bg-slate-950 p-0.5 border border-slate-800 shadow-inner overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all duration-700 ${
                                      isHighGap
                                        ? 'bg-gradient-to-r from-red-600 via-rose-500 to-red-400 shadow-md shadow-rose-500/30'
                                        : 'bg-gradient-to-r from-amber-600 via-amber-500 to-orange-400 shadow-md shadow-amber-500/30'
                                    }`}
                                    style={{ width: `${gapPct}%` }}
                                  />
                                </div>

                                <div className="flex items-center justify-between text-[10px] text-slate-500">
                                  <span>0% (Mastered)</span>
                                  <span className={isHighGap ? 'text-rose-400/90 font-medium' : 'text-amber-400/90 font-medium'}>
                                    {isHighGap ? '⚠️ High Priority Weakness' : '⚡ Upskilling Recommended'}
                                  </span>
                                  <span>100% (Critical Gap)</span>
                                </div>
                              </div>

                              {/* Description */}
                              <p className="text-xs text-slate-400 leading-relaxed pt-0.5">
                                {gap.description}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Matched Skills Found with Coverage Progress Bars */}
                <div className="bg-slate-800/80 border border-emerald-500/20 rounded-2xl p-5 sm:p-6 shadow-lg flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-700/80">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-base">
                            Matched Skills (Verified in Resume)
                          </h4>
                          <p className="text-[11px] text-slate-400">
                            Core competencies confirmed against the Job Description
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {result.matchedSkills.length} Matched
                      </span>
                    </div>

                    {result.matchedSkills.length === 0 ? (
                      <div className="text-center py-8 text-slate-400 text-xs">
                        No matching core skills found in the text. Try adding more technical keywords.
                      </div>
                    ) : (
                      <div className="space-y-3.5">
                        {result.matchedSkills.map((skill, i) => {
                          const strengthPct = skill.strengthPercentage ?? 92;
                          return (
                            <div
                              key={i}
                              className="p-3.5 rounded-xl bg-slate-900/80 border border-emerald-500/25 hover:border-emerald-500/40 transition-all space-y-2"
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                  <span className="font-bold text-sm text-emerald-200">
                                    {skill.name}
                                  </span>
                                  <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                                    {skill.category}
                                  </span>
                                </div>
                                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                                  {strengthPct}% Match
                                </span>
                              </div>

                              {/* Green Mastery Progress Bar */}
                              <div className="space-y-1">
                                <div className="w-full h-2 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-400 shadow-sm shadow-emerald-500/30 transition-all duration-700"
                                    style={{ width: `${strengthPct}%` }}
                                  />
                                </div>
                                <div className="flex items-center justify-between text-[10px] text-slate-500">
                                  <span className="text-emerald-400/90 font-medium">✓ Verified in Resume Experience</span>
                                  <span>Meets Job Description Criteria</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Free Google Courses to Close Gaps */}
            {(activeTab === 'all' || activeTab === 'courses') && (
              <div className="relative rounded-2xl p-5 sm:p-7 shadow-2xl space-y-5 bg-gradient-to-b from-slate-900/95 via-slate-800/90 to-slate-900/95 border-2 border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.25)] ring-1 ring-emerald-400/50">
                {/* Glowing Emerald Corner Accents */}
                <div className="absolute -top-[2px] -left-[2px] w-6 h-6 border-t-[3px] border-l-[3px] border-emerald-400 rounded-tl-2xl pointer-events-none drop-shadow-[0_0_8px_rgba(52,211,153,1)] z-20" />
                <div className="absolute -top-[2px] -right-[2px] w-6 h-6 border-t-[3px] border-r-[3px] border-emerald-400 rounded-tr-2xl pointer-events-none drop-shadow-[0_0_8px_rgba(52,211,153,1)] z-20" />
                <div className="absolute -bottom-[2px] -left-[2px] w-6 h-6 border-b-[3px] border-l-[3px] border-emerald-400 rounded-bl-2xl pointer-events-none drop-shadow-[0_0_8px_rgba(52,211,153,1)] z-20" />
                <div className="absolute -bottom-[2px] -right-[2px] w-6 h-6 border-b-[3px] border-r-[3px] border-emerald-400 rounded-br-2xl pointer-events-none drop-shadow-[0_0_8px_rgba(52,211,153,1)] z-20" />

                {/* Ambient Soft Emerald Radial Glows */}
                <div className="absolute -top-12 -left-12 w-48 h-48 bg-emerald-500/15 rounded-full blur-2xl pointer-events-none" />
                <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-emerald-500/15 rounded-full blur-2xl pointer-events-none" />
                <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
                <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-emerald-500/20">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.25)]">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-bold text-white text-lg sm:text-xl">
                          Free Google Courses to Close Your Skill Gaps
                        </h4>
                        <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm shadow-emerald-500/10">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          100% Free Certifications
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-400">
                        Official, free courses & career certificates from Google to bridge the missing competencies.
                      </p>
                    </div>
                  </div>
                  <span className="self-start sm:self-auto text-xs px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold rounded-full shadow-sm">
                    {result.freeGoogleCourses.length} Recommended Courses
                  </span>
                </div>

                <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {result.freeGoogleCourses.map((course) => (
                    <div
                      key={course.id}
                      className="bg-slate-900/90 border border-slate-700/90 hover:border-emerald-500/60 hover:shadow-[0_0_20px_rgba(16,185,129,0.15)] rounded-xl p-4 flex flex-col justify-between transition-all group shadow-md"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                            {course.provider}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            {course.freeType}
                          </span>
                        </div>

                        <h5 className="font-bold text-sm text-white group-hover:text-emerald-400 transition-colors line-clamp-2">
                          {course.title}
                        </h5>

                        <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                          {course.description}
                        </p>

                        <div className="flex flex-wrap gap-1">
                          {course.tags.slice(0, 3).map((tag, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                          <Clock className="w-3.5 h-3.5 text-slate-500" />
                          <span>{course.duration}</span>
                        </div>

                        <a
                          href={course.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300 group-hover:translate-x-0.5 transition-all"
                        >
                          <span>Start Course</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 4: LinkedIn Job Requirements */}
            {(activeTab === 'all' || activeTab === 'jobs') && (
              <div className="relative rounded-2xl p-5 sm:p-7 shadow-2xl space-y-5 bg-gradient-to-b from-slate-900/95 via-slate-800/90 to-slate-900/95 border-2 border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.25)] ring-1 ring-emerald-400/50">
                {/* Glowing Emerald Corner Accents */}
                <div className="absolute -top-[2px] -left-[2px] w-6 h-6 border-t-[3px] border-l-[3px] border-emerald-400 rounded-tl-2xl pointer-events-none drop-shadow-[0_0_8px_rgba(52,211,153,1)] z-20" />
                <div className="absolute -top-[2px] -right-[2px] w-6 h-6 border-t-[3px] border-r-[3px] border-emerald-400 rounded-tr-2xl pointer-events-none drop-shadow-[0_0_8px_rgba(52,211,153,1)] z-20" />
                <div className="absolute -bottom-[2px] -left-[2px] w-6 h-6 border-b-[3px] border-l-[3px] border-emerald-400 rounded-bl-2xl pointer-events-none drop-shadow-[0_0_8px_rgba(52,211,153,1)] z-20" />
                <div className="absolute -bottom-[2px] -right-[2px] w-6 h-6 border-b-[3px] border-r-[3px] border-emerald-400 rounded-br-2xl pointer-events-none drop-shadow-[0_0_8px_rgba(52,211,153,1)] z-20" />

                {/* Ambient Soft Emerald Radial Glows */}
                <div className="absolute -top-12 -left-12 w-48 h-48 bg-emerald-500/15 rounded-full blur-2xl pointer-events-none" />
                <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-emerald-500/15 rounded-full blur-2xl pointer-events-none" />
                <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
                <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-emerald-500/20">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.25)]">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-bold text-white text-lg sm:text-xl">
                          Active LinkedIn Job Requirements for {result.jobTitle}
                        </h4>
                        <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm shadow-emerald-500/10">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          Recommended Box
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-400">
                        Current market job openings with candidate requirements and direct LinkedIn search.
                      </p>
                    </div>
                  </div>

                  <a
                    href={`https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(result.jobTitle)}&location=India`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="self-start sm:self-auto px-3.5 py-1.5 bg-[#0a66c2] hover:bg-[#004182] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-[#0a66c2]/20 transition-all cursor-pointer"
                  >
                    <span>Search All {result.jobTitle} Jobs on LinkedIn</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {result.linkedInJobs.map((job) => (
                    <div
                      key={job.id}
                      className="bg-slate-900/90 border border-slate-700/90 hover:border-emerald-500/60 hover:shadow-[0_0_20px_rgba(16,185,129,0.15)] rounded-xl p-4 flex flex-col justify-between transition-all group shadow-md"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[11px] font-semibold text-slate-400">
                            {job.company}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                              {job.postedTime}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleToggleFavJob(job)}
                              title={isJobFav(job.id) ? 'Remove from Fav Jobs' : 'Save to Fav Jobs'}
                              className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                                isJobFav(job.id)
                                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                                  : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-amber-300 hover:border-amber-500/30'
                              }`}
                            >
                              <Bookmark className={`w-3.5 h-3.5 ${isJobFav(job.id) ? 'fill-amber-400 text-amber-400' : ''}`} />
                            </button>
                          </div>
                        </div>

                        <h5 className="font-bold text-sm text-white group-hover:text-sky-400 transition-colors">
                          {job.title}
                        </h5>

                        <div className="space-y-1.5 text-xs text-slate-400">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            <span>{job.location}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <TrendingUp className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            <span>Exp: {job.experience} · {job.salary}</span>
                          </div>
                        </div>

                        <div className="pt-2">
                          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                            Key Requirements:
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {job.keySkills.map((skill, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-sky-200 border border-slate-700"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 mt-4 border-t border-slate-800">
                        <a
                          href={job.applyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2 px-3 bg-slate-800 hover:bg-[#0a66c2] text-slate-200 hover:text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                        >
                          <span>Apply on LinkedIn</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </section>
        )}

      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800 py-6 px-4 text-center text-xs text-slate-500">
        <p>ResumeX · Automated Resume vs Job Description Skill Set Comparison & Free Google Courses</p>
      </footer>

      {/* ======================================================== */}
      {/* 1. THREE BARS (HAMBURGER) SIDE DRAWER MENU              */}
      {/* ======================================================== */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMenuOpen(false)}
          />

          {/* Drawer Panel */}
          <div className="relative w-full max-w-xs sm:max-w-sm bg-slate-900 border-r border-slate-800 shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200">
            {/* Drawer Header */}
            <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2.5">
                <ResumeXLogo size="sm" />
                <span className="text-xs font-bold text-white tracking-wide uppercase">
                  Menu & Features
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* User Profile Mini Card */}
            <div className="p-4 border-b border-slate-800/80 bg-slate-900/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
                  {(user.name || user.email)[0].toUpperCase()}
                </div>
                <div className="truncate flex-1">
                  <div className="text-xs font-bold text-white truncate">
                    {user.name || user.email.split('@')[0]}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {user.email}
                  </div>
                  <span className="inline-block mt-1 px-2 py-0.2 rounded-full text-[9px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    {user.role === 'admin' ? 'Super Admin' : 'Candidate Account'}
                  </span>
                </div>
              </div>
            </div>

            {/* Menu Items List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Quick Navigation & Tools
              </div>



              {/* Fav Jobs Option */}
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  setActiveModal('favJobs');
                }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:text-white hover:bg-amber-500/15 rounded-xl border border-transparent hover:border-amber-500/30 transition-all cursor-pointer group"
              >
                <div className="p-2 rounded-lg bg-amber-500/15 text-amber-400 group-hover:bg-amber-500 group-hover:text-slate-950 transition-all">
                  <Bookmark className="w-4 h-4" />
                </div>
                <div className="text-left flex-1">
                  <div className="font-bold flex items-center justify-between">
                    <span>Favorite Saved Jobs</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 font-bold">
                      {favoriteJobs.length}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-normal">
                    Bookmarked LinkedIn job listings
                  </span>
                </div>
              </button>

              {/* Direct Comparison Tool */}
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800 rounded-xl transition-all cursor-pointer group"
              >
                <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="text-left flex-1">
                  <div className="font-bold">Resume vs JD Matcher</div>
                  <span className="text-[11px] text-slate-400 font-normal">
                    Slot 1 CV vs Slot 2 Job Description
                  </span>
                </div>
              </button>

              {/* Free Google Courses Filter */}
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  setActiveTab('courses');
                  setTimeout(() => {
                    resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800 rounded-xl transition-all cursor-pointer group"
              >
                <div className="p-2 rounded-lg bg-purple-500/15 text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-all">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="text-left flex-1">
                  <div className="font-bold">Free Google Courses</div>
                  <span className="text-[11px] text-slate-400 font-normal">
                    Skill deficit certification courses
                  </span>
                </div>
              </button>

              {/* LinkedIn Jobs Filter */}
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  setActiveTab('jobs');
                  setTimeout(() => {
                    resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800 rounded-xl transition-all cursor-pointer group"
              >
                <div className="p-2 rounded-lg bg-sky-500/15 text-sky-400 group-hover:bg-sky-500 group-hover:text-white transition-all">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div className="text-left flex-1">
                  <div className="font-bold">LinkedIn Openings</div>
                  <span className="text-[11px] text-slate-400 font-normal">
                    Direct hiring requirements & apply
                  </span>
                </div>
              </button>

              {isAdminViewingAsUser && onBackToAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    onBackToAdmin();
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold text-amber-300 hover:text-white hover:bg-amber-500/20 rounded-xl border border-amber-500/30 transition-all cursor-pointer"
                >
                  <div className="p-2 rounded-lg bg-amber-500/20 text-amber-300">
                    <SlidersHorizontal className="w-4 h-4" />
                  </div>
                  <div className="text-left flex-1">
                    <div className="font-bold">Admin Management</div>
                    <span className="text-[11px] text-amber-400/80 font-normal">
                      Return to admin analytics panel
                    </span>
                  </div>
                </button>
              )}
            </div>

            {/* Drawer Footer with LOGOUT OPTION AT THE END */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/80 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  onLogout();
                }}
                className="w-full py-3 px-4 bg-rose-600/15 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 hover:border-rose-500 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm group"
              >
                <LogOut className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                <span>Log Out from ResumeX</span>
              </button>
              <p className="text-[10px] text-center text-slate-400 pt-1">
                ResumeX v2.4 · Smart ATS Matcher & Career Upskilling
              </p>
            </div>
          </div>
        </div>
      )}


      {/* ======================================================== */}
      {/* 3. FAVORITE SAVED JOBS (FAV JOBS) MODAL                   */}
      {/* ======================================================== */}
      {activeModal === 'favJobs' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setActiveModal(null)}
          />

          <div className="relative w-full max-w-3xl bg-slate-900 border border-amber-500/40 rounded-2xl shadow-2xl p-6 sm:p-7 z-10 max-h-[90vh] overflow-y-auto space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-amber-500/15 text-amber-400 border border-amber-500/30 rounded-xl">
                  <Bookmark className="w-6 h-6 fill-amber-400/40 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white">
                    Favorite Saved Jobs ({favoriteJobs.length})
                  </h3>
                  <p className="text-xs text-slate-400">
                    Your bookmarked jobs to apply for later on LinkedIn.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {favoriteJobs.length === 0 ? (
              <div className="text-center py-12 px-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
                <div className="w-12 h-12 mx-auto rounded-full bg-slate-800 flex items-center justify-center text-slate-500">
                  <Bookmark className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-white text-sm">No Favorite Jobs Saved Yet</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Job openings wale section me bookmark icon par click karke aap apni pasandida jobs ko yahan save kar sakte hain.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    setActiveTab('jobs');
                    setTimeout(() => {
                      resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Browse Active LinkedIn Jobs</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                  <span>Saved to your browser storage</span>
                  <button
                    type="button"
                    onClick={() => {
                      saveFavoriteJobs([]);
                      setFavoriteJobs([]);
                    }}
                    className="text-rose-400 hover:text-rose-300 font-semibold text-[11px] underline cursor-pointer"
                  >
                    Clear All Saved
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {favoriteJobs.map((job) => (
                    <div
                      key={job.id}
                      className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-amber-500/40 transition-all flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[11px] font-semibold text-slate-400">
                            {job.company}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleFavJob(job)}
                            className="p-1 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded transition-all cursor-pointer"
                            title="Remove from favorites"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <h5 className="font-bold text-sm text-white line-clamp-1">
                          {job.title}
                        </h5>

                        <div className="space-y-1 text-xs text-slate-400">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                            <span>{job.location}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <TrendingUp className="w-3 h-3 text-slate-500 shrink-0" />
                            <span>Exp: {job.experience} · {job.salary}</span>
                          </div>
                        </div>

                        {job.keySkills && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {job.keySkills.slice(0, 3).map((sk: string, idx: number) => (
                              <span
                                key={idx}
                                className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-sky-300 border border-slate-800"
                              >
                                {sk}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="pt-2 border-t border-slate-900 flex items-center justify-between">
                        <span className="text-[10px] text-slate-500">
                          Saved for later
                        </span>
                        <a
                          href={job.applyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 bg-[#0a66c2] hover:bg-[#004182] text-white rounded-lg text-xs font-bold flex items-center gap-1 transition-all"
                        >
                          <span>Apply on LinkedIn</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

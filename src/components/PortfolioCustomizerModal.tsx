import React, { useState } from 'react';
import {
  X,
  SlidersHorizontal,
  User,
  PlusCircle,
  RotateCcw,
  Check,
  FolderKanban,
  Briefcase,
  BookOpen,
  Github,
} from 'lucide-react';
import { UserProfile, Project, ExperienceItem, BlogPost, ProjectCategory } from '../types';

interface PortfolioCustomizerModalProps {
  profile: UserProfile;
  darkMode: boolean;
  onClose: () => void;
  onSaveProfile: (profile: UserProfile) => void;
  onAddProject: (project: Project) => void;
  onAddExperience: (item: ExperienceItem) => void;
  onAddBlogPost: (post: BlogPost) => void;
  onResetData: () => void;
  onOpenGitHub?: () => void;
  isGitHubConnected?: boolean;
  gitHubUsername?: string;
}

export const PortfolioCustomizerModal: React.FC<PortfolioCustomizerModalProps> = ({
  profile,
  darkMode,
  onClose,
  onSaveProfile,
  onAddProject,
  onAddExperience,
  onAddBlogPost,
  onResetData,
  onOpenGitHub,
  isGitHubConnected,
  gitHubUsername,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'add-project' | 'add-exp' | 'add-blog'>('profile');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [profileForm, setProfileForm] = useState<UserProfile>({ ...profile });

  const [projForm, setProjForm] = useState({
    title: '',
    subtitle: '',
    category: 'Creative AI & Tools' as Exclude<ProjectCategory, 'All'>,
    thumbnail: '/src/assets/images/proj_langgraph_1796752522454.jpg',
    description: '',
    tags: 'Python, LangGraph, FastAPI, Qdrant',
    client: '',
    role: 'AI Engineer',
    year: 2026,
    liveUrl: '',
    githubUrl: '',
  });

  const [expForm, setExpForm] = useState({
    role: '',
    company: '',
    location: 'Remote',
    period: '2026 - Present',
    type: 'Full-time' as const,
    category: 'Engineering' as const,
    summary: '',
    achievements: 'Architected multi-agent workflow\nImproved retrieval recall by 30%',
    technologies: 'Python, LangGraph, Qdrant, FastAPI',
  });

  const [blogForm, setBlogForm] = useState({
    title: '',
    excerpt: '',
    content: '# New Engineering Note\n\nWrite your technical deep dive here...',
    category: 'Agentic AI',
    coverImage: '/src/assets/images/blog_oppora_qwen_1796752524093.jpg',
    tags: 'LLM, RAG, Python',
    readTime: '6 min read',
  });

  const showSavedBadge = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleSaveProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(profileForm);
    showSavedBadge();
  };

  const handleAddProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projForm.title.trim()) return;

    const newProject: Project = {
      id: `proj-user-${Date.now()}`,
      title: projForm.title.trim(),
      subtitle: projForm.subtitle.trim() || 'Custom AI Engineering Project',
      category: projForm.category,
      featured: true,
      thumbnail: projForm.thumbnail.trim(),
      images: [projForm.thumbnail.trim()],
      description: projForm.description.trim() || 'A custom project created in portfolio editor.',
      longDescription: projForm.description.trim(),
      tags: projForm.tags.split(',').map((t) => t.trim()).filter(Boolean),
      metrics: [{ label: 'Production Reliability', value: '99.9%' }],
      client: projForm.client.trim() || 'Engineering Project',
      role: projForm.role,
      duration: '3 Months',
      year: projForm.year,
      liveUrl: projForm.liveUrl.trim() || undefined,
      githubUrl: projForm.githubUrl.trim() || undefined,
      highlights: ['Custom project created via live customizer.'],
    };

    onAddProject(newProject);
    showSavedBadge();
    setProjForm({ ...projForm, title: '', description: '' });
  };

  const handleAddExperienceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expForm.role.trim() || !expForm.company.trim()) return;

    const newExp: ExperienceItem = {
      id: `exp-user-${Date.now()}`,
      role: expForm.role.trim(),
      company: expForm.company.trim(),
      location: expForm.location,
      period: expForm.period,
      isCurrent: expForm.period.toLowerCase().includes('present'),
      type: expForm.type,
      category: expForm.category,
      summary: expForm.summary.trim() || 'Delivered production AI engineering initiatives.',
      achievements: expForm.achievements.split('\n').map((a) => a.trim()).filter(Boolean),
      technologies: expForm.technologies.split(',').map((t) => t.trim()).filter(Boolean),
    };

    onAddExperience(newExp);
    showSavedBadge();
    setExpForm({ ...expForm, role: '', company: '', summary: '' });
  };

  const handleAddBlogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogForm.title.trim()) return;

    const newPost: BlogPost = {
      id: `post-user-${Date.now()}`,
      title: blogForm.title.trim(),
      slug: blogForm.title.toLowerCase().replace(/\s+/g, '-'),
      excerpt: blogForm.excerpt.trim() || 'Engineering insights and production architecture notes.',
      content: blogForm.content,
      coverImage: blogForm.coverImage.trim(),
      category: blogForm.category,
      tags: blogForm.tags.split(',').map((t) => t.trim()).filter(Boolean),
      publishDate: new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
      readTime: blogForm.readTime,
      author: {
        name: profileForm.name,
        avatar: profileForm.avatar,
        role: profileForm.title,
      },
      likes: 12,
      featured: true,
    };

    onAddBlogPost(newPost);
    showSavedBadge();
    setBlogForm({ ...blogForm, title: '', excerpt: '' });
  };

  const fieldClass = `w-full px-3.5 py-2.5 rounded-md text-sm border focus:outline-none transition-colors ${
    darkMode
      ? 'bg-[#0B0C0E] border-zinc-800 text-zinc-100 placeholder-zinc-500 focus:border-[#60A5FA]'
      : 'bg-white border-zinc-300 text-[#111113] placeholder-zinc-400 focus:border-[#1D4ED8]'
  }`;

  const primaryBtn = darkMode
    ? 'bg-zinc-100 hover:bg-white text-[#111113]'
    : 'bg-[#111113] hover:bg-zinc-800 text-white';

  return (
    <div
      id="customizer-modal-backdrop"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="customizer-modal-content"
        className={`glass-modal relative w-full max-w-3xl rounded-2xl overflow-hidden my-8 transition-colors ${
          darkMode ? 'text-zinc-100' : 'text-[#0F1117]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div
          className={`px-6 py-4 border-b flex items-center justify-between gap-4 ${
            darkMode
              ? 'border-white/[0.08] bg-white/[0.02]'
              : 'border-slate-900/[0.08] bg-white/40'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-4 h-4 text-slate-500 dark:text-zinc-400" />
            <h2 className="font-serif-editorial text-lg font-medium tracking-tight">
              Edit Portfolio Content
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            {saveSuccess && (
              <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 flex items-center gap-1 animate-fadeIn">
                <Check className="w-3.5 h-3.5" />
                Saved
              </span>
            )}
            <button
              onClick={onResetData}
              id="btn-reset-demo-data"
              className="text-xs font-medium px-3 py-1.5 rounded-md border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 flex items-center gap-1.5 transition-colors"
              title="Restore default portfolio content"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
            <button
              onClick={onClose}
              id="btn-close-customizer"
              className={`p-2 rounded-md border transition-colors ${
                darkMode
                  ? 'bg-[#121417] border-zinc-800 text-zinc-400 hover:text-zinc-100'
                  : 'bg-white border-zinc-200 text-zinc-600 hover:text-[#111113]'
              }`}
              aria-label="Close customizer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div
          className={`flex border-b overflow-x-auto ${
            darkMode
              ? 'border-zinc-800 bg-[#0B0C0E]/60'
              : 'border-zinc-200 bg-[#FAFAFA]'
          }`}
        >
          {[
            { id: 'profile' as const, label: 'Profile', icon: User, domId: 'tab-edit-profile' },
            { id: 'add-project' as const, label: 'Add Project', icon: FolderKanban, domId: 'tab-add-project' },
            { id: 'add-exp' as const, label: 'Add Experience', icon: Briefcase, domId: 'tab-add-exp' },
            { id: 'add-blog' as const, label: 'Publish Note', icon: BookOpen, domId: 'tab-add-blog' },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                id={tab.domId}
                className={`px-5 py-3 text-xs font-medium flex items-center gap-2 border-b-2 whitespace-nowrap transition-colors ${
                  active
                    ? darkMode
                      ? 'border-[#60A5FA] text-zinc-100 bg-[#121417]'
                      : 'border-[#111113] text-[#111113] bg-white'
                    : 'border-transparent text-zinc-500 hover:text-[#111113] dark:hover:text-zinc-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
          {onOpenGitHub && (
            <button
              onClick={() => {
                onClose();
                onOpenGitHub();
              }}
              id="tab-open-github"
              className="px-5 py-3 text-xs font-medium flex items-center gap-2 border-b-2 border-transparent text-zinc-500 hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] whitespace-nowrap transition-colors"
            >
              <Github className="w-3.5 h-3.5" />
              <span>GitHub Sync {isGitHubConnected ? `(@${gitHubUsername})` : ''}</span>
            </button>
          )}
        </div>

        {/* Modal Scroll Content Body */}
        <div className="p-6 sm:p-8 max-h-[65vh] overflow-y-auto">
          {/* TAB 1: Edit Profile */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfileSubmit} className="space-y-4">
              {onOpenGitHub && (
                <div
                  className={`p-4 rounded-lg border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                    darkMode
                      ? 'bg-[#0B0C0E] border-zinc-800'
                      : 'bg-zinc-50 border-zinc-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Github className="w-5 h-5 text-zinc-600 dark:text-zinc-400 shrink-0" />
                    <div>
                      <h4 className="text-xs font-semibold flex items-center gap-2">
                        GitHub Profile &amp; Repositories
                        {isGitHubConnected && (
                          <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                            · Connected
                          </span>
                        )}
                      </h4>
                      <p
                        className={`text-xs ${
                          darkMode ? 'text-zinc-400' : 'text-zinc-500'
                        }`}
                      >
                        {isGitHubConnected
                          ? `Connected as @${gitHubUsername}. Sync bio, avatar & import projects.`
                          : 'Connect your GitHub profile to showcase real repositories and live stats.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenGitHub();
                    }}
                    className={`shrink-0 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${primaryBtn}`}
                  >
                    {isGitHubConnected ? 'Manage GitHub' : 'Connect GitHub'}
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                    Title / Profession
                  </label>
                  <input
                    type="text"
                    value={profileForm.title}
                    onChange={(e) => setProfileForm({ ...profileForm, title: e.target.value })}
                    className={fieldClass}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                  Bio / Introduction
                </label>
                <textarea
                  rows={3}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  className={fieldClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                    Email
                  </label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                    Location
                  </label>
                  <input
                    type="text"
                    value={profileForm.location}
                    onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                    className={fieldClass}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                  Avatar Image URL
                </label>
                <input
                  type="text"
                  value={profileForm.avatar}
                  onChange={(e) => setProfileForm({ ...profileForm, avatar: e.target.value })}
                  className={fieldClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={profileForm.socialLinks.linkedin || ''}
                    placeholder="https://www.linkedin.com/in/..."
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        socialLinks: { ...profileForm.socialLinks, linkedin: e.target.value },
                      })
                    }
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                    GitHub URL
                  </label>
                  <input
                    type="url"
                    value={profileForm.socialLinks.github || ''}
                    placeholder="https://github.com/..."
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        socialLinks: { ...profileForm.socialLinks, github: e.target.value },
                      })
                    }
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                    X (Twitter) URL
                  </label>
                  <input
                    type="url"
                    value={profileForm.socialLinks.twitter || ''}
                    placeholder="https://x.com/..."
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        socialLinks: { ...profileForm.socialLinks, twitter: e.target.value },
                      })
                    }
                    className={fieldClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                    Experience (Yrs)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={profileForm.stats.yearsExperience}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        stats: {
                          ...profileForm.stats,
                          yearsExperience: parseInt(e.target.value) || 0,
                        },
                      })
                    }
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                    Projects Built
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={profileForm.stats.completedProjects}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        stats: {
                          ...profileForm.stats,
                          completedProjects: parseInt(e.target.value) || 0,
                        },
                      })
                    }
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                    Certifications
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={profileForm.stats.certifications || 3}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        stats: {
                          ...profileForm.stats,
                          certifications: parseInt(e.target.value) || 0,
                        },
                      })
                    }
                    className={fieldClass}
                  />
                </div>
              </div>

              <button
                type="submit"
                className={`w-full py-2.5 rounded-md font-medium text-xs transition-colors ${primaryBtn}`}
              >
                Save Profile Changes
              </button>
            </form>
          )}

          {/* TAB 2: Add Project */}
          {activeTab === 'add-project' && (
            <form onSubmit={handleAddProjectSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                    Project Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Autonomous RAG Copilot"
                    value={projForm.title}
                    onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                    Category
                  </label>
                  <select
                    value={projForm.category}
                    onChange={(e) =>
                      setProjForm({ ...projForm, category: e.target.value as any })
                    }
                    className={fieldClass}
                  >
                    <option value="Creative AI & Tools">Creative AI &amp; Tools</option>
                    <option value="Full Stack Web">Full Stack Web</option>
                    <option value="UI/UX & Design">UI/UX &amp; Design</option>
                    <option value="Mobile Apps">Mobile Apps</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                  Subtitle / Tagline
                </label>
                <input
                  type="text"
                  placeholder="e.g. Multi-Agent Workflow Orchestrator"
                  value={projForm.subtitle}
                  onChange={(e) => setProjForm({ ...projForm, subtitle: e.target.value })}
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Brief summary of the project..."
                  value={projForm.description}
                  onChange={(e) =>
                    setProjForm({ ...projForm, description: e.target.value })
                  }
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="Python, LangGraph, FastAPI, Qdrant"
                  value={projForm.tags}
                  onChange={(e) => setProjForm({ ...projForm, tags: e.target.value })}
                  className={fieldClass}
                />
              </div>

              <button
                type="submit"
                className={`w-full py-2.5 rounded-md font-medium text-xs transition-colors flex items-center justify-center gap-2 ${primaryBtn}`}
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Project to Gallery</span>
              </button>
            </form>
          )}

          {/* TAB 3: Add Experience */}
          {activeTab === 'add-exp' && (
            <form onSubmit={handleAddExperienceSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                    Role Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior AI Engineer"
                    value={expForm.role}
                    onChange={(e) => setExpForm({ ...expForm, role: e.target.value })}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                    Company
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Petabytz Technologies"
                    value={expForm.company}
                    onChange={(e) => setExpForm({ ...expForm, company: e.target.value })}
                    className={fieldClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                    Period
                  </label>
                  <input
                    type="text"
                    placeholder="2026 - Present"
                    value={expForm.period}
                    onChange={(e) => setExpForm({ ...expForm, period: e.target.value })}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                    Category
                  </label>
                  <select
                    value={expForm.category}
                    onChange={(e) =>
                      setExpForm({ ...expForm, category: e.target.value as any })
                    }
                    className={fieldClass}
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Design & Strategy">Design &amp; Strategy</option>
                    <option value="Leadership">Leadership</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                  Summary
                </label>
                <textarea
                  rows={2}
                  placeholder="High-level role overview..."
                  value={expForm.summary}
                  onChange={(e) => setExpForm({ ...expForm, summary: e.target.value })}
                  className={fieldClass}
                />
              </div>

              <button
                type="submit"
                className={`w-full py-2.5 rounded-md font-medium text-xs transition-colors flex items-center justify-center gap-2 ${primaryBtn}`}
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Experience Entry</span>
              </button>
            </form>
          )}

          {/* TAB 4: Publish Article */}
          {activeTab === 'add-blog' && (
            <form onSubmit={handleAddBlogSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                  Article Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Evaluating Production RAG Groundedness"
                  value={blogForm.title}
                  onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                  className={fieldClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                    Category
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Agentic AI or LLM Fine-Tuning"
                    value={blogForm.category}
                    onChange={(e) =>
                      setBlogForm({ ...blogForm, category: e.target.value })
                    }
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                    Read Time
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 6 min read"
                    value={blogForm.readTime}
                    onChange={(e) =>
                      setBlogForm({ ...blogForm, readTime: e.target.value })
                    }
                    className={fieldClass}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                  Excerpt
                </label>
                <textarea
                  rows={2}
                  placeholder="Short summary of the article..."
                  value={blogForm.excerpt}
                  onChange={(e) =>
                    setBlogForm({ ...blogForm, excerpt: e.target.value })
                  }
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="text-xs font-mono font-semibold uppercase tracking-wider block mb-1 text-neutral-500">
                  Content (Markdown Format)
                </label>
                <textarea
                  rows={5}
                  value={blogForm.content}
                  onChange={(e) =>
                    setBlogForm({ ...blogForm, content: e.target.value })
                  }
                  className={`${fieldClass} font-mono`}
                />
              </div>

              <button
                type="submit"
                className={`w-full py-2.5 rounded-md font-medium text-xs transition-colors flex items-center justify-center gap-2 ${primaryBtn}`}
              >
                <PlusCircle className="w-4 h-4" />
                <span>Publish Note</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import {
  X,
  Github,
  Check,
  ExternalLink,
  Star,
  GitFork,
  RefreshCw,
  Unlink,
  FolderPlus,
  Search,
  CheckCircle2,
  AlertCircle,
  Key,
  ShieldCheck,
  UserCheck,
  UploadCloud,
  GitCommit,
  Terminal,
  Copy,
  Download,
  ArrowUpRight,
} from 'lucide-react';
import {
  GitHubConnectionState,
  Project,
  UserProfile,
} from '../types';
import {
  fetchGitHubUser,
  fetchGitHubRepos,
  convertGitHubRepoToProject,
  syncGitHubToUserProfile,
  saveGitHubConnection,
  clearGitHubConnection,
} from '../services/githubService';

interface GitHubConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  darkMode: boolean;
  profile: UserProfile;
  onUpdateProfile: (newProfile: UserProfile) => void;
  onImportProjects: (newProjects: Project[]) => void;
  gitHubState: GitHubConnectionState;
  setGitHubState: React.Dispatch<React.SetStateAction<GitHubConnectionState>>;
}

export const GitHubConnectModal: React.FC<GitHubConnectModalProps> = ({
  isOpen,
  onClose,
  darkMode,
  profile,
  onUpdateProfile,
  onImportProjects,
  gitHubState,
  setGitHubState,
}) => {
  if (!isOpen) return null;

  const [modalTab, setModalTab] = useState<'push' | 'sync'>('push');

  const [pushToken, setPushToken] = useState('');
  const [commitMsg, setCommitMsg] = useState(
    'feat: complete modern AI & Full-Stack engineer portfolio for Ranjith Junnu'
  );
  const [pushing, setPushing] = useState(false);
  const [pushSuccess, setPushSuccess] = useState(false);
  const [pushOutput, setPushOutput] = useState('');
  const [copiedCommands, setCopiedCommands] = useState(false);
  const [gitStatus, setGitStatus] = useState<{
    status: string;
    lastCommit: string;
    branch: string;
    repoUrl: string;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<'username' | 'oauth' | 'token'>('username');
  const [usernameInput, setUsernameInput] = useState(gitHubState.username || '');
  const [tokenInput, setTokenInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [selectedRepoIds, setSelectedRepoIds] = useState<number[]>([]);
  const [repoSearch, setRepoSearch] = useState('');
  const [oauthChecking, setOAuthChecking] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetch('/api/git/status')
        .then((r) => r.json())
        .then((data) => {
          if (data && !data.error) setGitStatus(data);
        })
        .catch(() => {});
    }
  }, [isOpen]);

  useEffect(() => {
    if (gitHubState.repos.length > 0 && selectedRepoIds.length === 0) {
      setSelectedRepoIds(gitHubState.repos.slice(0, 4).map((r) => r.id));
    }
  }, [gitHubState.repos]);

  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      const origin = event.origin;
      if (
        !origin.endsWith('.run.app') &&
        !origin.includes('localhost') &&
        !origin.includes('127.0.0.1')
      ) {
        return;
      }

      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        const { username, token } = event.data;
        setSuccessMessage('GitHub OAuth authorization successful!');
        if (username) {
          await connectWithUsername(username, token, 'oauth');
        } else if (token) {
          try {
            setLoading(true);
            const res = await fetch('https://api.github.com/user', {
              headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/vnd.github.v3+json',
              },
            });
            if (res.ok) {
              const u = await res.json();
              await connectWithUsername(u.login, token, 'oauth');
            }
          } catch (err: any) {
            setErrorMessage(err.message || 'Failed to fetch user with OAuth token');
          } finally {
            setLoading(false);
          }
        }
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        setErrorMessage(event.data.error || 'GitHub OAuth failed');
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleConnectUsername = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!usernameInput.trim()) {
      setErrorMessage('Please enter a GitHub username');
      return;
    }
    await connectWithUsername(usernameInput.trim(), undefined, 'username');
  };

  const handleConnectToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) {
      setErrorMessage('Please enter a Personal Access Token');
      return;
    }
    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch('https://api.github.com/user', {
        headers: {
          Authorization: `Bearer ${tokenInput.trim()}`,
          Accept: 'application/vnd.github.v3+json',
        },
      });
      if (!res.ok) {
        throw new Error('Invalid GitHub token or expired.');
      }
      const u = await res.json();
      await connectWithUsername(u.login, tokenInput.trim(), 'token');
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to authenticate token');
    } finally {
      setLoading(false);
    }
  };

  const connectWithUsername = async (
    targetUser: string,
    token?: string,
    method: 'username' | 'oauth' | 'token' = 'username'
  ) => {
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const user = await fetchGitHubUser(targetUser, token);
      const repos = await fetchGitHubRepos(targetUser, token);

      const newState: GitHubConnectionState = {
        isConnected: true,
        username: user.login,
        user,
        repos,
        lastSyncedAt: new Date().toISOString(),
        authMethod: method,
      };

      setGitHubState(newState);
      saveGitHubConnection(newState);
      setSelectedRepoIds(repos.slice(0, 4).map((r) => r.id));
      setSuccessMessage(
        `Successfully connected to GitHub as @${user.login}! Found ${repos.length} repositories.`
      );
    } catch (err: any) {
      setErrorMessage(
        err.message || 'Failed to connect to GitHub. Please check username or token.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStartOAuth = async () => {
    setOAuthChecking(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/auth/github/url');
      const data = await res.json();

      if (!data.configured || !data.url) {
        setErrorMessage(
          'GitHub OAuth Client ID is not configured on the server yet. You can connect instantly above with your GitHub username without needing any API keys!'
        );
        setActiveTab('username');
        setOAuthChecking(false);
        return;
      }

      const authWindow = window.open(
        data.url,
        'github_oauth_popup',
        'width=600,height=700,status=no,toolbar=no,menubar=no'
      );

      if (!authWindow) {
        setErrorMessage(
          'Popup was blocked by your browser. Please allow popups for this site to complete GitHub connection.'
        );
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to initiate OAuth flow');
    } finally {
      setOAuthChecking(false);
    }
  };

  const handleDisconnect = () => {
    clearGitHubConnection();
    setGitHubState({
      isConnected: false,
      username: '',
      user: null,
      repos: [],
      authMethod: 'username',
    });
    setSelectedRepoIds([]);
    setSuccessMessage('Disconnected from GitHub.');
  };

  const handleSyncProfile = () => {
    if (!gitHubState.user) return;
    const updated = syncGitHubToUserProfile(profile, gitHubState.user);
    onUpdateProfile(updated);
    setSuccessMessage(
      'Portfolio profile, avatar, bio, and social links synchronized with GitHub!'
    );
  };

  const handleImportSelected = () => {
    if (!gitHubState.user || selectedRepoIds.length === 0) return;

    const reposToImport = gitHubState.repos.filter((r) =>
      selectedRepoIds.includes(r.id)
    );
    const convertedProjects = reposToImport.map((repo) =>
      convertGitHubRepoToProject(repo, gitHubState.user!)
    );

    onImportProjects(convertedProjects);
    setSuccessMessage(
      `Successfully imported ${convertedProjects.length} GitHub repositories into your Project Gallery!`
    );
  };

  const toggleRepoSelection = (id: number) => {
    if (selectedRepoIds.includes(id)) {
      setSelectedRepoIds(selectedRepoIds.filter((i) => i !== id));
    } else {
      setSelectedRepoIds([...selectedRepoIds, id]);
    }
  };

  const selectAllRepos = () => {
    setSelectedRepoIds(gitHubState.repos.map((r) => r.id));
  };

  const deselectAllRepos = () => {
    setSelectedRepoIds([]);
  };

  const filteredRepos = gitHubState.repos.filter((r) => {
    const q = repoSearch.toLowerCase();
    return (
      r.name.toLowerCase().includes(q) ||
      (r.description && r.description.toLowerCase().includes(q))
    );
  });

  const handlePushCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pushToken.trim()) {
      setErrorMessage(
        'Please enter your GitHub Personal Access Token (classic with repo scope or fine-grained) to authorize the push.'
      );
      return;
    }
    setPushing(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const res = await fetch('/api/git/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: pushToken.trim(),
          commitMessage: commitMsg.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to push to GitHub repository.');
      }
      setPushSuccess(true);
      setPushOutput(data.output || '');
      setSuccessMessage(
        'Successfully pushed all portfolio code to https://github.com/ranjithjunnu09/Ranjith_Portfolio!'
      );

      const statusRes = await fetch('/api/git/status');
      const statusData = await statusRes.json();
      if (statusData && !statusData.error) setGitStatus(statusData);
    } catch (err: any) {
      setErrorMessage(
        err.message ||
          'Push failed. Please check that your token has write (repo) access and try again.'
      );
    } finally {
      setPushing(false);
    }
  };

  const handleCopyTerminalCommands = () => {
    const commands = `git remote set-url origin https://github.com/ranjithjunnu09/Ranjith_Portfolio.git\ngit branch -M main\ngit push -u origin main`;
    navigator.clipboard.writeText(commands);
    setCopiedCommands(true);
    setTimeout(() => setCopiedCommands(false), 2500);
  };

  const primaryBtn = darkMode
    ? 'bg-zinc-100 hover:bg-white text-[#111113]'
    : 'bg-[#111113] hover:bg-zinc-800 text-white';

  const inputClass = `w-full px-3.5 py-2.5 rounded-md text-sm border font-mono transition-colors focus:outline-none ${
    darkMode
      ? 'bg-[#0B0C0E] border-zinc-800 text-zinc-100 placeholder-zinc-500 focus:border-[#60A5FA]'
      : 'bg-white border-zinc-300 text-[#111113] placeholder-zinc-400 focus:border-[#1D4ED8]'
  }`;

  return (
    <div
      id="github-connect-backdrop"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="github-connect-modal"
        className={`glass-modal relative w-full max-w-2xl rounded-2xl overflow-hidden my-8 transition-colors ${
          darkMode ? 'text-zinc-100' : 'text-[#0F1117]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          className={`px-6 py-4 border-b flex items-center justify-between gap-4 ${
            darkMode
              ? 'border-white/[0.08] bg-white/[0.02]'
              : 'border-slate-900/[0.08] bg-white/40'
          }`}
        >
          <div className="flex items-center gap-3">
            <Github className="w-5 h-5 text-slate-600 dark:text-zinc-400 shrink-0" />
            <div>
              <h2 className="font-serif-editorial text-lg font-medium tracking-tight flex items-center gap-2">
                GitHub Sync
                {gitHubState.isConnected && (
                  <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
                    · Connected
                  </span>
                )}
              </h2>
              <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                Push portfolio source code or import public repositories
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`p-2 rounded-md border transition-colors ${
              darkMode
                ? 'bg-[#121417] border-zinc-800 text-zinc-400 hover:text-zinc-100'
                : 'bg-white border-zinc-200 text-zinc-600 hover:text-[#111113]'
            }`}
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Mode Toggle: Push to GitHub Repo vs Sync Repos */}
        <div className="px-6 pt-5 pb-1">
          <div
            className={`flex rounded-md p-1 border ${
              darkMode
                ? 'bg-[#0B0C0E] border-zinc-800'
                : 'bg-zinc-100 border-zinc-200'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setModalTab('push');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`flex-1 py-2 px-3 rounded text-xs font-medium transition-colors flex items-center justify-center gap-2 ${
                modalTab === 'push'
                  ? darkMode
                    ? 'bg-zinc-100 text-[#111113]'
                    : 'bg-[#111113] text-white'
                  : 'text-zinc-500 hover:text-[#111113] dark:hover:text-zinc-200'
              }`}
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Push Code</span>
              <span className="text-[11px] font-mono opacity-75">
                (main)
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setModalTab('sync');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`flex-1 py-2 px-3 rounded text-xs font-medium transition-colors flex items-center justify-center gap-2 ${
                modalTab === 'sync'
                  ? darkMode
                    ? 'bg-zinc-100 text-[#111113]'
                    : 'bg-[#111113] text-white'
                  : 'text-zinc-500 hover:text-[#111113] dark:hover:text-zinc-200'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync &amp; Import Repos</span>
            </button>
          </div>
        </div>

        {/* Status Alerts */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3.5 rounded-md bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
            <div className="flex-1">{errorMessage}</div>
            <button onClick={() => setErrorMessage(null)} className="hover:opacity-75">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {successMessage && (
          <div className="mx-6 mt-4 p-3.5 rounded-md bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-xs flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1">{successMessage}</div>
            <button onClick={() => setSuccessMessage(null)} className="hover:opacity-75">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="p-6 space-y-6">
          {/* TAB 1: PUSH CODE TO GITHUB REPO */}
          {modalTab === 'push' && (
            <div className="space-y-6">
              {/* Target Repository Info Card */}
              <div
                className={`p-5 rounded-lg border transition-colors ${
                  darkMode
                    ? 'bg-[#0B0C0E] border-zinc-800'
                    : 'bg-zinc-50 border-zinc-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <GitCommit className="w-5 h-5 text-zinc-500 dark:text-zinc-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          Target Repository · main
                        </span>
                      </div>
                      <h3 className="font-semibold text-sm sm:text-base mt-0.5 font-mono">
                        ranjithjunnu09/Ranjith_Portfolio
                      </h3>
                      <p
                        className={`text-xs mt-0.5 ${
                          darkMode ? 'text-zinc-400' : 'text-zinc-500'
                        }`}
                      >
                        All portfolio source code, components, styles, and configs staged and ready.
                      </p>
                    </div>
                  </div>

                  <a
                    href="https://github.com/ranjithjunnu09/Ranjith_Portfolio"
                    target="_blank"
                    rel="noreferrer"
                    className={`shrink-0 px-3 py-1.5 rounded-md border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                      darkMode
                        ? 'border-zinc-700 text-zinc-200 hover:border-zinc-500'
                        : 'border-zinc-300 text-[#111113] hover:bg-zinc-100'
                    }`}
                  >
                    <span>View on GitHub</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                {gitStatus && (
                  <div
                    className={`mt-4 pt-3.5 border-t flex flex-wrap items-center justify-between gap-2 text-xs ${
                      darkMode ? 'border-zinc-800' : 'border-zinc-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
                      <span>
                        Last local commit:{' '}
                        <strong>{gitStatus.lastCommit || 'feat: complete modern portfolio'}</strong>
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                      Branch: {gitStatus.branch || 'main'}
                    </span>
                  </div>
                )}
              </div>

              {/* Direct Push Form */}
              <form onSubmit={handlePushCode} className="space-y-4">
                <div
                  className={`p-4 rounded-lg border text-xs leading-relaxed ${
                    darkMode
                      ? 'bg-[#0B0C0E] border-zinc-800 text-zinc-300'
                      : 'bg-zinc-50 border-zinc-200 text-zinc-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
                    <span className="font-semibold text-[#111113] dark:text-zinc-100 flex items-center gap-1.5">
                      <Key className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                      GitHub Personal Access Token (PAT)
                    </span>
                    <a
                      href="https://github.com/settings/tokens/new?scopes=repo&description=Ranjith_Portfolio_Push"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#1D4ED8] dark:text-[#60A5FA] hover:underline flex items-center gap-1 font-medium text-[11px]"
                    >
                      Generate token on GitHub (repo scope)
                      <ArrowUpRight className="w-3 h-3" />
                    </a>
                  </div>
                  Enter a GitHub Personal Access Token with the <strong>repo</strong> scope enabled so the server can authenticate and push the entire codebase to your repository.
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-1.5">
                    Personal Access Token
                  </label>
                  <input
                    type="password"
                    value={pushToken}
                    onChange={(e) => setPushToken(e.target.value)}
                    placeholder="ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-1.5">
                    Commit Message
                  </label>
                  <input
                    type="text"
                    value={commitMsg}
                    onChange={(e) => setCommitMsg(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  disabled={pushing || !pushToken.trim()}
                  className={`w-full py-2.5 px-4 rounded-md text-xs font-medium disabled:opacity-50 transition-colors flex items-center justify-center gap-2 ${primaryBtn}`}
                >
                  {pushing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Pushing code to GitHub repository...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-4 h-4" />
                      <span>Push Code to GitHub (ranjithjunnu09/Ranjith_Portfolio)</span>
                    </>
                  )}
                </button>
              </form>

              {/* Push Success Box */}
              {pushSuccess && (
                <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 space-y-3">
                  <div className="flex items-center gap-2 font-semibold text-sm text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="w-4 h-4" />
                    Code pushed to GitHub
                  </div>
                  <p className="text-xs text-zinc-700 dark:text-zinc-300">
                    Your repository is now updated with the entire portfolio codebase, README, components, and server.
                  </p>
                  <div className="flex items-center gap-3 pt-1">
                    <a
                      href="https://github.com/ranjithjunnu09/Ranjith_Portfolio"
                      target="_blank"
                      rel="noreferrer"
                      className={`px-3.5 py-2 rounded-md text-xs font-medium flex items-center gap-1.5 ${primaryBtn}`}
                    >
                      <span>Open Repository on GitHub</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  {pushOutput && (
                    <pre className="text-[11px] font-mono p-2.5 rounded-md bg-[#0B0C0E] text-zinc-200 overflow-x-auto">
                      {pushOutput}
                    </pre>
                  )}
                </div>
              )}

              {/* Alternative: Terminal Commands & Download Archive */}
              <div
                className={`pt-4 border-t space-y-3 ${
                  darkMode ? 'border-zinc-800' : 'border-zinc-200'
                }`}
              >
                <span className="text-xs font-mono uppercase tracking-wider text-zinc-500 block">
                  Alternative Push &amp; Export Options
                </span>

                {/* Terminal Commands Card */}
                <div className="p-4 rounded-lg border bg-[#0B0C0E] border-zinc-800 text-zinc-100">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                      <Terminal className="w-4 h-4 text-[#60A5FA]" />
                      <span>Push from your local terminal</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyTerminalCommands}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-200 flex items-center gap-1.5 transition-colors border border-zinc-700"
                    >
                      {copiedCommands ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy Commands</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="text-[11px] font-mono text-zinc-300 whitespace-pre-wrap leading-relaxed select-all">
{`git remote set-url origin https://github.com/ranjithjunnu09/Ranjith_Portfolio.git
git branch -M main
git push -u origin main`}
                  </pre>
                </div>

                {/* Download Source Archive */}
                <div
                  className={`flex items-center justify-between gap-3 p-3.5 rounded-lg border ${
                    darkMode
                      ? 'border-zinc-800 bg-[#0B0C0E]'
                      : 'border-zinc-200 bg-zinc-50'
                  }`}
                >
                  <div className="text-xs">
                    <div className="font-semibold">Need a local backup?</div>
                    <div className="text-zinc-500 text-[11px]">
                      Download complete portfolio source code with README and configs.
                    </div>
                  </div>
                  <a
                    href="/api/git/download"
                    download="Ranjith_Portfolio.tar.gz"
                    className={`shrink-0 px-3.5 py-2 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${primaryBtn}`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download (.tar.gz)</span>
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SYNC & IMPORT REPOS */}
          {modalTab === 'sync' && (
            <>
              {gitHubState.isConnected && gitHubState.user ? (
                <div className="space-y-6">
                  <div
                    className={`p-5 rounded-lg border transition-colors ${
                      darkMode
                        ? 'bg-[#0B0C0E] border-zinc-800'
                        : 'bg-zinc-50 border-zinc-200'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <img
                          src={gitHubState.user.avatar_url}
                          alt={gitHubState.user.login}
                          className="w-12 h-12 rounded-md border border-zinc-200 dark:border-zinc-800 object-cover"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-sm">
                              {gitHubState.user.name || gitHubState.user.login}
                            </h3>
                            <a
                              href={gitHubState.user.html_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs text-[#1D4ED8] dark:text-[#60A5FA] hover:underline flex items-center gap-0.5"
                            >
                              @{gitHubState.user.login}
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                          <p
                            className={`text-xs line-clamp-1 mt-0.5 ${
                              darkMode ? 'text-zinc-400' : 'text-zinc-600'
                            }`}
                          >
                            {gitHubState.user.bio || 'GitHub Open Source Developer'}
                          </p>
                          <div className="flex items-center gap-3 mt-1.5 text-xs text-zinc-500 font-mono">
                            <span>
                              <strong>{gitHubState.user.public_repos}</strong> repos
                            </span>
                            <span>·</span>
                            <span>
                              <strong>{gitHubState.user.followers}</strong> followers
                            </span>
                            <span>·</span>
                            <span className="capitalize">{gitHubState.authMethod}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
                        <button
                          onClick={() =>
                            connectWithUsername(
                              gitHubState.username,
                              undefined,
                              gitHubState.authMethod
                            )
                          }
                          disabled={loading}
                          className={`px-2.5 py-1.5 rounded-md border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                            darkMode
                              ? 'hover:bg-zinc-900 border-zinc-700'
                              : 'hover:bg-zinc-100 border-zinc-300'
                          }`}
                          title="Re-sync data from GitHub"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
                          />
                          <span className="hidden sm:inline">Refresh</span>
                        </button>

                        <button
                          onClick={handleDisconnect}
                          className="px-2.5 py-1.5 rounded-md border border-rose-300 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-medium flex items-center gap-1.5 transition-colors"
                          title="Disconnect GitHub account"
                        >
                          <Unlink className="w-3.5 h-3.5" />
                          <span>Disconnect</span>
                        </button>
                      </div>
                    </div>

                    <div
                      className={`mt-4 pt-4 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                        darkMode ? 'border-zinc-800' : 'border-zinc-200'
                      }`}
                    >
                      <div className="text-xs text-zinc-600 dark:text-zinc-300">
                        Keep your portfolio headline, avatar photo, and social links up to date with your GitHub profile.
                      </div>
                      <button
                        onClick={handleSyncProfile}
                        className={`shrink-0 px-3.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${primaryBtn}`}
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Sync to Profile</span>
                      </button>
                    </div>
                  </div>

                  {/* Repositories section */}
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                      <div>
                        <h4 className="font-semibold text-sm">
                          Select Repositories to Import
                        </h4>
                        <p
                          className={`text-xs ${
                            darkMode ? 'text-zinc-400' : 'text-zinc-500'
                          }`}
                        >
                          Convert your open source projects into portfolio project entries.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 text-xs">
                        <button
                          onClick={selectAllRepos}
                          className="text-[#1D4ED8] dark:text-[#60A5FA] hover:underline font-medium"
                        >
                          Select all
                        </button>
                        <span className="text-zinc-400">|</span>
                        <button
                          onClick={deselectAllRepos}
                          className="text-zinc-500 hover:underline"
                        >
                          Deselect
                        </button>
                      </div>
                    </div>

                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                      <input
                        type="text"
                        value={repoSearch}
                        onChange={(e) => setRepoSearch(e.target.value)}
                        placeholder="Search your repositories..."
                        className={`w-full pl-9 pr-4 py-2 rounded-md text-xs border transition-colors focus:outline-none ${
                          darkMode
                            ? 'bg-[#0B0C0E] border-zinc-800 text-zinc-100 placeholder-zinc-500 focus:border-[#60A5FA]'
                            : 'bg-white border-zinc-300 text-[#111113] placeholder-zinc-400 focus:border-[#1D4ED8]'
                        }`}
                      />
                    </div>

                    <div
                      className={`max-h-60 overflow-y-auto space-y-2 p-2 rounded-lg border ${
                        darkMode
                          ? 'border-zinc-800 bg-[#0B0C0E]'
                          : 'border-zinc-200 bg-zinc-50'
                      }`}
                    >
                      {filteredRepos.length === 0 ? (
                        <div className="py-8 text-center text-xs text-zinc-400">
                          No repositories found matching your query.
                        </div>
                      ) : (
                        filteredRepos.map((repo) => {
                          const isSelected = selectedRepoIds.includes(repo.id);
                          return (
                            <div
                              key={repo.id}
                              onClick={() => toggleRepoSelection(repo.id)}
                              className={`p-3 rounded-md border text-xs cursor-pointer transition-colors flex items-start gap-3 ${
                                isSelected
                                  ? darkMode
                                    ? 'bg-[#60A5FA]/10 border-[#60A5FA]/60'
                                    : 'bg-[#1D4ED8]/5 border-[#1D4ED8]'
                                  : darkMode
                                  ? 'bg-[#121417] border-zinc-800 hover:border-zinc-700'
                                  : 'bg-white border-zinc-200 hover:border-zinc-300'
                              }`}
                            >
                              <div
                                className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                                  isSelected
                                    ? darkMode
                                      ? 'bg-[#60A5FA] border-[#60A5FA] text-[#0B0C0E]'
                                      : 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                                    : darkMode
                                    ? 'border-zinc-700 bg-[#0B0C0E]'
                                    : 'border-zinc-300 bg-white'
                                }`}
                              >
                                {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-semibold truncate font-mono">
                                    {repo.name}
                                  </span>
                                  <div className="flex items-center gap-2 shrink-0 text-[11px] text-zinc-500 font-mono">
                                    {repo.language && (
                                      <span>{repo.language}</span>
                                    )}
                                    <span className="flex items-center gap-0.5">
                                      <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                                      {repo.stargazers_count}
                                    </span>
                                    <span className="flex items-center gap-0.5">
                                      <GitFork className="w-3 h-3" />
                                      {repo.forks_count}
                                    </span>
                                  </div>
                                </div>
                                <p className="text-zinc-500 dark:text-zinc-400 line-clamp-1 text-[11px] mt-0.5">
                                  {repo.description || 'No description provided'}
                                </p>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    <button
                      onClick={handleImportSelected}
                      disabled={selectedRepoIds.length === 0}
                      className={`w-full py-2.5 px-4 rounded-md text-xs font-medium disabled:opacity-50 transition-colors flex items-center justify-center gap-2 ${primaryBtn}`}
                    >
                      <FolderPlus className="w-4 h-4" />
                      <span>Import Selected ({selectedRepoIds.length}) as Projects</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div
                    className={`flex rounded-md p-1 border ${
                      darkMode
                        ? 'bg-[#0B0C0E] border-zinc-800'
                        : 'bg-zinc-100 border-zinc-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveTab('username')}
                      className={`flex-1 py-2 text-xs font-medium rounded transition-colors flex items-center justify-center gap-1.5 ${
                        activeTab === 'username'
                          ? darkMode
                            ? 'bg-zinc-100 text-[#111113]'
                            : 'bg-[#111113] text-white'
                          : 'text-zinc-500 hover:text-[#111113] dark:hover:text-zinc-200'
                      }`}
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Username</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('oauth')}
                      className={`flex-1 py-2 text-xs font-medium rounded transition-colors flex items-center justify-center gap-1.5 ${
                        activeTab === 'oauth'
                          ? darkMode
                            ? 'bg-zinc-100 text-[#111113]'
                            : 'bg-[#111113] text-white'
                          : 'text-zinc-500 hover:text-[#111113] dark:hover:text-zinc-200'
                      }`}
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>OAuth 2.0</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('token')}
                      className={`flex-1 py-2 text-xs font-medium rounded transition-colors flex items-center justify-center gap-1.5 ${
                        activeTab === 'token'
                          ? darkMode
                            ? 'bg-zinc-100 text-[#111113]'
                            : 'bg-[#111113] text-white'
                          : 'text-zinc-500 hover:text-[#111113] dark:hover:text-zinc-200'
                      }`}
                    >
                      <Key className="w-3.5 h-3.5" />
                      <span>Access Token</span>
                    </button>
                  </div>

                  {activeTab === 'username' && (
                    <form onSubmit={handleConnectUsername} className="space-y-4">
                      <div
                        className={`p-4 rounded-lg border text-xs leading-relaxed ${
                          darkMode
                            ? 'bg-[#0B0C0E] border-zinc-800 text-zinc-300'
                            : 'bg-zinc-50 border-zinc-200 text-zinc-600'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-semibold text-[#111113] dark:text-zinc-100 mb-1">
                          <UserCheck className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                          Public Username Connection
                        </div>
                        Enter your GitHub username to fetch your public repositories, avatar, biography, and star metrics directly into your portfolio.
                      </div>

                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-1.5">
                          GitHub Username
                        </label>
                        <div className="relative">
                          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 font-mono text-sm">
                            @
                          </span>
                          <input
                            type="text"
                            value={usernameInput}
                            onChange={(e) => setUsernameInput(e.target.value)}
                            placeholder="e.g. ranjithjunnu09"
                            className={`w-full pl-8 pr-4 py-2.5 rounded-md text-sm border font-mono transition-colors focus:outline-none ${
                              darkMode
                                ? 'bg-[#0B0C0E] border-zinc-800 text-zinc-100 placeholder-zinc-500 focus:border-[#60A5FA]'
                                : 'bg-white border-zinc-300 text-[#111113] placeholder-zinc-400 focus:border-[#1D4ED8]'
                            }`}
                            required
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={loading || !usernameInput.trim()}
                        className={`w-full py-2.5 px-4 rounded-md text-xs font-medium disabled:opacity-50 transition-colors flex items-center justify-center gap-2 ${primaryBtn}`}
                      >
                        {loading ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Connecting &amp; Fetching Repositories...</span>
                          </>
                        ) : (
                          <>
                            <Github className="w-4 h-4" />
                            <span>Connect GitHub Profile</span>
                          </>
                        )}
                      </button>
                    </form>
                  )}

                  {activeTab === 'oauth' && (
                    <div className="space-y-4">
                      <div
                        className={`p-4 rounded-lg border text-xs leading-relaxed ${
                          darkMode
                            ? 'bg-[#0B0C0E] border-zinc-800 text-zinc-300'
                            : 'bg-zinc-50 border-zinc-200 text-zinc-600'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-semibold text-[#111113] dark:text-zinc-100 mb-1">
                          <ShieldCheck className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                          OAuth 2.0 Web Flow
                        </div>
                        Authenticate securely through GitHub&apos;s official authorization dialog in a popup window.
                      </div>

                      <button
                        type="button"
                        onClick={handleStartOAuth}
                        disabled={oauthChecking}
                        className={`w-full py-2.5 px-4 rounded-md text-xs font-medium transition-colors flex items-center justify-center gap-2 ${primaryBtn}`}
                      >
                        <Github className="w-4 h-4" />
                        <span>Authorize with GitHub</span>
                      </button>

                      <p className="text-[11px] text-zinc-500 text-center">
                        Requires GITHUB_CLIENT_ID in your environment. You can also use the{' '}
                        <strong>Username</strong> tab without OAuth credentials.
                      </p>
                    </div>
                  )}

                  {activeTab === 'token' && (
                    <form onSubmit={handleConnectToken} className="space-y-4">
                      <div
                        className={`p-4 rounded-lg border text-xs leading-relaxed ${
                          darkMode
                            ? 'bg-[#0B0C0E] border-zinc-800 text-zinc-300'
                            : 'bg-zinc-50 border-zinc-200 text-zinc-600'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-semibold text-[#111113] dark:text-zinc-100 mb-1">
                          <Key className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                          Personal Access Token (PAT)
                        </div>
                        Useful for accessing private repositories or avoiding GitHub API unauthenticated rate limits.
                      </div>

                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-1.5">
                          GitHub Token (classic or fine-grained)
                        </label>
                        <input
                          type="password"
                          value={tokenInput}
                          onChange={(e) => setTokenInput(e.target.value)}
                          placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                          className={inputClass}
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={loading || !tokenInput.trim()}
                        className={`w-full py-2.5 px-4 rounded-md text-xs font-medium disabled:opacity-50 transition-colors flex items-center justify-center gap-2 ${primaryBtn}`}
                      >
                        {loading ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Verifying Token...</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Verify &amp; Connect</span>
                          </>
                        )}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div
          className={`px-6 py-4 border-t flex items-center justify-between text-xs ${
            darkMode
              ? 'border-zinc-800 bg-[#0B0C0E] text-zinc-400'
              : 'border-zinc-200 bg-zinc-50 text-zinc-500'
          }`}
        >
          <span className="font-mono">GitHub API v3 Integration</span>
          <button
            onClick={onClose}
            className="font-medium hover:underline text-[#111113] dark:text-zinc-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

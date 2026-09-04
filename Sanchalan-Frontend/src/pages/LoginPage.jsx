import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // Tab mode: 'login' | 'signup'
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login';
  const [mode, setMode] = useState(initialMode);

  // Login form state
  const [username, setUsername] = useState('OPERATOR_7');
  const [accessKey, setAccessKey] = useState('••••••••••••');
  
  // Signup form state
  const [signupData, setSignupData] = useState({
    fullName: '',
    department: '',
    email: '',
    role: 'level2'
  });

  const [isLoading, setIsLoading] = useState(false);
  const [statusNotice, setStatusNotice] = useState(null);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setStatusNotice({ type: 'info', message: 'Authenticating terminal credentials...' });

    setTimeout(() => {
      setStatusNotice({ type: 'success', message: 'Authorization Granted. Initializing simulation engine...' });
      setTimeout(() => {
        setIsLoading(false);
        navigate('/dashboard');
      }, 500);
    }, 600);
  };

  const handleSignupSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setStatusNotice({ type: 'info', message: 'Dispatching terminal access request...' });

    setTimeout(() => {
      setStatusNotice({ type: 'success', message: 'Access Approved for Anugoonj Operations. Launching simulation console...' });
      setTimeout(() => {
        setIsLoading(false);
        navigate('/dashboard');
      }, 700);
    }, 600);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-background blueprint-grid p-gutter">
      {/* Background blueprint subtle texture */}
      <div 
        className="fixed inset-0 z-0 opacity-15 pointer-events-none filter grayscale contrast-125"
        style={{
          backgroundImage: `url('https://lh3.googleusercontent.com/aida/AEtjO1Um_U2K8yayD1xLxbkD8THZJfwUh8-iem9362YoabG8qRA3hW_zzJD0WKtsTqaH4BjjEdDeJzX1EUCmEQHjrueihv_rDXUBPfx9lHuwBhCF-ZNhnoOBek96T6qEGYa3cQj0osMxEfz3iBchDSCicI5k-MepXCaBsT-h83g3VpQ0YIpT1Tf-MnAsKJ1dKRx885ElvcJSf03CWvZveY6s8jyBviYCxOn5ifVbOScwnXxEiZNbNajQt64HjA')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />

      {/* Central Content Container */}
      <div className="w-full max-w-[440px] px-gutter z-10 flex flex-col items-center">
        {/* Wordmark Header */}
        <header className="flex flex-col items-center gap-2 mb-6">
          <Link to="/" className="flex items-center gap-3 group">
            <span className="material-symbols-outlined text-primary text-[28px]">terminal</span>
            <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight uppercase group-hover:text-on-surface-variant transition-colors">
              Sanchalan
            </h1>
          </Link>
          <p className="font-body-sm text-body-sm text-on-surface opacity-80 tracking-wide text-center">
            Predict. Optimize. Sustain.
          </p>
        </header>

        {/* Authentication Card */}
        <div className="w-full bg-surface border border-border-hairline p-6 sm:p-8 flex flex-col gap-6 relative">
          {/* Left Edge Status Indicator */}
          <div className="absolute left-[-1px] top-[-1px] bottom-[-1px] w-[2px] bg-status-caution opacity-80" />

          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 border border-border-hairline bg-background p-0.5">
            <button
              type="button"
              onClick={() => { setMode('login'); setStatusNotice(null); }}
              className={`py-2 text-center font-label-caps text-label-caps uppercase transition-colors tracking-wider ${
                mode === 'login'
                  ? 'bg-surface text-primary font-bold border border-border-hairline'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('signup'); setStatusNotice(null); }}
              className={`py-2 text-center font-label-caps text-label-caps uppercase transition-colors tracking-wider ${
                mode === 'signup'
                  ? 'bg-surface text-primary font-bold border border-border-hairline'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Request Access
            </button>
          </div>

          <div className="flex flex-col gap-1">
            <h2 className="font-headline-md text-headline-md text-primary font-medium">
              {mode === 'login' ? 'System Authentication' : 'Terminal Access Request'}
            </h2>
            <p className="font-body-sm text-body-sm text-outline">
              {mode === 'login'
                ? 'Enter operator credentials to launch the simulation console.'
                : 'Submit credentials for instant simulation & control room authorization.'}
            </p>
          </div>

          {statusNotice && (
            <div className={`p-3 border text-xs font-data-mono flex items-center gap-2 ${
              statusNotice.type === 'success'
                ? 'border-status-safe bg-surface-container-low text-status-safe'
                : 'border-status-caution bg-surface-container-low text-status-caution'
            }`}>
              <span className="material-symbols-outlined text-[16px]">
                {statusNotice.type === 'success' ? 'check_circle' : 'hourglass_top'}
              </span>
              <span>{statusNotice.message}</span>
            </div>
          )}

          {mode === 'login' ? (
            /* Login Form */
            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-5">
              {/* Field: Username/Terminal ID */}
              <div className="flex flex-col gap-1.5 relative group">
                <label 
                  htmlFor="username" 
                  className="font-label-caps text-label-caps text-outline group-focus-within:text-primary transition-colors uppercase tracking-wider"
                >
                  Username / Terminal ID
                </label>
                <div className="relative">
                  <input
                    id="username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-transparent border border-border-hairline px-4 py-2.5 font-data-mono text-data-mono text-primary focus:outline-none focus:border-primary transition-colors peer"
                  />
                </div>
              </div>

              {/* Field: Access Key */}
              <div className="flex flex-col gap-1.5 relative group">
                <label 
                  htmlFor="access_key" 
                  className="font-label-caps text-label-caps text-outline group-focus-within:text-primary transition-colors uppercase tracking-wider"
                >
                  Access Key
                </label>
                <div className="relative">
                  <input
                    id="access_key"
                    type="password"
                    required
                    value={accessKey}
                    onChange={(e) => setAccessKey(e.target.value)}
                    className="w-full bg-transparent border border-border-hairline px-4 py-2.5 font-data-mono text-data-mono text-primary focus:outline-none focus:border-primary transition-colors peer"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-3 mt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-primary text-on-primary border border-primary hover:bg-surface-tint hover:border-surface-tint transition-all duration-200 py-3 px-4 font-label-caps text-label-caps uppercase flex items-center justify-center gap-2 group font-semibold disabled:opacity-50"
                >
                  <span>{isLoading ? 'Authenticating...' : 'Sign In & Launch Simulations'}</span>
                  <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="text-center font-label-caps text-label-caps text-outline hover:text-primary transition-colors py-1.5 uppercase tracking-wide"
                >
                  Need credentials? Request Terminal Access
                </button>
              </div>
            </form>
          ) : (
            /* Signup Form */
            <form onSubmit={handleSignupSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-label-caps text-label-caps text-on-surface-variant uppercase flex justify-between" htmlFor="signup-name">
                  <span>Full Name</span>
                  <span className="text-status-critical">*</span>
                </label>
                <input
                  id="signup-name"
                  required
                  type="text"
                  placeholder="OPERATOR NAME"
                  value={signupData.fullName}
                  onChange={(e) => setSignupData({ ...signupData, fullName: e.target.value })}
                  className="w-full bg-transparent border border-border-hairline px-3 py-2 font-data-mono text-data-mono text-primary focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label-caps text-label-caps text-on-surface-variant uppercase flex justify-between" htmlFor="signup-dept">
                  <span>Department</span>
                  <span className="text-status-critical">*</span>
                </label>
                <input
                  id="signup-dept"
                  required
                  type="text"
                  placeholder="E.G. LOGISTICS / SECURITY"
                  value={signupData.department}
                  onChange={(e) => setSignupData({ ...signupData, department: e.target.value })}
                  className="w-full bg-transparent border border-border-hairline px-3 py-2 font-data-mono text-data-mono text-primary focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label-caps text-label-caps text-on-surface-variant uppercase flex justify-between" htmlFor="signup-email">
                  <span>Email</span>
                  <span className="text-status-critical">*</span>
                </label>
                <input
                  id="signup-email"
                  required
                  type="email"
                  placeholder="operator@sanchalan.internal"
                  value={signupData.email}
                  onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                  className="w-full bg-transparent border border-border-hairline px-3 py-2 font-data-mono text-data-mono text-primary focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label-caps text-label-caps text-on-surface-variant uppercase" htmlFor="signup-role">
                  Desired Role
                </label>
                <select
                  id="signup-role"
                  value={signupData.role}
                  onChange={(e) => setSignupData({ ...signupData, role: e.target.value })}
                  className="w-full bg-surface border border-border-hairline px-3 py-2 font-data-mono text-data-mono text-primary focus:outline-none focus:border-primary transition-colors cursor-pointer"
                >
                  <option value="level1">Level 1 - View Only</option>
                  <option value="level2">Level 2 - Simulation Operator</option>
                  <option value="level3">Level 3 - Operations Supervisor</option>
                  <option value="level4">Level 4 - Command Administrator</option>
                </select>
              </div>

              <div className="flex flex-col gap-3 mt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-primary text-on-primary border border-primary hover:bg-surface-tint hover:border-surface-tint transition-all duration-200 py-3 px-4 font-label-caps text-label-caps uppercase flex items-center justify-center gap-2 group font-semibold disabled:opacity-50"
                >
                  <span>{isLoading ? 'Processing Request...' : 'Submit & Enter Simulation'}</span>
                  <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-center font-label-caps text-label-caps text-outline hover:text-primary transition-colors py-1.5 uppercase tracking-wide"
                >
                  Already have access? Sign In
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Global Minimal Footer */}
      <footer className="fixed bottom-0 left-0 w-full p-container-padding flex justify-between items-center opacity-60">
        <div className="flex items-center gap-2 font-data-mono text-[10px] text-outline">
          <div className="w-1.5 h-1.5 rounded-full bg-status-safe"></div>
          <span>SYS_STATE: NOMINAL</span>
        </div>
        <div className="font-data-mono text-[10px] text-outline">
          <span>VER 4.2.19</span>
        </div>
      </footer>
    </div>
  );
}

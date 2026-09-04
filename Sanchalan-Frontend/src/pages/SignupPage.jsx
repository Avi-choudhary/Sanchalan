import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function SignupPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    department: '',
    email: '',
    role: 'level2'
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      navigate('/dashboard');
    }, 1200);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-gutter bg-background bg-grid-pattern antialiased selection:bg-surface-tint selection:text-background relative">
      {/* Background blueprint subtle image */}
      <div 
        className="fixed inset-0 z-0 opacity-15 pointer-events-none filter grayscale contrast-125"
        style={{
          backgroundImage: `url('https://lh3.googleusercontent.com/aida/AEtjO1Um_U2K8yayD1xLxbkD8THZJfwUh8-iem9362YoabG8qRA3hW_zzJD0WKtsTqaH4BjjEdDeJzX1EUCmEQHjrueihv_rDXUBPfx9lHuwBhCF-ZNhnoOBek96T6qEGYa3cQj0osMxEfz3iBchDSCicI5k-MepXCaBsT-h83g3VpQ0YIpT1Tf-MnAsKJ1dKRx885ElvcJSf03CWvZveY6s8jyBviYCxOn5ifVbOScwnXxEiZNbNajQt64HjA')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />

      <main className="w-full max-w-[440px] z-10 flex flex-col gap-6">
        {/* Header Wordmark */}
        <header className="flex flex-col items-center gap-2">
          <Link to="/" className="flex items-center gap-3 group">
            <span className="material-symbols-outlined text-primary text-[28px]">terminal</span>
            <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight uppercase group-hover:text-on-surface-variant transition-colors">
              Sanchalan
            </h1>
          </Link>
          <p className="font-body-sm text-body-sm text-on-surface tracking-wide text-center">
            Predict. Optimize. Sustain.
          </p>
        </header>

        {/* Form Container */}
        <section className="bg-surface border border-border-hairline p-container-padding relative">
          {/* Left Stripe Indicator */}
          <div className="absolute left-[-1px] top-[-1px] bottom-[-1px] w-[2px] bg-status-caution opacity-80" />

          <div className="mb-6">
            <h2 className="font-headline-md text-headline-md text-primary mb-1">
              Request Terminal Access
            </h2>
            <p className="font-body-sm text-body-sm text-outline">
              Submit your credentials for instant operational provisioning.
            </p>
          </div>

          {submitted ? (
            <div className="p-4 border border-status-safe bg-surface-container-low flex flex-col gap-2">
              <div className="flex items-center gap-2 text-status-safe font-label-caps text-label-caps uppercase">
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                <span>Access Provisioned</span>
              </div>
              <p className="font-body-sm text-xs text-on-surface-variant">
                Authorization token generated. Redirecting directly to simulation console...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* Fields Group */}
              <div className="flex flex-col gap-4">
                {/* Full Name */}
                <div className="flex flex-col gap-1">
                  <label className="font-label-caps text-label-caps text-on-surface-variant uppercase flex justify-between" htmlFor="fullName">
                    <span>Full Name</span>
                    <span className="text-status-critical">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline text-[18px]">
                      person
                    </span>
                    <input
                      id="fullName"
                      name="fullName"
                      required
                      type="text"
                      placeholder="OPERATOR-ID / NAME"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full bg-transparent border border-border-hairline focus:border-primary transition-colors pl-10 pr-4 py-2.5 font-data-mono text-data-mono text-on-surface placeholder:text-outline/50"
                    />
                  </div>
                </div>

                {/* Department */}
                <div className="flex flex-col gap-1">
                  <label className="font-label-caps text-label-caps text-on-surface-variant uppercase flex justify-between" htmlFor="department">
                    <span>Department</span>
                    <span className="text-status-critical">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline text-[18px]">
                      domain
                    </span>
                    <input
                      id="department"
                      name="department"
                      required
                      type="text"
                      placeholder="E.G. LOGISTICS, SECURITY"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full bg-transparent border border-border-hairline focus:border-primary transition-colors pl-10 pr-4 py-2.5 font-data-mono text-data-mono text-on-surface placeholder:text-outline/50"
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="flex flex-col gap-1">
                  <label className="font-label-caps text-label-caps text-on-surface-variant uppercase flex justify-between" htmlFor="email">
                    <span>Email Address</span>
                    <span className="text-status-critical">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline text-[18px]">
                      mail
                    </span>
                    <input
                      id="email"
                      name="email"
                      required
                      type="email"
                      placeholder="operator@sanchalan.internal"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-transparent border border-border-hairline focus:border-primary transition-colors pl-10 pr-4 py-2.5 font-data-mono text-data-mono text-on-surface placeholder:text-outline/50"
                    />
                  </div>
                </div>

                {/* Desired Role */}
                <div className="flex flex-col gap-1">
                  <label className="font-label-caps text-label-caps text-on-surface-variant uppercase flex justify-between" htmlFor="role">
                    <span>Desired Role</span>
                    <span className="text-status-critical">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline text-[18px]">
                      admin_panel_settings
                    </span>
                    <select
                      id="role"
                      name="role"
                      required
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full bg-surface border border-border-hairline focus:border-primary transition-colors pl-10 pr-10 py-2.5 font-data-mono text-data-mono text-on-surface appearance-none cursor-pointer"
                    >
                      <option value="level1" className="bg-surface text-on-surface">Level 1 - View Only</option>
                      <option value="level2" className="bg-surface text-on-surface">Level 2 - Operator</option>
                      <option value="level3" className="bg-surface text-on-surface">Level 3 - Supervisor</option>
                      <option value="level4" className="bg-surface text-on-surface">Level 4 - Administrator</option>
                    </select>
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline text-[18px] pointer-events-none">
                      expand_more
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Area */}
              <div className="flex flex-col gap-3 mt-2">
                <button
                  type="submit"
                  className="w-full bg-primary text-on-primary border border-primary hover:bg-surface-tint hover:border-surface-tint transition-all duration-200 py-3 px-4 font-label-caps text-label-caps uppercase flex items-center justify-center gap-2 group font-semibold"
                >
                  <span>Authorize &amp; Launch Simulations</span>
                  <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </button>

                <div className="flex items-center justify-center mt-1">
                  <Link
                    to="/login"
                    className="font-body-sm text-body-sm text-outline hover:text-primary transition-colors flex items-center gap-1 border-b border-transparent hover:border-border-hairline pb-0.5"
                  >
                    <span className="material-symbols-outlined text-[14px]">arrow_back</span>
                    <span>Return to Terminal Login</span>
                  </Link>
                </div>
              </div>
            </form>
          )}
        </section>

        {/* Minimal Footer */}
        <footer className="flex justify-between items-center px-2 opacity-60">
          <div className="flex items-center gap-2 font-data-mono text-[10px] text-outline">
            <div className="w-1.5 h-1.5 rounded-full bg-status-safe"></div>
            <span>SYS_STATE: NOMINAL</span>
          </div>
          <div className="font-data-mono text-[10px] text-outline">
            <span>VER 4.2.19</span>
          </div>
        </footer>
      </main>
    </div>
  );
}

import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import TopNavBar from '../components/common/TopNavBar';
import FooterBar from '../components/common/FooterBar';

export default function LandingPage() {
  const containerRef = useRef(null);
  
  // Parallax scroll effect: Moves the background blueprint ~25% slower than the foreground
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "28%"]);

  const modules = [
    {
      icon: "groups",
      title: "Predictive Crowd Risk Engine",
      description: "Utilizes spatial graph modeling and density topology to forecast critical chokepoints and surging bottlenecks up to 45 minutes ahead, preventing stampede hazards before thresholds are breached.",
      borderLeft: "border-l-status-caution"
    },
    {
      icon: "energy_savings_leaf",
      title: "Autonomous Resource Allocation",
      description: "Dynamically projects consumption surges for potable water reserves, peak power grid draws, temporary washrooms, and waste disposal routes based on live attendee turnout and entry gate velocity.",
      borderLeft: "border-l-status-safe"
    },
    {
      icon: "insert_chart",
      title: "Sustainability & Safety Audit",
      description: "Continuously evaluates event carbon footprints, waste compaction efficiency, and emergency egress compliance against international LEED benchmarks with exportable operational audit dossiers.",
      borderLeft: "border-l-primary"
    }
  ];

  const telemetry = [
    { label: "ACTIVE SENSORS", value: "1,492", unit: "", color: "text-primary" },
    { label: "DATA PROCESSING", value: "42.8", unit: "TB/s", color: "text-primary" },
    { label: "RISK MITIGATIONS", value: "99.4%", unit: "", color: "text-status-safe" },
    { label: "EFFICIENCY INDEX", value: "94%", unit: "", color: "text-status-safe" }
  ];

  return (
    <div ref={containerRef} className="bg-background text-on-surface antialiased flex flex-col min-h-screen relative overflow-hidden">
      {/* Top Header - Public Clean Header */}
      <TopNavBar />

      {/* Main Content */}
      <main className="flex-grow flex flex-col relative">
        {/* Hero Section */}
        <section className="relative w-full min-h-[75vh] flex flex-col justify-center items-start px-gutter md:px-container-padding py-24 border-b border-border-hairline overflow-hidden">
          {/* Subtle Parallax Background Campus Blueprint Graphic (20-30% slower than foreground) */}
          <motion.div 
            style={{ y: backgroundY }}
            className="absolute inset-0 opacity-15 z-0 pointer-events-none filter contrast-125 select-none"
          >
            <div 
              className="w-full h-[130%] -top-[15%] relative"
              style={{
                backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuDLeHIRKjVDDU1V0x36z24aSb3kOj97ovoVi8gpZJuyHTDj2CxlZtpS2eYRJqT-ncOSj_j5WvAwP1ynzq1ZkW2sVd6ccLYnfPdWXbPPr7aonvQyMXewJ7fVT2as8YyXZ5JpTnQXey7jSxOLw8DPwVkELVyFx0wawNlmVnb5Gb2RKnJKSlyg00uZzKKB7bj5XT3id9SB5iIqfoi1PLDfndvfxTaHJ-EIDeNC-Hny_VlGPgW8JnwfpXs')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                mixBlendMode: 'luminosity'
              }}
            />
          </motion.div>

          <div className="relative z-10 max-w-4xl mx-auto w-full">
            {/* Status Line */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-2 mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-status-safe"></span>
              <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-widest">
                System Operational • Real-Time Telemetry Online
              </span>
            </motion.div>

            {/* Main Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[40px] sm:text-[48px] md:text-[64px] leading-[1.1] tracking-[-0.03em] font-semibold text-primary mb-6"
            >
              Urban Sustainability &amp;<br />
              Resource Optimization<br />
              Platform
            </motion.h1>

            {/* Secondary Description */}
            <motion.p
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mb-10 border-l-2 border-border-hairline pl-6 py-1"
            >
              An intelligent spatial command system engineered for high-density campus gatherings and major public events. Translates spatial topology, crowd movement telemetry, and resource strain vectors into proactive safety and sustainability operations.
            </motion.p>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap gap-4"
            >
              <Link
                to="/login"
                className="bg-status-safe text-background font-body-md text-body-md px-6 py-3 border border-status-safe hover:bg-transparent hover:text-status-safe transition-all duration-200 flex items-center gap-2 group font-semibold shadow-none"
              >
                <span>Launch Dashboard</span>
                <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </Link>

              <Link
                to="/login?mode=signup"
                className="bg-transparent text-primary font-body-md text-body-md px-6 py-3 border border-outline-variant hover:border-primary hover:bg-surface transition-colors flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">key</span>
                <span>Request Operator Access</span>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Features Grid with whileInView scroll reveals */}
        <section className="w-full px-gutter md:px-container-padding py-24 bg-background">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mb-12 flex justify-between items-end border-b border-border-hairline pb-4"
            >
              <div>
                <h2 className="font-headline-lg text-headline-lg text-primary font-medium">Core Intelligence Modules</h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">Autonomous spatial analytics &amp; predictive resource balancing</p>
              </div>
              <div className="hidden sm:flex gap-2">
                <span className="w-1 h-1 bg-border-hairline block"></span>
                <span className="w-1 h-1 bg-border-hairline block"></span>
                <span className="w-1 h-1 bg-primary block"></span>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-panel-gap bg-border-hairline border border-border-hairline">
              {modules.map((mod, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className={`bg-surface p-8 group hover:bg-surface-variant transition-colors flex flex-col justify-between h-full relative overflow-hidden border-l-2 ${mod.borderLeft}`}
                >
                  <div>
                    <span className="material-symbols-outlined text-primary mb-6 text-[32px] font-light">
                      {mod.icon}
                    </span>
                    <h3 className="font-headline-md text-headline-md text-primary mb-3 font-medium">
                      {mod.title}
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                      {mod.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* System Architecture Telemetry Bento with whileInView scroll reveals */}
        <section className="w-full px-gutter md:px-container-padding pb-24 bg-background">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-7xl mx-auto border border-border-hairline"
          >
            <div className="bg-surface border-b border-border-hairline p-4 flex justify-between items-center">
              <h3 className="font-label-caps text-label-caps text-primary uppercase tracking-wider">
                System Telemetry
              </h3>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-status-safe"></span>
                <span className="font-data-mono text-[10px] text-status-safe">LIVE</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border-hairline bg-surface">
              {telemetry.map((t, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="p-6"
                >
                  <div className="font-data-mono text-data-mono text-on-surface-variant mb-1 text-[11px]">
                    {t.label}
                  </div>
                  <div className={`font-display text-[28px] ${t.color} font-medium`}>
                    {t.value} {t.unit && <span className="text-body-sm text-on-surface-variant">{t.unit}</span>}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>
      </main>

      {/* Global Footer */}
      <FooterBar />
    </div>
  );
}

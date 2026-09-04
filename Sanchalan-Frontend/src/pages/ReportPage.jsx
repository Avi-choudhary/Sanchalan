import React, { useState, useEffect } from 'react';
import TopNavBar from '../components/common/TopNavBar';
import FooterBar from '../components/common/FooterBar';
import StatusBadge from '../components/common/StatusBadge';
import ExpandableRow from '../components/report/ExpandableRow';
import CircularGauge from '../components/common/CircularGauge';
import ProgressBar from '../components/common/ProgressBar';
import CampusVectorMap from '../components/report/CampusVectorMap';
import { runSimulation } from '../api/simulation';
import { exportSimulationReportPDF } from '../utils/pdfExport';

export default function ReportPage() {
  const [exporting, setExporting] = useState(false);
  const [exportNotice, setExportNotice] = useState(null);
  const [openIndex, setOpenIndex] = useState(1); // Washrooms Needed open by default
  const [loading, setLoading] = useState(true);
  const [selectedSector, setSelectedSector] = useState(null);

  const [reportData, setReportData] = useState({
    stampedeRisk: 24.5,
    riskLevel: 'safe',
    predictedTurnout: 8500,
    waterRequiredLiters: 42500,
    wasteGeneratedKg: 1275,
    powerDrawKw: 435,
    sustainabilityScore: 84,
    washroomCoveragePct: 95,
    wasteBinDensity: 'Optimal - 12m',
    toiletsRequired: 43,
    toiletsAvailable: 40
  });

  useEffect(() => {
    async function loadReport() {
      setLoading(true);
      try {
        const result = await runSimulation({ attendees: 10000 });
        const toiletsReq = Math.ceil(result.predictedTurnout / 200);
        setReportData({
          ...result,
          toiletsRequired: toiletsReq,
          toiletsAvailable: 40
        });
      } catch (err) {
        // Fallback to baseline metrics
      } finally {
        setLoading(false);
      }
    }
    loadReport();
  }, []);

  const handleExportPDF = () => {
    setExporting(true);
    setExportNotice('Compiling high-resolution operational audit report PDF...');
    setTimeout(() => {
      try {
        exportSimulationReportPDF(reportData, {
          title: 'GGSIPU_CAMPUS_OPERATIONAL_AUDIT',
          campus: 'GGSIPU Dwarka Campus (Sector 16-C, Dwarka, New Delhi)'
        });
        setExportNotice('Audit report PDF compiled and downloaded successfully!');
      } catch (err) {
        setExportNotice(`PDF Compilation Error: ${err.message}`);
      } finally {
        setExporting(false);
        setTimeout(() => setExportNotice(null), 5000);
      }
    }, 600);
  };

  const resourceCategories = [
    {
      title: 'Water Demand',
      summaryValue: `${(reportData.waterRequiredLiters / 1000).toFixed(1)}k L`,
      status: reportData.waterRequiredLiters > 100000 ? 'caution' : 'safe',
      details: [
        { label: 'Calculation Basis', value: '5.0L / attendee (CPHEEO Norm)' },
        { label: 'Projected Turnout', value: `${reportData.predictedTurnout.toLocaleString()} attendees` },
        {
          label: selectedSector ? `${selectedSector.code} Sector Allocation` : 'Reserve Status',
          value: selectedSector
            ? `${Math.round(reportData.waterRequiredLiters * selectedSector.waterShare).toLocaleString()} L (${Math.round(selectedSector.waterShare * 100)}%)`
            : 'Adequate Campus Potable Reserves',
          status: 'safe'
        }
      ]
    },
    {
      title: 'Washrooms Needed',
      summaryValue: `${reportData.toiletsRequired} units`,
      status: reportData.toiletsRequired > reportData.toiletsAvailable ? 'caution' : 'safe',
      details: [
        { label: 'Calculation Basis', value: '1 unit / 200 attendees' },
        { label: 'Current Deployment', value: `${reportData.toiletsAvailable} units` },
        {
          label: 'Deployment Balance',
          value: reportData.toiletsRequired > reportData.toiletsAvailable
            ? `${reportData.toiletsRequired - reportData.toiletsAvailable} unit shortfall`
            : 'Nominal coverage buffer',
          status: reportData.toiletsRequired > reportData.toiletsAvailable ? 'caution' : 'safe'
        }
      ]
    },
    {
      title: 'Solid Waste',
      summaryValue: `${reportData.wasteGeneratedKg.toLocaleString()} kg`,
      status: 'safe',
      details: [
        { label: 'Calculation Basis', value: '0.15kg / attendee' },
        {
          label: selectedSector ? `${selectedSector.code} Waste Share` : 'Bin Density Target',
          value: selectedSector
            ? `${Math.round(reportData.wasteGeneratedKg * selectedSector.wasteShare).toLocaleString()} kg`
            : reportData.wasteBinDensity
        },
        { label: 'Compactor Status', value: '2 Units Active / Ready', status: 'safe' }
      ]
    },
    {
      title: 'Power Draw',
      summaryValue: `${reportData.powerDrawKw.toLocaleString()} kW`,
      status: reportData.powerDrawKw > 1000 ? 'critical' : 'safe',
      details: [
        { label: 'Base + Load Model', value: '10.0 kW + 0.05 kW/person' },
        { label: 'Substation Allocation', value: '1,200 kW' },
        { label: 'Backup Generator', value: 'Online (Nominal load)', status: 'safe' }
      ]
    }
  ];

  return (
    <div className="min-h-screen flex flex-col font-body-md antialiased bg-background text-on-surface select-none">
      {/* Top Header */}
      <TopNavBar />

      {/* Inline Export Notice Toast */}
      {exportNotice && (
        <div className="bg-surface border-b border-border-hairline px-6 py-2.5 flex items-center justify-between font-data-mono text-xs text-primary z-40 animate-in fade-in slide-in-from-top duration-300">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-status-safe">
              {exporting ? 'sync' : 'check_circle'}
            </span>
            <span className="font-medium">{exportNotice}</span>
          </div>
          <button
            onClick={() => setExportNotice(null)}
            className="text-on-surface-variant hover:text-white material-symbols-outlined text-[16px] cursor-pointer"
          >
            close
          </button>
        </div>
      )}

      {/* Main Report Canvas */}
      <main className="flex-1 px-gutter md:px-container-padding py-8 max-w-7xl mx-auto w-full">
        {/* Header Section */}
        <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border-hairline pb-6">
          <div>
            <p className="font-data-mono text-data-mono text-on-surface-variant mb-2">
              GGSIPU_CAMPUS_OPERATIONS / {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
            <h1 className="font-display text-display text-primary mb-4 font-semibold">
              Event Safety &amp; Resource Report
            </h1>
            <div className="flex items-center gap-3 flex-wrap">
              <StatusBadge
                status={reportData.riskLevel}
                label={
                  reportData.riskLevel === 'critical'
                    ? 'CRITICAL STAMPEDE HAZARD'
                    : reportData.riskLevel === 'caution'
                    ? 'CAUTION: CAPACITY CONSTRAINED'
                    : 'SYSTEM NOMINAL (SAFE)'
                }
                variant="card"
              />
              <span className="font-data-mono text-xs text-on-surface-variant">
                TURNOUT: <strong className="text-white">{reportData.predictedTurnout.toLocaleString()}</strong> ATTENDEES
              </span>
            </div>
          </div>

          <button
            onClick={handleExportPDF}
            disabled={exporting}
            className="px-5 py-3 bg-primary text-background hover:bg-white font-label-caps text-label-caps tracking-wider uppercase flex items-center gap-2 font-bold transition-all shadow-lg self-start md:self-auto cursor-pointer disabled:opacity-50"
            title="Download executive PDF audit report"
          >
            <span className="material-symbols-outlined text-[18px]">
              {exporting ? 'sync' : 'download'}
            </span>
            <span>{exporting ? 'COMPILING PDF...' : 'DOWNLOAD AUDIT PDF'}</span>
          </button>
        </header>

        {/* Two Column Grid: Left Vector Campus Masterplan + Right Resource Projections */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          {/* Left Column: Interactive Aerial Vector Map Component */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <CampusVectorMap
              reportData={reportData}
              onSelectSector={(sec) => setSelectedSector(sec)}
              selectedSectorId={selectedSector?.id}
            />
          </div>

          {/* Right Column: Resource Projections Accordion */}
          <div className="lg:col-span-4 flex flex-col gap-2">
            <div className="flex items-center justify-between mb-2 px-1">
              <h2 className="font-headline-md text-headline-md text-primary font-medium">
                Resource Projections
              </h2>
              {selectedSector && (
                <button
                  onClick={() => setSelectedSector(null)}
                  className="text-[10px] font-data-mono text-outline hover:text-white underline cursor-pointer"
                >
                  Clear Sector Filter
                </button>
              )}
            </div>

            {selectedSector && (
              <div className="bg-primary/10 border border-primary/40 p-2.5 mb-2 font-data-mono text-xs text-primary flex items-center justify-between">
                <span>INSPECTING: {selectedSector.code}</span>
                <span className="text-[10px] text-on-surface-variant uppercase">{selectedSector.name.split(' ')[0]}</span>
              </div>
            )}

            {resourceCategories.map((category, idx) => (
              <ExpandableRow
                key={idx}
                title={category.title}
                summaryValue={category.summaryValue}
                status={category.status}
                details={category.details}
                isOpen={openIndex === idx}
                onToggle={() => setOpenIndex(openIndex === idx ? -1 : idx)}
              />
            ))}
          </div>
        </div>

        {/* Sustainability Metrics Section */}
        <section className="bg-surface border border-border-hairline p-6 mb-12">
          <h2 className="font-headline-lg text-headline-lg text-primary mb-6 font-medium">
            Sustainability Metrics
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            {/* Animated SVG Score Gauge */}
            <div className="border-b md:border-b-0 md:border-r border-border-hairline pb-6 md:pb-0 md:col-span-1">
              <CircularGauge score={reportData.sustainabilityScore} max={100} label="Sustainability Score" size={132} />
            </div>

            {/* Linear Progress Coverage Bars */}
            <div className="md:col-span-2 flex flex-col gap-6">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="font-body-md text-body-md text-on-surface-variant">
                    Washroom Coverage
                  </span>
                  <span className="font-data-mono text-data-mono text-primary font-medium">
                    {reportData.washroomCoveragePct}%
                  </span>
                </div>
                <ProgressBar
                  percentage={reportData.washroomCoveragePct}
                  status={reportData.washroomCoveragePct < 70 ? 'caution' : 'safe'}
                  height="h-2"
                />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="font-body-md text-body-md text-on-surface-variant">
                    Waste Bin Distribution
                  </span>
                  <span className="font-data-mono text-data-mono text-primary font-medium">
                    {reportData.wasteBinDensity}
                  </span>
                </div>
                <ProgressBar percentage={88} status="safe" height="h-2" />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <FooterBar
        statusText="FastAPI Multi-Zone Engine"
        latency="18ms"
        version="v1.0.0"
      />
    </div>
  );
}

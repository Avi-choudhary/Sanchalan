import React, { useState, useCallback } from 'react';
import TopNavBar from '../components/common/TopNavBar';
import SidebarNav from '../components/common/SidebarNav';
import ParameterControls from '../components/simulation/ParameterControls';
import SustainabilityScorecard from '../components/simulation/SustainabilityScorecard';
import MetricCard from '../components/common/MetricCard';
import SimulationMap from '../components/simulation/SimulationMap';
import BlueprintStaticMap from '../components/simulation/BlueprintStaticMap';
import { runSimulation } from '../api/simulation';

export default function DashboardPage() {
  // Active Domain Tab ('parameters' | 'infrastructure' | 'resource' | 'risk' | 'optimization')
  const [activeTab, setActiveTab] = useState('parameters');
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);

  // Simulation Generated State: starts as static blueprint, generates 3D interactive map on "Run Simulation"
  const [isGenerated, setIsGenerated] = useState(false);

  // 1. Parameters Domain State
  const [attendees, setAttendees] = useState(45200);
  const [vipWeight, setVipWeight] = useState(0.85);
  const [activeGates, setActiveGates] = useState(12);

  // 2. Infrastructure Domain State
  const [barriers, setBarriers] = useState(45);
  const [emergencyExits, setEmergencyExits] = useState(8);
  const [medicalStations, setMedicalStations] = useState(3);

  // 3. Resource Flow Domain State
  const [waterPoints, setWaterPoints] = useState(24);
  const [staffDensity, setStaffDensity] = useState('High');
  const [trafficDirection, setTrafficDirection] = useState('One-Way');
  const [parkingSpots, setParkingSpots] = useState(1200);

  // 4. Risk Zones Domain State
  const [highDensityToggle, setHighDensityToggle] = useState(true);
  const [bottleneckToggle, setBottleneckToggle] = useState(true);
  const [evacuationSpeed, setEvacuationSpeed] = useState(1.2);

  // 5. Optimization Domain State
  const [computeEfficiency, setComputeEfficiency] = useState(2);
  const [sustainabilityTarget, setSustainabilityTarget] = useState('LEED Gold');

  // Simulation Outputs State
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [simulationData, setSimulationData] = useState({
    stampedeRisk: 28.5,
    riskLevel: 'safe',
    predictedTurnout: 47460,
    turnoutVariance: 2260,
    waterRequiredLiters: 237300,
    wasteGeneratedKg: 7119,
    powerDrawKw: 2383,
    sustainabilityScore: 78,
    washroomCoveragePct: 92,
    wasteBinDensity: 'Optimal - 12m'
  });

  // Explicit simulation calculation triggered when user clicks "Run Simulation"
  const handleRunSimulation = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const result = await runSimulation({
        attendees,
        vipWeight,
        activeGates,
        barriers,
        emergencyExits,
        medicalStations,
        waterPoints,
        staffDensity,
        trafficDirection,
        parkingSpots,
        highDensityToggle,
        bottleneckToggle,
        evacuationSpeed,
        computeEfficiency,
        sustainabilityTarget
      });
      setSimulationData(result);
      setIsGenerated(true);
    } catch (err) {
      setApiError(err.message || 'FastAPI simulation engine unreachable');
    } finally {
      setLoading(false);
    }
  }, [
    attendees,
    vipWeight,
    activeGates,
    barriers,
    emergencyExits,
    medicalStations,
    waterPoints,
    staffDensity,
    trafficDirection,
    parkingSpots,
    highDensityToggle,
    bottleneckToggle,
    evacuationSpeed,
    computeEfficiency,
    sustainabilityTarget
  ]);

  return (
    <div className="bg-background text-on-surface font-body-md h-screen overflow-hidden flex flex-col antialiased select-none">
      {/* Top Header with operational switcher */}
      <TopNavBar />

      {/* Inline Non-Intrusive API Error Banner */}
      {apiError && (
        <div className="bg-status-critical/15 border-b border-status-critical/30 px-4 py-1.5 flex items-center justify-between font-data-mono text-xs text-status-critical z-40">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-status-critical" />
            <span>SIMULATION_API_OFFLINE — {apiError}. Check backend at http://localhost:8000</span>
          </div>
          <button
            onClick={() => handleRunSimulation()}
            className="text-[11px] underline uppercase hover:text-white cursor-pointer"
          >
            Retry Call
          </button>
        </div>
      )}

      {/* Main Operations Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Operational Rail (5 Domain Tabs) */}
        <SidebarNav
          activeTab={activeTab}
          onSelectTab={(tab) => {
            if (activeTab === tab && leftOpen) {
              setLeftOpen(false);
            } else {
              setActiveTab(tab);
              setLeftOpen(true);
            }
          }}
        />

        {/* Main Content Split: Left Panel + Center Generated Map + Right Metrics */}
        <main className="flex-1 flex bg-border-hairline gap-[1px] overflow-hidden relative">
          {/* Collapsible Left Domain Control Panel */}
          {leftOpen && (
            <ParameterControls
              activeTab={activeTab}
              
              // 1. Parameters State
              attendees={attendees}
              setAttendees={setAttendees}
              vipWeight={vipWeight}
              setVipWeight={setVipWeight}
              activeGates={activeGates}
              setActiveGates={setActiveGates}

              // 2. Infrastructure State
              barriers={barriers}
              setBarriers={setBarriers}
              emergencyExits={emergencyExits}
              setEmergencyExits={setEmergencyExits}
              medicalStations={medicalStations}
              setMedicalStations={setMedicalStations}

              // 3. Resource Flow State
              waterPoints={waterPoints}
              setWaterPoints={setWaterPoints}
              staffDensity={staffDensity}
              setStaffDensity={setStaffDensity}
              trafficDirection={trafficDirection}
              setTrafficDirection={setTrafficDirection}
              parkingSpots={parkingSpots}
              setParkingSpots={setParkingSpots}

              // 4. Risk Zones State
              highDensityToggle={highDensityToggle}
              setHighDensityToggle={setHighDensityToggle}
              bottleneckToggle={bottleneckToggle}
              setBottleneckToggle={setBottleneckToggle}
              evacuationSpeed={evacuationSpeed}
              setEvacuationSpeed={setEvacuationSpeed}

              // 5. Optimization State
              computeEfficiency={computeEfficiency}
              setComputeEfficiency={setComputeEfficiency}
              sustainabilityTarget={sustainabilityTarget}
              setSustainabilityTarget={setSustainabilityTarget}

              onRunSimulation={handleRunSimulation}
              loading={loading}
              riskLevel={simulationData.riskLevel}
              stampedeRisk={simulationData.stampedeRisk}
              onClose={() => setLeftOpen(false)}
            />
          )}

          {/* Center Dynamic Simulation Viewport: Static Blueprint initially, generates 3D Interactive Map on Run Simulation */}
          <section className="flex-1 flex flex-col min-w-0 bg-background relative transition-all duration-300">
            <div className="flex-1 relative overflow-hidden bg-background">
              {isGenerated ? (
                <SimulationMap
                  simulationData={simulationData}
                  parameters={{
                    attendees,
                    vipWeight,
                    activeGates,
                    emergencyExits,
                    medicalStations,
                    waterPoints,
                    staffDensity,
                    trafficDirection,
                    parkingSpots,
                    highDensityToggle,
                    bottleneckToggle,
                    evacuationSpeed
                  }}
                  loading={loading}
                  onReset={() => setIsGenerated(false)}
                  onReRun={handleRunSimulation}
                />
              ) : (
                <BlueprintStaticMap
                  onRunSimulation={handleRunSimulation}
                  loading={loading}
                  parameters={{
                    attendees,
                    activeGates,
                    emergencyExits,
                    medicalStations
                  }}
                />
              )}

              {/* Floating Panel Re-open button */}
              {!leftOpen && (
                <button
                  onClick={() => setLeftOpen(true)}
                  className="absolute top-4 left-4 w-9 h-9 bg-surface/95 border border-border-hairline flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-outline-variant transition-colors z-40 shadow-lg backdrop-blur-md cursor-pointer"
                  title="Open Control Panel"
                >
                  <span className="material-symbols-outlined text-[20px]">tune</span>
                </button>
              )}

              {!rightOpen && (
                <button
                  onClick={() => setRightOpen(true)}
                  className="absolute top-4 right-4 w-9 h-9 bg-surface/95 border border-border-hairline flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-outline-variant transition-colors z-40 shadow-lg backdrop-blur-md cursor-pointer"
                  title="Open Metrics"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    keyboard_double_arrow_left
                  </span>
                </button>
              )}
            </div>

            {/* Bottom Strip: Sustainability Scorecard */}
            <SustainabilityScorecard
              score={simulationData.sustainabilityScore}
              washroomCoverage={simulationData.washroomCoveragePct}
              wasteBinDensity={simulationData.wasteBinDensity}
            />
          </section>

          {/* Right Sidebar: Metrics Stack */}
          {rightOpen && (
            <section className="w-full md:w-[320px] bg-background flex flex-col p-gutter gap-unit overflow-y-auto flex-shrink-0 border-l border-border-hairline z-30">
              <div className="flex justify-between items-center pb-2 border-b border-border-hairline mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
                    Simulation Outputs
                  </span>
                  {loading && (
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
                  )}
                </div>
                <button
                  onClick={() => setRightOpen(false)}
                  className="text-on-surface-variant hover:text-primary material-symbols-outlined text-[20px] cursor-pointer"
                >
                  close
                </button>
              </div>

              {/* Metric Card 1: Stampede Risk */}
              <MetricCard
                label="Stampede Risk Score (%)"
                value={simulationData.stampedeRisk.toFixed(1)}
                rawNumericValue={simulationData.stampedeRisk}
                status={simulationData.riskLevel}
                icon="trending_up"
                subtext={isGenerated ? "ML Risk Engine Output" : "Baseline Pre-Run Estimate"}
              />

              {/* Metric Card 2: Predicted Turnout */}
              <MetricCard
                label="Predicted Turnout"
                value={simulationData.predictedTurnout}
                rawNumericValue={simulationData.predictedTurnout}
                status="neutral"
                icon="groups"
                subtext={`Variance: ${simulationData.turnoutVariance >= 0 ? '+' : ''}${simulationData.turnoutVariance.toLocaleString()}`}
              />

              {/* Metric Card 3: Water Required */}
              <MetricCard
                label="Water Required (Liters)"
                value={
                  simulationData.waterRequiredLiters >= 1000
                    ? `${(simulationData.waterRequiredLiters / 1000).toFixed(0)}k`
                    : simulationData.waterRequiredLiters.toLocaleString()
                }
                rawNumericValue={simulationData.waterRequiredLiters}
                status={simulationData.waterRequiredLiters > 250000 ? 'caution' : 'safe'}
                icon="local_drink"
                progress={Math.min(100, (simulationData.waterRequiredLiters / 300000) * 100)}
                subtext="Standard 5.0 L / person basis"
              />

              {/* Metric Card 4: Waste Generated */}
              <MetricCard
                label="Waste Generated (kg)"
                value={simulationData.wasteGeneratedKg}
                rawNumericValue={simulationData.wasteGeneratedKg}
                status="safe"
                icon="delete"
                subtext="0.15 kg / attendee model"
              />

              {/* System Status Mini Indicator */}
              <div className="mt-auto pt-6 border-t border-border-hairline flex items-center justify-between px-2 pb-2">
                <span className="font-label-caps text-label-caps text-outline-variant uppercase">
                  ENGINE STATUS
                </span>
                <div className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${apiError ? 'bg-status-critical' : 'bg-status-safe'}`} />
                  <span className={`font-data-mono text-xs ${apiError ? 'text-status-critical' : 'text-status-safe'}`}>
                    {apiError ? 'API_OFFLINE' : 'FASTAPI_CONNECTED'}
                  </span>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

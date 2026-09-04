import React from 'react';
import Slider from '../common/Slider';
import StatusBadge from '../common/StatusBadge';

export default function ParameterControls({
  activeTab = 'parameters',
  
  // 1. Parameters State
  attendees,
  setAttendees,
  vipWeight,
  setVipWeight,
  activeGates,
  setActiveGates,

  // 2. Infrastructure State
  barriers,
  setBarriers,
  emergencyExits,
  setEmergencyExits,
  medicalStations,
  setMedicalStations,

  // 3. Resource Flow State
  waterPoints,
  setWaterPoints,
  staffDensity,
  setStaffDensity,
  trafficDirection,
  setTrafficDirection,
  parkingSpots,
  setParkingSpots,

  // 4. Risk Zones State
  highDensityToggle,
  setHighDensityToggle,
  bottleneckToggle,
  setBottleneckToggle,
  evacuationSpeed,
  setEvacuationSpeed,

  // 5. Optimization State
  computeEfficiency,
  setComputeEfficiency,
  sustainabilityTarget,
  setSustainabilityTarget,

  onRunSimulation,
  loading = false,
  riskLevel = 'critical',
  stampedeRisk = 84.2,
  onClose
}) {
  const tabTitles = {
    parameters: { title: 'Event Parameters', subtitle: 'Real-time variables' },
    infrastructure: { title: 'Infrastructure', subtitle: 'Structural configuration' },
    resource: { title: 'Resource Flow', subtitle: 'Logistics management' },
    risk: { title: 'Risk Zones', subtitle: 'Hazard controls' },
    optimization: { title: 'Optimization', subtitle: 'Performance metrics' },
  };

  const currentTab = tabTitles[activeTab] || tabTitles.parameters;

  return (
    <section className="w-full md:w-[300px] bg-background flex flex-col overflow-y-auto flex-shrink-0 z-30 border-r border-border-hairline select-none">
      {/* Header */}
      <header className="p-container-padding border-b border-border-hairline">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="font-headline-md text-headline-md text-primary font-medium">
              {currentTab.title}
            </h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              {currentTab.subtitle}
            </p>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="text-on-surface-variant hover:text-primary material-symbols-outlined text-[20px] cursor-pointer"
            >
              close
            </button>
          )}
        </div>
      </header>

      {/* Dynamic Tab Body */}
      <div className="p-container-padding flex flex-col gap-8 flex-1">
        {/* TAB 1: PARAMETERS */}
        {activeTab === 'parameters' && (
          <div className="flex flex-col gap-8">
            <Slider
              label="Expected Attendees"
              value={attendees}
              min={10000}
              max={100000}
              step={500}
              minLabel="10k"
              maxLabel="100k"
              displayValue={attendees.toLocaleString()}
              onChange={setAttendees}
            />

            <Slider
              label="VIP Weight"
              value={vipWeight}
              min={0.0}
              max={1.0}
              step={0.01}
              minLabel="0.0"
              maxLabel="1.0"
              displayValue={vipWeight.toFixed(2)}
              onChange={setVipWeight}
            />

            <Slider
              label="Active Gates"
              value={activeGates}
              min={1}
              max={16}
              step={1}
              minLabel="1"
              maxLabel="16"
              displayValue={`${activeGates} / 16`}
              onChange={setActiveGates}
            />
          </div>
        )}

        {/* TAB 2: INFRASTRUCTURE */}
        {activeTab === 'infrastructure' && (
          <div className="flex flex-col gap-8">
            <Slider
              label="Temporary Barriers"
              value={barriers}
              min={0}
              max={100}
              step={1}
              minLabel="0"
              maxLabel="100"
              displayValue={barriers.toString()}
              onChange={setBarriers}
            />

            <Slider
              label="Emergency Exits"
              value={emergencyExits}
              min={4}
              max={20}
              step={1}
              minLabel="4"
              maxLabel="20"
              displayValue={emergencyExits.toString()}
              onChange={setEmergencyExits}
            />

            <Slider
              label="Medical Stations"
              value={medicalStations}
              min={1}
              max={10}
              step={1}
              minLabel="1"
              maxLabel="10"
              displayValue={medicalStations.toString()}
              onChange={setMedicalStations}
            />
          </div>
        )}

        {/* TAB 3: RESOURCE FLOW */}
        {activeTab === 'resource' && (
          <div className="flex flex-col gap-6">
            <Slider
              label="Water Distribution Points"
              value={waterPoints}
              min={5}
              max={50}
              step={1}
              minLabel="5"
              maxLabel="50"
              displayValue={waterPoints.toString()}
              onChange={setWaterPoints}
            />

            {/* Staff Density Select */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-end mb-1">
                <label className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
                  Staff Density
                </label>
                <span className="font-data-mono text-primary text-sm font-medium">
                  {staffDensity}
                </span>
              </div>
              <select
                value={staffDensity}
                onChange={(e) => setStaffDensity(e.target.value)}
                className="bg-surface border border-border-hairline text-primary font-body-sm p-2.5 w-full focus:outline-none focus:border-outline-variant transition-colors cursor-pointer"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Maximum">Maximum</option>
              </select>
            </div>

            {/* Traffic Directionality Select */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-end mb-1">
                <label className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
                  Traffic Directionality
                </label>
                <span className="font-data-mono text-primary text-sm font-medium">
                  {trafficDirection}
                </span>
              </div>
              <select
                value={trafficDirection}
                onChange={(e) => setTrafficDirection(e.target.value)}
                className="bg-surface border border-border-hairline text-primary font-body-sm p-2.5 w-full focus:outline-none focus:border-outline-variant transition-colors cursor-pointer"
              >
                <option value="Bi-Directional">Bi-Directional</option>
                <option value="One-Way">One-Way</option>
                <option value="Managed Alternating">Managed Alternating</option>
              </select>
            </div>

            {/* Parking Spots Slider */}
            <Slider
              label="Parking Spots"
              value={parkingSpots}
              min={200}
              max={5000}
              step={100}
              minLabel="200"
              maxLabel="5k"
              displayValue={parkingSpots.toLocaleString()}
              onChange={setParkingSpots}
            />
          </div>
        )}

        {/* TAB 4: RISK ZONES */}
        {activeTab === 'risk' && (
          <div className="flex flex-col gap-6">
            {/* Toggle 1: High Density Areas */}
            <div className="flex items-center justify-between py-1">
              <label 
                htmlFor="toggle-high-density"
                className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider cursor-pointer"
              >
                High Density Areas
              </label>
              <div className="relative inline-block w-10 align-middle select-none">
                <input
                  id="toggle-high-density"
                  type="checkbox"
                  checked={highDensityToggle}
                  onChange={(e) => setHighDensityToggle(e.target.checked)}
                  className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer border-border-hairline"
                />
                <label
                  htmlFor="toggle-high-density"
                  className="toggle-label block overflow-hidden h-5 rounded-full bg-surface-variant cursor-pointer border border-border-hairline"
                />
              </div>
            </div>

            {/* Toggle 2: Bottleneck Detection */}
            <div className="flex items-center justify-between py-1">
              <label 
                htmlFor="toggle-bottlenecks"
                className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider cursor-pointer"
              >
                Bottleneck Detection
              </label>
              <div className="relative inline-block w-10 align-middle select-none">
                <input
                  id="toggle-bottlenecks"
                  type="checkbox"
                  checked={bottleneckToggle}
                  onChange={(e) => setBottleneckToggle(e.target.checked)}
                  className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer border-border-hairline"
                />
                <label
                  htmlFor="toggle-bottlenecks"
                  className="toggle-label block overflow-hidden h-5 rounded-full bg-surface-variant cursor-pointer border border-border-hairline"
                />
              </div>
            </div>

            {/* Evacuation Speed Slider */}
            <div className="mt-2">
              <Slider
                label="Evacuation Speed"
                value={evacuationSpeed}
                min={0.5}
                max={2.5}
                step={0.1}
                minLabel="0.5"
                maxLabel="2.5"
                displayValue={`${evacuationSpeed.toFixed(1)} m/s`}
                onChange={setEvacuationSpeed}
              />
            </div>
          </div>
        )}

        {/* TAB 5: OPTIMIZATION */}
        {activeTab === 'optimization' && (
          <div className="flex flex-col gap-6">
            {/* Compute Efficiency Slider */}
            <Slider
              label="Compute Efficiency"
              value={computeEfficiency}
              min={1}
              max={3}
              step={1}
              minLabel="Fast"
              maxLabel="Accurate"
              displayValue={
                computeEfficiency === 1 ? 'Fast' :
                computeEfficiency === 2 ? 'Balanced' : 'Accurate'
              }
              onChange={setComputeEfficiency}
            />

            {/* Sustainability Target Select */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-end mb-1">
                <label className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
                  Sustainability Target
                </label>
                <span className="font-data-mono text-primary text-sm font-medium">
                  {sustainabilityTarget}
                </span>
              </div>
              <select
                value={sustainabilityTarget}
                onChange={(e) => setSustainabilityTarget(e.target.value)}
                className="bg-surface border border-border-hairline text-primary font-body-sm p-2.5 w-full focus:outline-none focus:border-outline-variant transition-colors cursor-pointer"
              >
                <option value="Standard Compliance">Standard Compliance</option>
                <option value="LEED Silver">LEED Silver</option>
                <option value="LEED Gold">LEED Gold</option>
                <option value="Net Zero">Net Zero</option>
              </select>
            </div>
          </div>
        )}

        {/* Bottom Actions & Live Status Badge */}
        <div className="mt-auto pt-4 flex flex-col gap-4">
          <button
            onClick={onRunSimulation}
            disabled={loading}
            className="w-full border border-border-hairline bg-surface text-primary py-2.5 px-4 font-label-caps text-label-caps uppercase tracking-widest hover:bg-surface-variant hover:border-outline-variant transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[16px]">
              {loading ? 'sync' : 'play_arrow'}
            </span>
            <span>{loading ? 'CALCULATING...' : 'RUN SIMULATION'}</span>
          </button>

          {/* Status Badge */}
          <StatusBadge
            status={riskLevel}
            label={
              riskLevel === 'critical'
                ? 'High Stampede Risk'
                : riskLevel === 'caution'
                ? 'Caution: Capacity Constrained'
                : 'Nominal Egress Flow'
            }
          />
        </div>
      </div>
    </section>
  );
}

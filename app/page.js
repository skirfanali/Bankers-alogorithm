"use client"
import React, { useState, useEffect } from 'react';
import { Play, SkipForward, SkipBack, RotateCcw, Info, Moon, Sun, Download } from 'lucide-react';

// Banker's Algorithm Helper Functions
const calculateNeed = (max, allocation) => {
  return max.map((row, i) => row.map((val, j) => val - allocation[i][j]));
};

const isSafe = (processes, resources, allocation, need, available) => {
  const n = processes;
  const m = resources;
  const work = [...available];
  const finish = new Array(n).fill(false);
  const safeSequence = [];
  const steps = [];

  let count = 0;
  while (count < n) {
    let found = false;
    for (let i = 0; i < n; i++) {
      if (!finish[i]) {
        let canAllocate = true;
        for (let j = 0; j < m; j++) {
          if (need[i][j] > work[j]) {
            canAllocate = false;
            break;
          }
        }
        
        if (canAllocate) {
          steps.push({
            process: i,
            work: [...work],
            need: [...need[i]],
            allocation: [...allocation[i]],
            action: 'checking'
          });

          for (let j = 0; j < m; j++) {
            work[j] += allocation[i][j];
          }
          
          finish[i] = true;
          safeSequence.push(i);
          found = true;
          count++;

          steps.push({
            process: i,
            work: [...work],
            need: [...need[i]],
            allocation: [...allocation[i]],
            action: 'allocated'
          });
          break;
        }
      }
    }
    
    if (!found) {
      return { safe: false, sequence: [], steps };
    }
  }
  
  return { safe: true, sequence: safeSequence, steps };
};

const BankersAlgorithmVisualizer = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  
  // Algorithm state
  const [numProcesses, setNumProcesses] = useState(5);
  const [numResources, setNumResources] = useState(3);
  const [allocation, setAllocation] = useState([]);
  const [maximum, setMaximum] = useState([]);
  const [available, setAvailable] = useState([]);
  const [need, setNeed] = useState([]);
  const [result, setResult] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    loadTestCase1();
  }, []);

  useEffect(() => {
    if (isPlaying && result && currentStep < result.steps.length - 1) {
      const timer = setTimeout(() => {
        setCurrentStep(prev => prev + 1);
      }, 2000);
      return () => clearTimeout(timer);
    } else if (currentStep >= result?.steps.length - 1) {
      setIsPlaying(false);
    }
  }, [isPlaying, currentStep, result]);

  const loadTestCase1 = () => {
    setNumProcesses(5);
    setNumResources(3);
    setAllocation([
      [0, 1, 0],
      [2, 0, 0],
      [3, 0, 2],
      [2, 1, 1],
      [0, 0, 2]
    ]);
    setMaximum([
      [7, 5, 3],
      [3, 2, 2],
      [9, 0, 2],
      [2, 2, 2],
      [4, 3, 3]
    ]);
    setAvailable([3, 3, 2]);
    setResult(null);
    setCurrentStep(0);
  };

  const loadTestCase2 = () => {
    setNumProcesses(4);
    setNumResources(3);
    setAllocation([
      [0, 0, 1],
      [2, 0, 0],
      [0, 0, 3],
      [2, 3, 2]
    ]);
    setMaximum([
      [0, 0, 1],
      [2, 7, 5],
      [6, 6, 5],
      [4, 3, 3]
    ]);
    setAvailable([1, 5, 2]);
    setResult(null);
    setCurrentStep(0);
  };

  const initializeMatrices = () => {
    setAllocation(Array(numProcesses).fill(null).map(() => Array(numResources).fill(0)));
    setMaximum(Array(numProcesses).fill(null).map(() => Array(numResources).fill(0)));
    setAvailable(Array(numResources).fill(0));
    setResult(null);
    setCurrentStep(0);
  };

  const updateMatrix = (matrix, setMatrix, row, col, value) => {
    const newMatrix = matrix.map(r => [...r]);
    newMatrix[row][col] = parseInt(value) || 0;
    setMatrix(newMatrix);
  };

  const runAlgorithm = () => {
    const needMatrix = calculateNeed(maximum, allocation);
    setNeed(needMatrix);
    const safetyResult = isSafe(numProcesses, numResources, allocation, needMatrix, available);
    setResult(safetyResult);
    setCurrentStep(0);
    setIsPlaying(false);
  };

  const exportToCSV = () => {
    if (!result) return;
    
    let csv = 'Banker\'s Algorithm Results\n\n';
    csv += `Safe State: ${result.safe ? 'YES' : 'NO'}\n`;
    if (result.safe) {
      csv += `Safe Sequence: P${result.sequence.join(' -> P')}\n\n`;
    }
    
    csv += 'Allocation Matrix\n';
    allocation.forEach((row, i) => {
      csv += `P${i},${row.join(',')}\n`;
    });
    
    csv += '\nMaximum Matrix\n';
    maximum.forEach((row, i) => {
      csv += `P${i},${row.join(',')}\n`;
    });
    
    csv += '\nNeed Matrix\n';
    need.forEach((row, i) => {
      csv += `P${i},${row.join(',')}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bankers-algorithm-results.csv';
    a.click();
  };

  const toggleDarkMode = () => setDarkMode(!darkMode);

  const bgClass = darkMode ? 'bg-gray-900 text-gray-100' : 'bg-gradient-to-br from-blue-50 to-indigo-100 text-gray-900';
  const cardClass = darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200';
  const inputClass = darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300';

  return (
    <div className={`min-h-screen ${bgClass} transition-colors duration-300`}>
      {/* Header */}
      <header className={`${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 ${darkMode ? 'bg-indigo-600' : 'bg-indigo-500'} rounded-lg flex items-center justify-center`}>
              <span className="text-white font-bold text-xl">B</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold">Banker's Algorithm Visualizer</h1>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Deadlock Avoidance Simulator</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={toggleDarkMode}
              className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'} transition-colors`}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className={`${darkMode ? 'bg-gray-800' : 'bg-white'} border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('home')}
              className={`py-4 px-2 border-b-2 transition-colors ${
                activeTab === 'home'
                  ? 'border-indigo-500 text-indigo-600'
                  : `border-transparent ${darkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-600 hover:text-gray-900'}`
              }`}
            >
              Home
            </button>
            <button
              onClick={() => setActiveTab('simulator')}
              className={`py-4 px-2 border-b-2 transition-colors ${
                activeTab === 'simulator'
                  ? 'border-indigo-500 text-indigo-600'
                  : `border-transparent ${darkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-600 hover:text-gray-900'}`
              }`}
            >
              Simulator
            </button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'home' ? (
          <div className="space-y-6">
            {/* Hero Section */}
            <div className={`${cardClass} rounded-xl shadow-lg border p-8`}>
              <h2 className="text-3xl font-bold mb-4">Welcome to Banker's Algorithm Visualizer</h2>
              <p className={`${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-6 text-lg`}>
                An interactive educational tool to understand deadlock avoidance in Operating Systems.
              </p>
              <button
                onClick={() => setActiveTab('simulator')}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                Start Simulation
              </button>
            </div>

            {/* What is Banker's Algorithm */}
            <div className={`${cardClass} rounded-xl shadow-lg border p-6`}>
              <h3 className="text-2xl font-bold mb-4 flex items-center">
                <Info className="mr-2" size={24} />
                What is Banker's Algorithm?
              </h3>
              <div className={`${darkMode ? 'text-gray-300' : 'text-gray-700'} space-y-4`}>
                <p>
                  The Banker's Algorithm is a deadlock avoidance algorithm developed by Edsger Dijkstra. 
                  It tests for safety by simulating the allocation of predetermined maximum possible amounts 
                  of all resources, and then makes a "safe state" check to test for possible deadlock conditions.
                </p>
                <div className="grid md:grid-cols-2 gap-4 mt-4">
                  <div className={`${darkMode ? 'bg-gray-700' : 'bg-indigo-50'} p-4 rounded-lg`}>
                    <h4 className="font-bold mb-2">Key Concepts:</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Allocation: Currently allocated resources</li>
                      <li>Maximum: Maximum resource demand</li>
                      <li>Available: Available resources in system</li>
                      <li>Need: Remaining resource requirement</li>
                    </ul>
                  </div>
                  <div className={`${darkMode ? 'bg-gray-700' : 'bg-green-50'} p-4 rounded-lg`}>
                    <h4 className="font-bold mb-2">Algorithm Steps:</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Calculate Need = Max - Allocation</li>
                      <li>Find process that can complete with available resources</li>
                      <li>Allocate resources and mark as finished</li>
                      <li>Release resources back to available pool</li>
                      <li>Repeat until all processes complete (safe) or stuck (unsafe)</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Features */}
            <div className={`${cardClass} rounded-xl shadow-lg border p-6`}>
              <h3 className="text-2xl font-bold mb-4">Features</h3>
              <div className="grid md:grid-cols-3 gap-4">
                {[
                  { title: 'Interactive Input', desc: 'Easily configure processes and resources' },
                  { title: 'Step-by-Step Visualization', desc: 'See each allocation decision in action' },
                  { title: 'Safe State Detection', desc: 'Identifies safe sequences automatically' },
                  { title: 'Predefined Test Cases', desc: 'Quick demo with example scenarios' },
                  { title: 'Export Results', desc: 'Download simulation data as CSV' },
                  { title: 'Dark Mode', desc: 'Eye-friendly interface for any time' }
                ].map((feature, i) => (
                  <div key={i} className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} p-4 rounded-lg`}>
                    <h4 className="font-bold mb-2">{feature.title}</h4>
                    <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{feature.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Configuration Panel */}
            <div className={`${cardClass} rounded-xl shadow-lg border p-6`}>
              <h3 className="text-xl font-bold mb-4">Configuration</h3>
              <div className="grid md:grid-cols-4 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Processes</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={numProcesses}
                    onChange={(e) => setNumProcesses(parseInt(e.target.value) || 1)}
                    className={`w-full px-3 py-2 border rounded-lg ${inputClass}`}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Resources</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={numResources}
                    onChange={(e) => setNumResources(parseInt(e.target.value) || 1)}
                    className={`w-full px-3 py-2 border rounded-lg ${inputClass}`}
                  />
                </div>
                <button
                  onClick={initializeMatrices}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold mt-6 transition-colors"
                >
                  Initialize
                </button>
                <button
                  onClick={runAlgorithm}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-semibold mt-6 transition-colors"
                >
                  Run Algorithm
                </button>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={loadTestCase1}
                  className={`${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} px-4 py-2 rounded-lg text-sm font-medium transition-colors`}
                >
                  Load Test Case 1 (Safe)
                </button>
                <button
                  onClick={loadTestCase2}
                  className={`${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} px-4 py-2 rounded-lg text-sm font-medium transition-colors`}
                >
                  Load Test Case 2
                </button>
              </div>
            </div>

            {/* Matrices Input */}
            <div className="grid md:grid-cols-3 gap-4">
              {/* Allocation Matrix */}
              <div className={`${cardClass} rounded-xl shadow-lg border p-4`}>
                <h4 className="font-bold mb-3">Allocation Matrix</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr>
                        <th className="p-1"></th>
                        {Array.from({ length: numResources }, (_, i) => (
                          <th key={i} className="p-1">R{i}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {allocation.map((row, i) => (
                        <tr key={i}>
                          <td className="p-1 font-medium">P{i}</td>
                          {row.map((val, j) => (
                            <td key={j} className="p-1">
                              <input
                                type="number"
                                min="0"
                                value={val}
                                onChange={(e) => updateMatrix(allocation, setAllocation, i, j, e.target.value)}
                                className={`w-12 px-1 py-1 border rounded text-center ${inputClass}`}
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Maximum Matrix */}
              <div className={`${cardClass} rounded-xl shadow-lg border p-4`}>
                <h4 className="font-bold mb-3">Maximum Matrix</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr>
                        <th className="p-1"></th>
                        {Array.from({ length: numResources }, (_, i) => (
                          <th key={i} className="p-1">R{i}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {maximum.map((row, i) => (
                        <tr key={i}>
                          <td className="p-1 font-medium">P{i}</td>
                          {row.map((val, j) => (
                            <td key={j} className="p-1">
                              <input
                                type="number"
                                min="0"
                                value={val}
                                onChange={(e) => updateMatrix(maximum, setMaximum, i, j, e.target.value)}
                                className={`w-12 px-1 py-1 border rounded text-center ${inputClass}`}
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Available Resources */}
              <div className={`${cardClass} rounded-xl shadow-lg border p-4`}>
                <h4 className="font-bold mb-3">Available Resources</h4>
                <div className="space-y-2">
                  {available.map((val, i) => (
                    <div key={i} className="flex items-center space-x-2">
                      <label className="w-12 font-medium">R{i}:</label>
                      <input
                        type="number"
                        min="0"
                        value={val}
                        onChange={(e) => {
                          const newAvailable = [...available];
                          newAvailable[i] = parseInt(e.target.value) || 0;
                          setAvailable(newAvailable);
                        }}
                        className={`flex-1 px-3 py-2 border rounded-lg ${inputClass}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Results */}
            {result && (
              <>
                {/* Status Banner */}
                <div className={`rounded-xl shadow-lg border p-6 ${
                  result.safe
                    ? darkMode ? 'bg-green-900 border-green-700' : 'bg-green-50 border-green-200'
                    : darkMode ? 'bg-red-900 border-red-700' : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className={`text-2xl font-bold ${result.safe ? 'text-green-600' : 'text-red-600'}`}>
                        {result.safe ? '✓ System is in SAFE State' : '✗ System is in UNSAFE State'}
                      </h3>
                      {result.safe && (
                        <p className={`mt-2 ${darkMode ? 'text-green-300' : 'text-green-700'}`}>
                          Safe Sequence: <span className="font-bold">P{result.sequence.join(' → P')}</span>
                        </p>
                      )}
                    </div>
                    <button
                      onClick={exportToCSV}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                    >
                      <Download size={18} />
                      <span>Export CSV</span>
                    </button>
                  </div>
                </div>

                {/* Playback Controls */}
                {result.steps.length > 0 && (
                  <div className={`${cardClass} rounded-xl shadow-lg border p-4`}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold">Step-by-Step Visualization</h3>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                          disabled={currentStep === 0}
                          className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} disabled:opacity-50 transition-colors`}
                        >
                          <SkipBack size={20} />
                        </button>
                        <button
                          onClick={() => setIsPlaying(!isPlaying)}
                          className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
                        >
                          <Play size={20} />
                        </button>
                        <button
                          onClick={() => setCurrentStep(Math.min(result.steps.length - 1, currentStep + 1))}
                          disabled={currentStep === result.steps.length - 1}
                          className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} disabled:opacity-50 transition-colors`}
                        >
                          <SkipForward size={20} />
                        </button>
                        <button
                          onClick={() => { setCurrentStep(0); setIsPlaying(false); }}
                          className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors`}
                        >
                          <RotateCcw size={20} />
                        </button>
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className={`flex items-center justify-between text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-2`}>
                        <span>Step {currentStep + 1} of {result.steps.length}</span>
                        <span>{Math.round((currentStep / (result.steps.length - 1)) * 100)}%</span>
                      </div>
                      <div className={`w-full h-2 ${darkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-full overflow-hidden`}>
                        <div
                          className="h-full bg-indigo-600 transition-all duration-300"
                          style={{ width: `${(currentStep / (result.steps.length - 1)) * 100}%` }}
                        />
                      </div>
                    </div>

                    {result.steps[currentStep] && (
                      <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-4`}>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <h4 className="font-bold mb-2">
                              Process P{result.steps[currentStep].process} - 
                              <span className={result.steps[currentStep].action === 'allocated' ? 'text-green-600' : 'text-blue-600'}>
                                {' '}{result.steps[currentStep].action === 'allocated' ? 'ALLOCATED ✓' : 'CHECKING...'}
                              </span>
                            </h4>
                            <div className="space-y-2 text-sm">
                              <p><span className="font-medium">Need:</span> [{result.steps[currentStep].need.join(', ')}]</p>
                              <p><span className="font-medium">Allocation:</span> [{result.steps[currentStep].allocation.join(', ')}]</p>
                              <p><span className="font-medium">Work (Available):</span> [{result.steps[currentStep].work.join(', ')}]</p>
                            </div>
                          </div>
                          <div className={`${darkMode ? 'bg-gray-600' : 'bg-white'} rounded-lg p-3`}>
                            <p className="text-sm">
                              {result.steps[currentStep].action === 'checking' ? (
                                <>Checking if P{result.steps[currentStep].process} can be allocated. Need ≤ Work?</>
                              ) : (
                                <>Process P{result.steps[currentStep].process} completed! Resources released back to available pool.</>
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Need Matrix */}
                <div className={`${cardClass} rounded-xl shadow-lg border p-4`}>
                  <h4 className="font-bold mb-3">Need Matrix (Max - Allocation)</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr>
                          <th className="p-2"></th>
                          {Array.from({ length: numResources }, (_, i) => (
                            <th key={i} className="p-2">R{i}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {need.map((row, i) => (
                          <tr key={i} className={darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}>
                            <td className="p-2 font-medium">P{i}</td>
                            {row.map((val, j) => (
                              <td key={j} className="p-2 text-center">
                                <span className={`inline-block px-3 py-1 rounded ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                                  {val}
                                </span>
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-t mt-12`}>
        <div className="max-w-7xl mx-auto px-4 py-6 text-center">
          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Built with Next.js & React • Educational Tool for Operating Systems
          </p>
        </div>
      </footer>
    </div>
  );
};

export default BankersAlgorithmVisualizer;
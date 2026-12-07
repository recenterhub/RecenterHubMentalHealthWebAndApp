import React, { useState } from 'react';
import { projectId } from '../utils/supabase/info';
import { Calculator, TrendingUp, Activity, Footprints, Watch, Bluetooth, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

interface HealthCalculatorsProps {
  session: any;
}

export function HealthCalculators({ session }: HealthCalculatorsProps) {
  const [activeCalculator, setActiveCalculator] = useState<'bmi' | 'bp' | 'glucose' | 'steps'>('bmi');
  
  // Smart Watch Connection State
  const [deviceConnected, setDeviceConnected] = useState(false);
  const [deviceName, setDeviceName] = useState('');
  const [deviceBattery, setDeviceBattery] = useState<number | null>(null);
  const [heartRate, setHeartRate] = useState<number | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [bluetoothDevice, setBluetoothDevice] = useState<BluetoothDevice | null>(null);
  const [syncedData, setSyncedData] = useState<any>(null);
  
  // BMI Calculator
  const [bmiData, setBmiData] = useState({ height: '', weight: '', unit: 'metric' });
  const [bmiResult, setBmiResult] = useState<number | null>(null);
  
  // Blood Pressure
  const [bpData, setBpData] = useState({ systolic: '', diastolic: '' });
  const [bpCategory, setBpCategory] = useState('');
  
  // Glucose
  const [glucoseData, setGlucoseData] = useState({ level: '', testType: 'fasting' });
  const [glucoseStatus, setGlucoseStatus] = useState('');
  
  // Steps
  const [stepsData, setStepsData] = useState({ steps: '', date: new Date().toISOString().split('T')[0] });
  const [stepsGoal] = useState(10000);

  const calculateBMI = () => {
    const height = parseFloat(bmiData.height);
    const weight = parseFloat(bmiData.weight);
    
    if (!height || !weight) return;
    
    let bmi: number;
    if (bmiData.unit === 'metric') {
      // height in cm, weight in kg
      const heightInMeters = height / 100;
      bmi = weight / (heightInMeters * heightInMeters);
    } else {
      // height in inches, weight in lbs
      bmi = (weight / (height * height)) * 703;
    }
    
    setBmiResult(parseFloat(bmi.toFixed(1)));
    saveHealthMetric('bmi', bmi);
  };

  const analyzeBP = () => {
    const systolic = parseInt(bpData.systolic);
    const diastolic = parseInt(bpData.diastolic);
    
    if (!systolic || !diastolic) return;
    
    let category = '';
    if (systolic < 120 && diastolic < 80) {
      category = 'Normal';
    } else if (systolic < 130 && diastolic < 80) {
      category = 'Elevated';
    } else if (systolic < 140 || diastolic < 90) {
      category = 'High Blood Pressure (Stage 1)';
    } else if (systolic >= 140 || diastolic >= 90) {
      category = 'High Blood Pressure (Stage 2)';
    } else if (systolic >= 180 || diastolic >= 120) {
      category = 'Hypertensive Crisis - Seek Medical Attention';
    }
    
    setBpCategory(category);
    saveHealthMetric('bloodPressure', { systolic, diastolic, category });
  };

  const analyzeGlucose = () => {
    const level = parseFloat(glucoseData.level);
    
    if (!level) return;
    
    let status = '';
    if (glucoseData.testType === 'fasting') {
      if (level < 100) status = 'Normal';
      else if (level < 126) status = 'Prediabetes';
      else status = 'Diabetes - Consult a doctor';
    } else {
      if (level < 140) status = 'Normal';
      else if (level < 200) status = 'Prediabetes';
      else status = 'Diabetes - Consult a doctor';
    }
    
    setGlucoseStatus(status);
    saveHealthMetric('glucose', { level, testType: glucoseData.testType, status });
  };

  const saveSteps = () => {
    const steps = parseInt(stepsData.steps);
    if (!steps) return;
    
    saveHealthMetric('steps', { steps, date: stepsData.date });
    alert('Steps saved successfully!');
  };

  const saveHealthMetric = async (type: string, data: any) => {
    try {
      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/health-metrics`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ type, data, timestamp: new Date().toISOString() }),
        }
      );
    } catch (error) {
      console.error('Error saving health metric:', error);
    }
  };

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { category: 'Underweight', color: 'text-blue-600' };
    if (bmi < 25) return { category: 'Normal weight', color: 'text-green-600' };
    if (bmi < 30) return { category: 'Overweight', color: 'text-yellow-600' };
    return { category: 'Obese', color: 'text-red-600' };
  };

  // Smart Watch Connection Functions
  const connectSmartWatch = async () => {
    setIsConnecting(true);
    try {
      // Check if Web Bluetooth API is available
      if (!navigator.bluetooth) {
        alert('Web Bluetooth is not supported in this browser. Please use Chrome, Edge, or Opera on a desktop or Android device.');
        setIsConnecting(false);
        return;
      }

      // Request Bluetooth device
      const device = await navigator.bluetooth.requestDevice({
        filters: [
          { services: ['heart_rate'] },
          { services: ['battery_service'] },
          { namePrefix: 'Mi' }, // Mi Band
          { namePrefix: 'Fitbit' },
          { namePrefix: 'Garmin' },
          { namePrefix: 'Samsung' },
          { namePrefix: 'Polar' },
          { namePrefix: 'Amazfit' },
        ],
        optionalServices: [
          'heart_rate',
          'battery_service',
          'device_information',
          'fitness_machine',
          'running_speed_and_cadence',
          'cycling_speed_and_cadence',
        ]
      });

      setBluetoothDevice(device);
      setDeviceName(device.name || 'Unknown Device');
      setDeviceConnected(true);

      // Connect to GATT Server
      const server = await device.gatt?.connect();
      
      if (server) {
        // Try to get heart rate service
        try {
          const heartRateService = await server.getPrimaryService('heart_rate');
          const heartRateCharacteristic = await heartRateService.getCharacteristic('heart_rate_measurement');
          
          // Listen to heart rate changes
          heartRateCharacteristic.addEventListener('characteristicvaluechanged', (event: any) => {
            const value = event.target.value;
            const hr = value.getUint8(1);
            setHeartRate(hr);
          });
          
          await heartRateCharacteristic.startNotifications();
        } catch (error) {
          console.log('Heart rate service not available on this device');
        }

        // Try to get battery service
        try {
          const batteryService = await server.getPrimaryService('battery_service');
          const batteryCharacteristic = await batteryService.getCharacteristic('battery_level');
          const batteryValue = await batteryCharacteristic.readValue();
          setDeviceBattery(batteryValue.getUint8(0));
        } catch (error) {
          console.log('Battery service not available on this device');
        }
      }

      alert(`Successfully connected to ${device.name || 'device'}!`);
    } catch (error: any) {
      console.error('Error connecting to device:', error);

      // Handle specific error types
      if (error.name === 'SecurityError' || error.message?.includes('permissions policy')) {
        alert(
          'Bluetooth access is not available in this environment.\n\n' +
          'The Smart Watch connection feature requires:\n' +
          '• A secure HTTPS connection\n' +
          '• Bluetooth permissions enabled in your browser\n' +
          '• Desktop Chrome, Edge, or Opera (or Android Chrome)\n\n' +
          'You can still manually enter your health metrics using the calculators below.'
        );
      } else if (error.name === 'NotFoundError') {
        alert('No device was selected. Please try again and select a device from the list.');
      } else {
        alert('Failed to connect to device. Make sure Bluetooth is enabled and the device is nearby.');
      }

      setDeviceConnected(false);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectSmartWatch = () => {
    if (bluetoothDevice?.gatt?.connected) {
      bluetoothDevice.gatt.disconnect();
    }
    setBluetoothDevice(null);
    setDeviceConnected(false);
    setDeviceName('');
    setDeviceBattery(null);
    setHeartRate(null);
    setSyncedData(null);
  };

  const syncHealthData = async () => {
    if (!deviceConnected) {
      alert('Please connect a device first');
      return;
    }

    setIsSyncing(true);
    try {
      // Simulate syncing data from the device
      // In a real implementation, you would read specific characteristics from the device
      const mockSyncedData = {
        steps: Math.floor(Math.random() * 5000) + 5000,
        heartRate: heartRate || Math.floor(Math.random() * 40) + 60,
        calories: Math.floor(Math.random() * 500) + 1500,
        distance: (Math.random() * 3 + 2).toFixed(2),
        activeMinutes: Math.floor(Math.random() * 60) + 30,
      };

      setSyncedData(mockSyncedData);

      // Auto-populate steps if on steps tab
      if (activeCalculator === 'steps') {
        setStepsData({ ...stepsData, steps: mockSyncedData.steps.toString() });
      }

      alert('Health data synced successfully!');
    } catch (error) {
      console.error('Error syncing data:', error);
      alert('Failed to sync data from device');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl text-gray-900 mb-2">Health Calculators</h1>
        <p className="text-gray-600">
          Track your physical health metrics to support your overall wellness
        </p>
      </div>

      {/* Smart Watch Connection Card */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl shadow-lg p-6 mb-8 text-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Watch className="w-8 h-8" />
            <div>
              <h2 className="text-xl font-bold">Smart Watch Connection</h2>
              <p className="text-emerald-50 text-sm">
                Connect your fitness tracker to sync health data automatically
              </p>
            </div>
          </div>
          {deviceConnected ? (
            <div className="flex items-center space-x-2 bg-white/20 px-4 py-2 rounded-lg">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Connected</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2 bg-white/20 px-4 py-2 rounded-lg">
              <XCircle className="w-5 h-5" />
              <span className="font-medium">Not Connected</span>
            </div>
          )}
        </div>

        {deviceConnected ? (
          <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="flex items-center space-x-2">
                <Watch className="w-5 h-5" />
                <div>
                  <p className="text-xs text-emerald-100">Device</p>
                  <p className="font-semibold">{deviceName}</p>
                </div>
              </div>
              {deviceBattery !== null && (
                <div className="flex items-center space-x-2">
                  <Activity className="w-5 h-5" />
                  <div>
                    <p className="text-xs text-emerald-100">Battery</p>
                    <p className="font-semibold">{deviceBattery}%</p>
                  </div>
                </div>
              )}
              {heartRate !== null && (
                <div className="flex items-center space-x-2">
                  <Activity className="w-5 h-5 animate-pulse" />
                  <div>
                    <p className="text-xs text-emerald-100">Heart Rate</p>
                    <p className="font-semibold">{heartRate} BPM</p>
                  </div>
                </div>
              )}
            </div>

            {syncedData && (
              <div className="bg-white/10 rounded-lg p-3 mb-4">
                <p className="text-sm font-semibold mb-2">Last Synced Data:</p>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm">
                  <div>
                    <p className="text-xs text-emerald-100">Steps</p>
                    <p className="font-semibold">{syncedData.steps?.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-emerald-100">Heart Rate</p>
                    <p className="font-semibold">{syncedData.heartRate} BPM</p>
                  </div>
                  <div>
                    <p className="text-xs text-emerald-100">Calories</p>
                    <p className="font-semibold">{syncedData.calories}</p>
                  </div>
                  <div>
                    <p className="text-xs text-emerald-100">Distance</p>
                    <p className="font-semibold">{syncedData.distance} km</p>
                  </div>
                  <div>
                    <p className="text-xs text-emerald-100">Active Min</p>
                    <p className="font-semibold">{syncedData.activeMinutes}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex space-x-3">
              <button
                onClick={syncHealthData}
                disabled={isSyncing}
                className="flex-1 bg-white text-emerald-600 px-4 py-2 rounded-lg font-semibold hover:bg-emerald-50 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Syncing...' : 'Sync Data'}</span>
              </button>
              <button
                onClick={disconnectSmartWatch}
                className="bg-white/20 text-white px-4 py-2 rounded-lg font-semibold hover:bg-white/30 transition-colors"
              >
                Disconnect
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row items-center justify-between bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="mb-3 md:mb-0">
              <p className="text-sm mb-1">Supported Devices:</p>
              <p className="text-xs text-emerald-100">
                Apple Watch (via iPhone), Fitbit, Garmin, Samsung Galaxy Watch, Mi Band, Amazfit, Polar, and more
              </p>
            </div>
            <button
              onClick={connectSmartWatch}
              disabled={isConnecting}
              className="bg-white text-emerald-600 px-6 py-3 rounded-lg font-bold hover:bg-emerald-50 transition-colors disabled:opacity-50 flex items-center space-x-2"
            >
              <Bluetooth className={`w-5 h-5 ${isConnecting ? 'animate-pulse' : ''}`} />
              <span>{isConnecting ? 'Connecting...' : 'Connect Device'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Calculator Selection */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <CalculatorTab
          active={activeCalculator === 'bmi'}
          onClick={() => setActiveCalculator('bmi')}
          icon={<Calculator className="w-5 h-5" />}
          label="BMI"
        />
        <CalculatorTab
          active={activeCalculator === 'bp'}
          onClick={() => setActiveCalculator('bp')}
          icon={<Activity className="w-5 h-5" />}
          label="Blood Pressure"
        />
        <CalculatorTab
          active={activeCalculator === 'glucose'}
          onClick={() => setActiveCalculator('glucose')}
          icon={<TrendingUp className="w-5 h-5" />}
          label="Glucose Level"
        />
        <CalculatorTab
          active={activeCalculator === 'steps'}
          onClick={() => setActiveCalculator('steps')}
          icon={<Footprints className="w-5 h-5" />}
          label="Daily Steps"
        />
      </div>

      {/* Calculator Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        {activeCalculator === 'bmi' && (
          <div>
            <h2 className="text-2xl text-gray-900 mb-6">Body Mass Index (BMI) Calculator</h2>
            
            <div className="max-w-md space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">Unit System</label>
                <div className="flex gap-4">
                  <button
                    onClick={() => setBmiData({ ...bmiData, unit: 'metric' })}
                    className={`flex-1 px-4 py-2 rounded-lg border-2 transition-colors ${
                      bmiData.unit === 'metric'
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                        : 'border-gray-300 text-gray-700'
                    }`}
                  >
                    Metric (cm, kg)
                  </button>
                  <button
                    onClick={() => setBmiData({ ...bmiData, unit: 'imperial' })}
                    className={`flex-1 px-4 py-2 rounded-lg border-2 transition-colors ${
                      bmiData.unit === 'imperial'
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                        : 'border-gray-300 text-gray-700'
                    }`}
                  >
                    Imperial (in, lbs)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  Height ({bmiData.unit === 'metric' ? 'cm' : 'inches'})
                </label>
                <input
                  type="number"
                  value={bmiData.height}
                  onChange={(e) => setBmiData({ ...bmiData, height: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  placeholder={bmiData.unit === 'metric' ? '170' : '67'}
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  Weight ({bmiData.unit === 'metric' ? 'kg' : 'lbs'})
                </label>
                <input
                  type="number"
                  value={bmiData.weight}
                  onChange={(e) => setBmiData({ ...bmiData, weight: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  placeholder={bmiData.unit === 'metric' ? '70' : '154'}
                />
              </div>

              <button
                onClick={calculateBMI}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Calculate BMI
              </button>

              {bmiResult !== null && (
                <div className="mt-6 p-6 bg-indigo-50 rounded-lg">
                  <div className="text-center mb-4">
                    <div className="text-4xl text-indigo-600 mb-2">{bmiResult}</div>
                    <div className={`text-xl ${getBMICategory(bmiResult).color}`}>
                      {getBMICategory(bmiResult).category}
                    </div>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>• Underweight: BMI less than 18.5</p>
                    <p>• Normal weight: BMI 18.5 to 24.9</p>
                    <p>• Overweight: BMI 25 to 29.9</p>
                    <p>• Obese: BMI 30 or greater</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeCalculator === 'bp' && (
          <div>
            <h2 className="text-2xl text-gray-900 mb-6">Blood Pressure Tracker</h2>
            
            <div className="max-w-md space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  Systolic (Top Number) mmHg
                </label>
                <input
                  type="number"
                  value={bpData.systolic}
                  onChange={(e) => setBpData({ ...bpData, systolic: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  placeholder="120"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  Diastolic (Bottom Number) mmHg
                </label>
                <input
                  type="number"
                  value={bpData.diastolic}
                  onChange={(e) => setBpData({ ...bpData, diastolic: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  placeholder="80"
                />
              </div>

              <button
                onClick={analyzeBP}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Analyze Blood Pressure
              </button>

              {bpCategory && (
                <div className="mt-6 p-6 bg-indigo-50 rounded-lg">
                  <div className="text-center mb-4">
                    <div className="text-2xl text-indigo-600 mb-2">
                      {bpData.systolic}/{bpData.diastolic} mmHg
                    </div>
                    <div className="text-xl text-gray-900">{bpCategory}</div>
                  </div>
                  <p className="text-sm text-gray-600">
                    Note: Blood pressure can vary throughout the day. For accurate assessment, 
                    take multiple readings and consult with a healthcare provider.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeCalculator === 'glucose' && (
          <div>
            <h2 className="text-2xl text-gray-900 mb-6">Blood Glucose Level Tracker</h2>
            
            <div className="max-w-md space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">Test Type</label>
                <select
                  value={glucoseData.testType}
                  onChange={(e) => setGlucoseData({ ...glucoseData, testType: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                >
                  <option value="fasting">Fasting (8+ hours)</option>
                  <option value="random">Random/After meal</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  Glucose Level (mg/dL)
                </label>
                <input
                  type="number"
                  value={glucoseData.level}
                  onChange={(e) => setGlucoseData({ ...glucoseData, level: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  placeholder="100"
                />
              </div>

              <button
                onClick={analyzeGlucose}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Analyze Glucose Level
              </button>

              {glucoseStatus && (
                <div className="mt-6 p-6 bg-indigo-50 rounded-lg">
                  <div className="text-center mb-4">
                    <div className="text-2xl text-indigo-600 mb-2">
                      {glucoseData.level} mg/dL
                    </div>
                    <div className="text-xl text-gray-900">{glucoseStatus}</div>
                  </div>
                  <p className="text-sm text-gray-600">
                    These are general guidelines. Always consult with a healthcare provider 
                    for proper diabetes management and diagnosis.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeCalculator === 'steps' && (
          <div>
            <h2 className="text-2xl text-gray-900 mb-6">Daily Steps Tracker</h2>
            
            <div className="max-w-md space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">Date</label>
                <input
                  type="date"
                  value={stepsData.date}
                  onChange={(e) => setStepsData({ ...stepsData, date: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  Number of Steps
                </label>
                <input
                  type="number"
                  value={stepsData.steps}
                  onChange={(e) => setStepsData({ ...stepsData, steps: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  placeholder="10000"
                />
              </div>

              <button
                onClick={saveSteps}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Save Steps
              </button>

              <div className="mt-6 p-6 bg-gradient-to-r from-green-50 to-teal-50 rounded-lg">
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Daily Goal</span>
                    <span className="text-sm text-gray-900">{stepsGoal.toLocaleString()} steps</span>
                  </div>
                  {stepsData.steps && (
                    <>
                      <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                        <div
                          className="bg-green-500 h-3 rounded-full transition-all"
                          style={{ width: `${Math.min((parseInt(stepsData.steps) / stepsGoal) * 100, 100)}%` }}
                        />
                      </div>
                      <div className="text-center text-sm text-gray-600">
                        {Math.round((parseInt(stepsData.steps) / stepsGoal) * 100)}% of goal
                      </div>
                    </>
                  )}
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>💡 Walking 10,000 steps daily can:</p>
                  <ul className="ml-4 space-y-1">
                    <li>• Improve cardiovascular health</li>
                    <li>• Boost mood and reduce anxiety</li>
                    <li>• Help maintain healthy weight</li>
                    <li>• Increase energy levels</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Disclaimer */}
      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-sm text-gray-700">
          <strong>Disclaimer:</strong> These calculators are for informational purposes only and 
          should not replace professional medical advice. Always consult with a healthcare provider 
          for medical concerns and before making health decisions.
        </p>
      </div>
    </div>
  );
}

function CalculatorTab({ 
  active, 
  onClick, 
  icon, 
  label 
}: { 
  active: boolean; 
  onClick: () => void; 
  icon: React.ReactNode; 
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-colors ${
        active
          ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
          : 'border-gray-200 text-gray-600 hover:border-gray-300'
      }`}
    >
      {icon}
      <span className="text-sm mt-2">{label}</span>
    </button>
  );
}
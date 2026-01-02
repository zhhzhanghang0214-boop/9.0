
import React, { useState, useEffect } from 'react';
import { 
  ScanLine, 
  Plus, 
  Droplets, 
  Sprout, 
  Settings, 
  ChevronRight, 
  Thermometer,
  ArrowRight,
  User,
  History,
  Info,
  Battery,
  Waves,
  Camera
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

import { api } from './services/api';
import { Pot, UserSession, ViewState, PotSettings } from './types';
import { Button, Card, Header, ProgressRing, Slider, Toggle, Toast } from './components/Components';

// Dashboard specific tabs
type DashboardTab = 'DEVICES' | 'APP_SETTINGS';

export default function App() {
  const [view, setView] = useState<ViewState>('BOOT');
  const [activeTab, setActiveTab] = useState<DashboardTab>('DEVICES');
  const [session, setSession] = useState<UserSession | null>(null);
  const [pots, setPots] = useState<Pot[]>([]);
  const [selectedPotId, setSelectedPotId] = useState<string | null>(null);
  const [historyMode, setHistoryMode] = useState<'MOISTURE' | 'TEMPERATURE'>('MOISTURE');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; show: boolean }>({ message: '', show: false });

  const selectedPot = pots.find(p => p.id === selectedPotId);

  useEffect(() => {
    const initApp = async () => {
      const storedSession = api.getStoredSession();
      if (storedSession) {
        try {
          const storedPots = await api.getPots();
          setSession(storedSession);
          if (storedPots.length > 0) {
            setPots(storedPots);
          }
          setView('DASHBOARD');
          return;
        } catch (e) {
          console.error("Failed to restore session data", e);
        }
      }
      setView('LOGIN');
    };
    initApp();
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const sessionData = await api.loginWithQRCode('mock_qr_data');
      setSession(sessionData);
      const potsData = await api.getPots();
      setPots(potsData);
      setView('DASHBOARD');
      setActiveTab('DEVICES');
      showToast("Device successfully bound!");
    } catch (error) {
      alert("Failed to bind device.");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message: string) => {
    setToast({ message, show: true });
  };

  const handleUpdateSettings = async (newSettings: PotSettings) => {
    if (!selectedPotId) return;
    setLoading(true);
    try {
      const updated = await api.updateSettings(selectedPotId, newSettings);
      setPots(pots.map(p => p.id === selectedPotId ? updated : p));
      showToast("Settings updated successfully");
    } catch (e) {
      alert("Failed to update settings");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDevice = async () => {
    if (!selectedPotId) return;
    if (window.confirm("Are you sure you want to remove this device?")) {
      setLoading(true);
      try {
        await api.deletePot(selectedPotId);
        const data = await api.getPots();
        setPots(data);
        setSelectedPotId(null);
        setView('DASHBOARD');
        showToast("Device removed");
      } catch (e) {
        alert("Failed to delete device");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleLogout = () => {
    api.logout();
    setSession(null);
    setPots([]);
    setView('LOGIN');
  };

  const DashboardView = () => (
    <div className="flex flex-col h-full bg-gray-50 overflow-hidden">
      <Header title={activeTab === 'DEVICES' ? 'My Garden' : 'Settings'} />
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'DEVICES' ? (
          <div className="p-4 space-y-4 pb-8">
            {pots.map(pot => (
              <Card key={pot.id} onClick={() => { setSelectedPotId(pot.id); setView('DETAIL'); }} className="flex items-center gap-4">
                <img src={pot.image} alt={pot.name} className="w-20 h-20 rounded-2xl object-cover bg-gray-100"/>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 text-lg truncate">{pot.name}</h3>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center gap-1 text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full"><Droplets className="w-3 h-3" />{pot.soilMoisture}%</div>
                    <div className="flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-full"><Thermometer className="w-3 h-3" />{pot.temperature}°C</div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300" />
              </Card>
            ))}
            <button 
              onClick={handleLogin}
              className="w-full py-4 border-2 border-dashed border-gray-300 rounded-3xl text-gray-400 font-medium flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors"
            >
              <Plus className="w-5 h-5" /> Add New Device
            </button>
          </div>
        ) : (
          <div className="p-4 space-y-6">
            <Card className="flex items-center gap-4">
               <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                 <User className="w-6 h-6" />
               </div>
               <div>
                 <p className="text-sm text-gray-500 font-medium">Account</p>
                 <p className="text-gray-900 font-bold">{session?.userName}</p>
               </div>
            </Card>
            <div className="space-y-2">
              <Button variant="secondary" onClick={() => {}} className="justify-start">Support Center</Button>
              <Button variant="secondary" onClick={() => {}} className="justify-start">Firmware Update</Button>
              <Button variant="danger" onClick={handleLogout} className="justify-start mt-8">Logout</Button>
            </div>
          </div>
        )}
      </div>
      <div className="bg-white border-t border-gray-100 flex justify-around p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <button onClick={() => setActiveTab('DEVICES')} className={`flex flex-col items-center gap-1 ${activeTab === 'DEVICES' ? 'text-emerald-600' : 'text-gray-400'}`}>
          <Sprout className="w-6 h-6" />
          <span className="text-[10px] font-bold">GARDEN</span>
        </button>
        <button onClick={() => setActiveTab('APP_SETTINGS')} className={`flex flex-col items-center gap-1 ${activeTab === 'APP_SETTINGS' ? 'text-emerald-600' : 'text-gray-400'}`}>
          <Settings className="w-6 h-6" />
          <span className="text-[10px] font-bold">SETTINGS</span>
        </button>
      </div>
    </div>
  );

  const DetailView = () => {
    if (!selectedPot) return null;
    return (
      <div className="flex flex-col h-full bg-gray-50">
        <Header 
          title={selectedPot.name} 
          onBack={() => setView('DASHBOARD')} 
          rightAction={<button onClick={() => setView('SETTINGS')} className="p-2 text-gray-600"><Settings className="w-6 h-6" /></button>}
        />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="relative h-64 rounded-3xl overflow-hidden shadow-lg">
            <img src={selectedPot.image} className="w-full h-full object-cover" alt={selectedPot.name} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
              <div>
                <h2 className="text-white text-2xl font-bold">{selectedPot.name}</h2>
                <p className="text-white/80 text-sm font-medium">Bound on {selectedPot.bindDate}</p>
              </div>
              <button className="bg-white/20 backdrop-blur-md p-3 rounded-2xl text-white hover:bg-white/30 transition-colors">
                <Camera className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Card className="flex flex-col items-center gap-3 py-6">
              <ProgressRing 
                percentage={selectedPot.soilMoisture} 
                icon={<Droplets className="w-5 h-5 text-blue-500" />} 
                color="text-blue-500"
              />
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Moisture</span>
            </Card>
            <Card className="flex flex-col items-center gap-3 py-6">
              <ProgressRing 
                percentage={selectedPot.waterLevel} 
                icon={<Waves className="w-5 h-5 text-cyan-500" />} 
                color="text-cyan-500"
              />
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Water Level</span>
            </Card>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Card className="flex items-center gap-3">
              <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                <Thermometer className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase">Temp</p>
                <p className="font-bold text-gray-900">{selectedPot.temperature}°C</p>
              </div>
            </Card>
            <Card className="flex items-center gap-3">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                <Battery className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase">Battery</p>
                <p className="font-bold text-gray-900">{selectedPot.batteryLevel}%</p>
              </div>
            </Card>
          </div>

          <Button variant="secondary" onClick={() => setView('HISTORY')} className="gap-3">
            <History className="w-5 h-5" /> View Growth History
          </Button>
          <Button variant="secondary" onClick={() => setView('DEVICE_INFO')} className="gap-3">
            <Info className="w-5 h-5" /> Device Information
          </Button>
        </div>
      </div>
    );
  };

  const SettingsView = () => {
    if (!selectedPot) return null;
    const [localSettings, setLocalSettings] = useState(selectedPot.settings);

    return (
      <div className="flex flex-col h-full bg-gray-50">
        <Header title="Device Settings" onBack={() => setView('DETAIL')} />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <Card>
            <Slider 
              label="Start Watering Threshold" 
              value={localSettings.startWateringThreshold} 
              min={0} max={80} unit="%" 
              onChange={(v) => setLocalSettings({...localSettings, startWateringThreshold: v})}
            />
            <Slider 
              label="Stop Watering Threshold" 
              value={localSettings.stopWateringThreshold} 
              min={10} max={95} unit="%" 
              onChange={(v) => setLocalSettings({...localSettings, stopWateringThreshold: v})}
            />
          </Card>
          
          <Card className="divide-y divide-gray-50">
            <Toggle label="Auto-stop when finished" checked={localSettings.autoStop} onChange={(v) => setLocalSettings({...localSettings, autoStop: v})} />
            <Toggle label="Indicator Light" checked={localSettings.indicatorLight} onChange={(v) => setLocalSettings({...localSettings, indicatorLight: v})} />
          </Card>

          <Card>
             <Slider 
              label="Single Water Volume" 
              value={localSettings.singleWaterVolume} 
              min={5} max={20} unit="ml" 
              onChange={(v) => setLocalSettings({...localSettings, singleWaterVolume: v})}
            />
          </Card>

          <Button onClick={() => handleUpdateSettings(localSettings)} isLoading={loading}>Save Settings</Button>
          <Button variant="danger" onClick={handleDeleteDevice} className="mt-4">Remove Device</Button>
        </div>
      </div>
    );
  };

  const HistoryView = () => {
    if (!selectedPot) return null;
    const data = historyMode === 'MOISTURE' ? selectedPot.history : selectedPot.temperatureHistory;
    const chartData = data.map(pt => ({
      time: new Date(pt.timestamp).getHours() + ':00',
      val: pt.value
    }));

    return (
      <div className="flex flex-col h-full bg-gray-50">
        <Header title="Growth History" onBack={() => setView('DETAIL')} />
        <div className="flex-1 p-4 overflow-y-auto">
          <div className="flex gap-2 mb-6">
            <button 
              onClick={() => setHistoryMode('MOISTURE')} 
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${historyMode === 'MOISTURE' ? 'bg-blue-500 text-white shadow-md' : 'bg-white text-gray-500'}`}
            >
              Moisture %
            </button>
            <button 
              onClick={() => setHistoryMode('TEMPERATURE')} 
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${historyMode === 'TEMPERATURE' ? 'bg-amber-500 text-white shadow-md' : 'bg-white text-gray-500'}`}
            >
              Temp °C
            </button>
          </div>

          <Card className="h-80 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={historyMode === 'MOISTURE' ? "#3b82f6" : "#f59e0b"} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={historyMode === 'MOISTURE' ? "#3b82f6" : "#f59e0b"} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#9ca3af'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#9ca3af'}} />
                <Tooltip />
                <Area type="monotone" dataKey="val" stroke={historyMode === 'MOISTURE' ? "#3b82f6" : "#f59e0b"} strokeWidth={3} fillOpacity={1} fill="url(#colorVal)" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          <p className="mt-6 text-sm text-gray-500 text-center font-medium">Last 24 hours of data analysis</p>
        </div>
      </div>
    );
  };

  const DeviceInfoView = () => {
    if (!selectedPot) return null;
    return (
      <div className="flex flex-col h-full bg-gray-50">
        <Header title="Device Info" onBack={() => setView('DETAIL')} />
        <div className="flex-1 p-4 space-y-4 overflow-y-auto">
          <Card className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-sm text-gray-500 font-medium">Serial Number</span>
              <span className="text-sm text-gray-900 font-bold">{selectedPot.deviceSerialNumber}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-sm text-gray-500 font-medium">Anonymous ID</span>
              <span className="text-sm text-gray-900 font-bold">{selectedPot.anonymousId}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-gray-500 font-medium">Binding Date</span>
              <span className="text-sm text-gray-900 font-bold">{selectedPot.bindDate}</span>
            </div>
          </Card>
          <Card>
            <p className="text-xs text-gray-400 leading-relaxed font-medium">
              This device is a SmartFlora Gen 2 Smart Pot. It monitors soil moisture, ambient temperature, and water reservoir levels in real-time.
            </p>
          </Card>
        </div>
      </div>
    );
  };

  const renderView = () => {
    switch (view) {
      case 'BOOT':
        return (
          <div className="flex flex-col items-center justify-center h-full bg-white gap-6">
            <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-emerald-200 animate-pulse">
              <Sprout className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">SmartFlora</h1>
          </div>
        );
      case 'LOGIN':
        return (
          <div className="flex flex-col h-full bg-white p-8">
            <div className="flex-1 flex flex-col items-center justify-center gap-12">
              <div className="text-center space-y-4">
                <div className="w-24 h-24 bg-emerald-50 text-emerald-600 rounded-[2rem] flex items-center justify-center mx-auto">
                  <ScanLine className="w-12 h-12" />
                </div>
                <h1 className="text-3xl font-black text-gray-900 tracking-tight">Connect Device</h1>
                <p className="text-gray-500 font-medium">Scan the QR code on your SmartFlora device to begin gardening</p>
              </div>
              
              <div className="w-full relative aspect-square max-w-[280px] bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-200 flex items-center justify-center">
                <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-emerald-500 rounded-tl-[3rem]" />
                <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-emerald-500 rounded-tr-[3rem]" />
                <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-emerald-500 rounded-bl-[3rem]" />
                <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-emerald-500 rounded-br-[3rem]" />
                <ScanLine className="w-32 h-32 text-gray-200" />
              </div>
            </div>
            <Button onClick={handleLogin} isLoading={loading} className="mt-auto h-16 text-lg">
              Scan QR Code <ArrowRight className="w-5 h-5 ml-1" />
            </Button>
          </div>
        );
      case 'DASHBOARD': return <DashboardView />;
      case 'DETAIL': return <DetailView />;
      case 'SETTINGS': return <SettingsView />;
      case 'HISTORY': return <HistoryView />;
      case 'DEVICE_INFO': return <DeviceInfoView />;
      default: return null;
    }
  };

  return (
    <div className="max-w-md mx-auto h-screen bg-white relative overflow-hidden flex flex-col">
      {renderView()}
      <Toast 
        message={toast.message} 
        show={toast.show} 
        onClose={() => setToast({ ...toast, show: false })} 
      />
    </div>
  );
}

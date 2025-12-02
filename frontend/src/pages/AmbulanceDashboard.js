import React, { useState, useEffect } from 'react';
import { useAuth } from '../utils/AuthContext';
import { emergency, bloodBank } from '../utils/api';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import { LogOut, Ambulance, QrCode, Droplet, Activity } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import GradientOrbs from '../components/GradientOrbs';
import GridBackground from '../components/GridBackground';

const AmbulanceDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('emergency');
  const [qrScannerActive, setQrScannerActive] = useState(false);
  const [emergencyData, setEmergencyData] = useState(null);
  const [bloodBanks, setBloodBanks] = useState([]);
  const [searchBloodGroup, setSearchBloodGroup] = useState('');

  useEffect(() => {
    loadBloodBanks();
  }, []);

  const loadBloodBanks = async () => {
    try {
      const response = await bloodBank.getAll();
      setBloodBanks(response.data);
    } catch (error) {
      toast.error('Failed to load blood banks');
    }
  };

  const handleScanEmergencyQr = async () => {
    try {
      const html5QrCode = new Html5Qrcode('emergency-qr-reader');
      await html5QrCode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 250 },
        async (decodedText) => {
          const qrData = JSON.parse(decodedText);
          const response = await emergency.scanQr({ qr_data: qrData });
          setEmergencyData(response.data);
          html5QrCode.stop();
          setQrScannerActive(false);
          toast.success('Emergency data retrieved');
        },
        (errorMessage) => {
          console.log(errorMessage);
        }
      );
      setQrScannerActive(true);
    } catch (error) {
      toast.error('Failed to start QR scanner');
    }
  };

  const searchBloodBanks = async () => {
    try {
      const response = await bloodBank.search(searchBloodGroup);
      setBloodBanks(response.data);
    } catch (error) {
      toast.error('Failed to search blood banks');
    }
  };

  return (
    <div className="min-h-screen relative" style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f0fdfa 50%, #e0f2fe 100%)' }}>
      <GridBackground />
      <GradientOrbs />
      <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200/50 sticky top-0 z-40 relative">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Activity className="w-8 h-8 text-teal-700" />
            <div>
              <h1 className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
                MediTrust AI
              </h1>
              <p className="text-sm text-slate-500">Ambulance Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-slate-900" data-testid="user-name">{user.name}</p>
            </div>
            <Button onClick={logout} data-testid="logout-btn" variant="outline" className="rounded-full">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        <div className="flex gap-2 mb-6">
          {[
            { id: 'emergency', label: 'Emergency Scan', icon: QrCode },
            { id: 'blood-bank', label: 'Blood Bank', icon: Droplet }
          ].map(tab => (
            <Button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              data-testid={`tab-${tab.id}`}
              variant={activeTab === tab.id ? 'default' : 'outline'}
              className={`rounded-full ${
                activeTab === tab.id ? 'bg-teal-700 text-white' : 'bg-white text-slate-700 hover:bg-teal-50'
              }`}
            >
              <tab.icon className="w-4 h-4 mr-2" />
              {tab.label}
            </Button>
          ))}
        </div>

        {activeTab === 'emergency' && (
          <Card className="p-6 max-w-2xl mx-auto glass-card hover-lift relative z-10">
            <h3 className="text-2xl font-semibold mb-6 flex items-center">
              <Ambulance className="w-6 h-6 mr-2 text-red-600" />
              Emergency Patient Scan
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              Scan patient QR code to access emergency medical information
            </p>
            
            {!qrScannerActive && !emergencyData && (
              <Button
                onClick={handleScanEmergencyQr}
                data-testid="start-emergency-scan-btn"
                className="w-full bg-red-600 hover:bg-red-700 text-white rounded-full py-8"
              >
                <QrCode className="w-6 h-6 mr-2" />
                Start Emergency Scanner
              </Button>
            )}
            
            {qrScannerActive && <div id="emergency-qr-reader" className="w-full" data-testid="emergency-qr-scanner"></div>}
            
            {emergencyData && (
              <div data-testid="emergency-data" className="space-y-4">
                <Badge className="bg-red-100 text-red-700">EMERGENCY ACCESS</Badge>
                <Card className="p-4 border-red-200 bg-red-50/50">
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-slate-500">Patient Name</p>
                      <p className="font-medium text-lg">{emergencyData.name}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">Blood Group</p>
                      <Badge variant="outline" className="text-base">{emergencyData.blood_group}</Badge>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">Allergies</p>
                      <p className="text-sm">{emergencyData.allergies.join(', ')}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">Critical Conditions</p>
                      <p className="text-sm">{emergencyData.critical_conditions.join(', ')}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">Emergency Contact</p>
                      <p className="text-sm font-medium">{emergencyData.emergency_contact}</p>
                    </div>
                  </div>
                </Card>
                <Button
                  onClick={() => {
                    setEmergencyData(null);
                    setQrScannerActive(false);
                  }}
                  data-testid="scan-another-emergency-btn"
                  variant="outline"
                  className="w-full rounded-full"
                >
                  Scan Another Patient
                </Button>
              </div>
            )}
          </Card>
        )}

        {activeTab === 'blood-bank' && (
          <Card className="p-6 glass-card hover-lift relative z-10">
            <h3 className="text-2xl font-semibold mb-6">Emergency Blood Bank Search</h3>
            <div className="flex gap-2 mb-6">
              <Input
                value={searchBloodGroup}
                onChange={(e) => setSearchBloodGroup(e.target.value)}
                placeholder="Blood group (e.g., O+)"
                data-testid="blood-group-search-input"
                className="max-w-xs"
              />
              <Button
                onClick={searchBloodBanks}
                data-testid="search-blood-btn"
                className="bg-teal-700 hover:bg-teal-800 rounded-full"
              >
                Search
              </Button>
              <Button
                onClick={loadBloodBanks}
                data-testid="show-all-blood-btn"
                variant="outline"
                className="rounded-full"
              >
                Show All
              </Button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full" data-testid="blood-bank-table">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3 text-sm font-medium text-slate-500">Hospital</th>
                    <th className="text-left p-3 text-sm font-medium text-slate-500">Blood Group</th>
                    <th className="text-left p-3 text-sm font-medium text-slate-500">Units Available</th>
                  </tr>
                </thead>
                <tbody>
                  {bloodBanks.map((bank) => (
                    <tr key={bank.id} className="border-b hover:bg-slate-50" data-testid={`blood-bank-row-${bank.id}`}>
                      <td className="p-3 text-sm font-medium">{bank.hospital_name}</td>
                      <td className="p-3 text-sm">
                        <Badge variant="outline" className="font-medium">{bank.blood_group}</Badge>
                      </td>
                      <td className="p-3 text-sm">
                        <span className={`font-semibold ${
                          bank.units_available > 10 ? 'text-emerald-700' :
                          bank.units_available > 5 ? 'text-amber-700' : 'text-red-700'
                        }`}>
                          {bank.units_available} units
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AmbulanceDashboard;
import React, { useState, useEffect } from 'react';
import { useAuth } from '../utils/AuthContext';
import { lab } from '../utils/api';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import { LogOut, FlaskConical, Activity, Microscope } from 'lucide-react';
import GradientOrbs from '../components/GradientOrbs';
import GridBackground from '../components/GridBackground';

const LabDashboard = () => {
  const { user, logout } = useAuth();
  const [labRequests, setLabRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [resultForm, setResultForm] = useState({
    lab_request_id: '',
    test_measurements: {},
    observations: ''
  });
  const [measurementInput, setMeasurementInput] = useState({ key: '', value: '' });

  useEffect(() => {
    loadLabRequests();
  }, []);

  const loadLabRequests = async () => {
    try {
      const response = await lab.getRequests();
      setLabRequests(response.data.filter(r => r.status === 'pending'));
    } catch (error) {
      toast.error('Failed to load lab requests');
    }
  };

  const addMeasurement = () => {
    if (measurementInput.key && measurementInput.value) {
      setResultForm({
        ...resultForm,
        test_measurements: {
          ...resultForm.test_measurements,
          [measurementInput.key]: measurementInput.value
        }
      });
      setMeasurementInput({ key: '', value: '' });
    }
  };

  const handleSubmitResult = async () => {
    try {
      await lab.submitResults(resultForm);
      toast.success('Lab result submitted successfully');
      setResultForm({ lab_request_id: '', test_measurements: {}, observations: '' });
      setSelectedRequest(null);
      loadLabRequests();
    } catch (error) {
      toast.error('Failed to submit lab result');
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
              <p className="text-sm text-slate-500">Lab Dashboard</p>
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 glass-card hover-lift relative z-10">
            <h3 className="text-2xl font-semibold mb-6 flex items-center">
              <Microscope className="w-6 h-6 mr-2 text-teal-700" />
              Pending Lab Requests
            </h3>
            <div className="space-y-3">
              {labRequests.length === 0 && (
                <p className="text-center text-slate-500 py-12">No pending requests</p>
              )}
              {labRequests.map((request) => (
                <Card
                  key={request.id}
                  className="p-4 border cursor-pointer hover:border-teal-500 transition-colors"
                  onClick={() => {
                    setSelectedRequest(request);
                    setResultForm({ ...resultForm, lab_request_id: request.id });
                  }}
                  data-testid={`lab-request-${request.id}`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">{request.test_type}</p>
                      <p className="text-sm text-slate-500">Patient: {request.patient_did?.substring(0, 20)}...</p>
                      <p className="text-sm text-slate-500">Doctor: {request.doctor_did?.substring(0, 20)}...</p>
                    </div>
                    <Badge className="bg-amber-100 text-amber-700">Pending</Badge>
                  </div>
                </Card>
              ))}
            </div>
          </Card>

          <Card className="p-6 glass-card hover-lift relative z-10">
            {selectedRequest ? (
              <div data-testid="result-form">
                <h3 className="text-2xl font-semibold mb-6">Submit Lab Result</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Test Type</p>
                    <p className="font-medium">{selectedRequest.test_type}</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Test Measurements</label>
                    <div className="space-y-2 mb-3">
                      {Object.entries(resultForm.test_measurements).map(([key, value]) => (
                        <div key={key} className="p-2 bg-slate-50 rounded text-sm">
                          {key}: {value}
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        value={measurementInput.key}
                        onChange={(e) => setMeasurementInput({ ...measurementInput, key: e.target.value })}
                        placeholder="Measurement name"
                        data-testid="measurement-key-input"
                      />
                      <Input
                        value={measurementInput.value}
                        onChange={(e) => setMeasurementInput({ ...measurementInput, value: e.target.value })}
                        placeholder="Value"
                        data-testid="measurement-value-input"
                      />
                    </div>
                    <Button
                      onClick={addMeasurement}
                      data-testid="add-measurement-btn"
                      variant="outline"
                      className="mt-2 w-full rounded-full"
                    >
                      Add Measurement
                    </Button>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Observations</label>
                    <Textarea
                      value={resultForm.observations}
                      onChange={(e) => setResultForm({ ...resultForm, observations: e.target.value })}
                      placeholder="Clinical observations and notes"
                      data-testid="observations-input"
                      rows={4}
                    />
                  </div>
                  
                  <Button
                    onClick={handleSubmitResult}
                    data-testid="submit-result-btn"
                    disabled={Object.keys(resultForm.test_measurements).length === 0 || !resultForm.observations}
                    className="w-full bg-teal-700 hover:bg-teal-800 rounded-full py-6"
                  >
                    <FlaskConical className="w-4 h-4 mr-2" />
                    Submit Result & Issue VC
                  </Button>
                  
                  <p className="text-xs text-slate-500 text-center">
                    A Verifiable Credential will be issued upon submission
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <FlaskConical className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-500">Select a lab request to submit results</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default LabDashboard;
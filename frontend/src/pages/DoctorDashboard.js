import React, { useState, useEffect } from 'react';
import { useAuth } from '../utils/AuthContext';
import { reports, lab, prescriptions } from '../utils/api';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import { LogOut, FileText, QrCode, FlaskConical, Pill, Activity } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import QRCode from 'react-qr-code';
import GradientOrbs from '../components/GradientOrbs';
import GridBackground from '../components/GridBackground';

const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('reports');
  const [sharedReports, setSharedReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [labRequests, setLabRequests] = useState([]);
  const [qrScannerActive, setQrScannerActive] = useState(false);
  const [verifiedReport, setVerifiedReport] = useState(null);
  const [newLabRequest, setNewLabRequest] = useState({ patient_id: '', test_type: '' });
  const [createdLabRequest, setCreatedLabRequest] = useState(null);
  const [prescriptionForm, setPrescriptionForm] = useState({
    patient_id: '',
    diagnosis: '',
    medications: [],
    advice: ''
  });
  const [medicationInput, setMedicationInput] = useState({ name: '', dosage: '', duration: '' });

  useEffect(() => {
    loadSharedReports();
    loadLabRequests();
  }, []);

  const loadSharedReports = async () => {
    try {
      const response = await reports.getShared();
      setSharedReports(response.data);
    } catch (error) {
      toast.error('Failed to load shared reports');
    }
  };

  const loadLabRequests = async () => {
    try {
      const response = await lab.getRequests();
      setLabRequests(response.data);
    } catch (error) {
      toast.error('Failed to load lab requests');
    }
  };

  const handleVerifyQr = async () => {
    try {
      const html5QrCode = new Html5Qrcode('qr-reader');
      await html5QrCode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 250 },
        async (decodedText) => {
          const qrData = JSON.parse(decodedText);
          const response = await reports.verifyQr({ qr_data: qrData });
          setVerifiedReport(response.data.report);
          html5QrCode.stop();
          setQrScannerActive(false);
          toast.success('QR code verified successfully');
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

  const handleCreateLabRequest = async () => {
    try {
      const response = await lab.createRequest(newLabRequest);
      setCreatedLabRequest(response.data);
      setNewLabRequest({ patient_id: '', test_type: '' });
      toast.success('Lab request created successfully');
      loadLabRequests();
    } catch (error) {
      toast.error('Failed to create lab request');
    }
  };

  const addMedication = () => {
    if (medicationInput.name && medicationInput.dosage && medicationInput.duration) {
      setPrescriptionForm({
        ...prescriptionForm,
        medications: [...prescriptionForm.medications, medicationInput]
      });
      setMedicationInput({ name: '', dosage: '', duration: '' });
    }
  };

  const handleCreatePrescription = async () => {
    try {
      await prescriptions.create(prescriptionForm);
      setPrescriptionForm({ patient_id: '', diagnosis: '', medications: [], advice: '' });
      toast.success('Prescription created successfully');
    } catch (error) {
      toast.error('Failed to create prescription');
    }
  };

  return (
    <div className="min-h-screen relative" style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f0fdfa 50%, #e0f2fe 100%)' }}>
      <GridBackground />
      <GradientOrbs />
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200/50 sticky top-0 z-40 relative">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Activity className="w-8 h-8 text-teal-700" />
            <div>
              <h1 className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
                MediTrust AI
              </h1>
              <p className="text-sm text-slate-500">Doctor Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-slate-900" data-testid="user-name">Dr. {user.name}</p>
              <p className="text-xs text-slate-500">DID: {user.did?.substring(0, 20)}...</p>
            </div>
            <Button onClick={logout} data-testid="logout-btn" variant="outline" className="rounded-full">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {[
            { id: 'reports', label: 'Patient Reports', icon: FileText },
            { id: 'qr-verify', label: 'Verify QR', icon: QrCode },
            { id: 'lab', label: 'Lab Requests', icon: FlaskConical },
            { id: 'prescriptions', label: 'Prescriptions', icon: Pill }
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

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-1 p-6 glass-card hover-lift relative z-10">
              <h3 className="font-semibold mb-4">Incoming Reports</h3>
              <div className="space-y-2">
                {sharedReports.length === 0 && <p className="text-sm text-slate-500">No reports</p>}
                {sharedReports.map((report) => (
                  <Button
                    key={report.id}
                    onClick={() => setSelectedReport(report)}
                    data-testid={`report-item-${report.id}`}
                    variant="outline"
                    className="w-full justify-start"
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    {new Date(report.created_at).toLocaleDateString()}
                    <Badge
                      className={`ml-auto ${
                        report.triage_score === 'high'
                          ? 'bg-red-100 text-red-700'
                          : report.triage_score === 'medium'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {report.triage_score}
                    </Badge>
                  </Button>
                ))}
              </div>
            </Card>
            
            <Card className="lg:col-span-2 p-6 glass-card hover-lift relative z-10">
              {selectedReport ? (
                <div data-testid="report-detail">
                  <h3 className="text-2xl font-semibold mb-4">Patient Report</h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-slate-500">Patient DID</p>
                      <p className="text-sm text-slate-700">{selectedReport.patient_did}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">Triage Score</p>
                      <Badge
                        className={`mt-1 ${
                          selectedReport.triage_score === 'high'
                            ? 'bg-red-100 text-red-700'
                            : selectedReport.triage_score === 'medium'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {selectedReport.triage_score.toUpperCase()}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500 mb-2">AI Summary</p>
                      <p className="text-sm text-slate-700">{selectedReport.ai_summary}</p>
                    </div>
                    <Button
                      onClick={() => {
                        setNewLabRequest({ ...newLabRequest, patient_id: selectedReport.patient_id });
                        setActiveTab('lab');
                      }}
                      data-testid="request-lab-test-btn"
                      className="bg-teal-700 hover:bg-teal-800 rounded-full"
                    >
                      <FlaskConical className="w-4 h-4 mr-2" />
                      Request Lab Test
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                  <p className="text-slate-500">Select a report to view details</p>
                </div>
              )}
            </Card>
          </div>
        )}

        {/* QR Verify Tab */}
        {activeTab === 'qr-verify' && (
          <Card className="p-6 max-w-2xl mx-auto glass-card hover-lift relative z-10">
            <h3 className="text-2xl font-semibold mb-6">Verify Patient QR Code</h3>
            {!qrScannerActive && !verifiedReport && (
              <Button
                onClick={handleVerifyQr}
                data-testid="start-qr-scan-btn"
                className="w-full bg-teal-700 hover:bg-teal-800 rounded-full py-8"
              >
                <QrCode className="w-6 h-6 mr-2" />
                Start QR Scanner
              </Button>
            )}
            {qrScannerActive && <div id="qr-reader" className="w-full" data-testid="qr-scanner"></div>}
            {verifiedReport && (
              <div data-testid="verified-report">
                <Badge className="bg-emerald-100 text-emerald-700 mb-4">Verified</Badge>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Patient DID</p>
                    <p className="text-sm text-slate-700">{verifiedReport.patient_did}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">AI Summary</p>
                    <p className="text-sm text-slate-700">{verifiedReport.ai_summary}</p>
                  </div>
                  <Button
                    onClick={() => {
                      setVerifiedReport(null);
                      setQrScannerActive(false);
                    }}
                    data-testid="scan-another-btn"
                    variant="outline"
                    className="rounded-full"
                  >
                    Scan Another
                  </Button>
                </div>
              </div>
            )}
          </Card>
        )}

        {/* Lab Tab */}
        {activeTab === 'lab' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6 glass-card hover-lift relative z-10">
              <h3 className="text-2xl font-semibold mb-6">Create Lab Request</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Patient ID</label>
                  <Input
                    value={newLabRequest.patient_id}
                    onChange={(e) => setNewLabRequest({ ...newLabRequest, patient_id: e.target.value })}
                    placeholder="Enter patient ID"
                    data-testid="lab-patient-id-input"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Test Type</label>
                  <Input
                    value={newLabRequest.test_type}
                    onChange={(e) => setNewLabRequest({ ...newLabRequest, test_type: e.target.value })}
                    placeholder="e.g., CBC, X-Ray, RT-PCR"
                    data-testid="lab-test-type-input"
                  />
                </div>
                <Button
                  onClick={handleCreateLabRequest}
                  data-testid="create-lab-request-btn"
                  disabled={!newLabRequest.patient_id || !newLabRequest.test_type}
                  className="w-full bg-teal-700 hover:bg-teal-800 rounded-full"
                >
                  Create Request
                </Button>
              </div>
              
              {createdLabRequest && (
                <div className="mt-6 pt-6 border-t" data-testid="lab-request-qr">
                  <p className="text-sm font-medium mb-3">Lab Request QR Code</p>
                  <div className="bg-white p-4 inline-block border rounded-lg">
                    <QRCode value={createdLabRequest.qr_code} size={200} />
                  </div>
                </div>
              )}
            </Card>
            
            <Card className="p-6 glass-card hover-lift relative z-10">
              <h3 className="text-2xl font-semibold mb-6">My Lab Requests</h3>
              <div className="space-y-3">
                {labRequests.length === 0 && <p className="text-sm text-slate-500">No lab requests</p>}
                {labRequests.map((request) => (
                  <Card key={request.id} className="p-4 border" data-testid={`lab-request-${request.id}`}>
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium">{request.test_type}</p>
                        <p className="text-sm text-slate-500">Patient: {request.patient_did?.substring(0, 20)}...</p>
                      </div>
                      <Badge
                        className={request.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}
                      >
                        {request.status}
                      </Badge>
                    </div>
                  </Card>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Prescriptions Tab */}
        {activeTab === 'prescriptions' && (
          <Card className="p-6 max-w-3xl mx-auto glass-card hover-lift relative z-10">
            <h3 className="text-2xl font-semibold mb-6">Create Prescription</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Patient ID</label>
                <Input
                  value={prescriptionForm.patient_id}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, patient_id: e.target.value })}
                  placeholder="Enter patient ID"
                  data-testid="prescription-patient-id-input"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Diagnosis</label>
                <Input
                  value={prescriptionForm.diagnosis}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, diagnosis: e.target.value })}
                  placeholder="Enter diagnosis"
                  data-testid="prescription-diagnosis-input"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Medications</label>
                <div className="space-y-2 mb-3">
                  {prescriptionForm.medications.map((med, idx) => (
                    <div key={idx} className="p-2 bg-slate-50 rounded text-sm">
                      {med.name} - {med.dosage} for {med.duration}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Input
                    value={medicationInput.name}
                    onChange={(e) => setMedicationInput({ ...medicationInput, name: e.target.value })}
                    placeholder="Medicine name"
                    data-testid="medication-name-input"
                  />
                  <Input
                    value={medicationInput.dosage}
                    onChange={(e) => setMedicationInput({ ...medicationInput, dosage: e.target.value })}
                    placeholder="Dosage"
                    data-testid="medication-dosage-input"
                  />
                  <Input
                    value={medicationInput.duration}
                    onChange={(e) => setMedicationInput({ ...medicationInput, duration: e.target.value })}
                    placeholder="Duration"
                    data-testid="medication-duration-input"
                  />
                </div>
                <Button
                  onClick={addMedication}
                  data-testid="add-medication-btn"
                  variant="outline"
                  className="mt-2 w-full rounded-full"
                >
                  Add Medication
                </Button>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Advice</label>
                <Textarea
                  value={prescriptionForm.advice}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, advice: e.target.value })}
                  placeholder="Additional medical advice"
                  data-testid="prescription-advice-input"
                  rows={4}
                />
              </div>
              
              <Button
                onClick={handleCreatePrescription}
                data-testid="create-prescription-btn"
                disabled={!prescriptionForm.patient_id || !prescriptionForm.diagnosis || prescriptionForm.medications.length === 0}
                className="w-full bg-teal-700 hover:bg-teal-800 rounded-full py-6"
              >
                Create Prescription
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;
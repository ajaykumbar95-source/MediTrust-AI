import React, { useState, useEffect } from 'react';
import { useAuth } from '../utils/AuthContext';
import { aiService, reports, bloodBank, prescriptions, seedData } from '../utils/api';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { ScrollArea } from '../components/ui/scroll-area';
import { toast } from 'sonner';
import { LogOut, MessageSquare, FileText, QrCode, Droplet, Activity, Pill, Send } from 'lucide-react';
import QRCode from 'react-qr-code';
import GradientOrbs from '../components/GradientOrbs';
import GridBackground from '../components/GridBackground';

const PatientDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('chat');
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [symptoms, setSymptoms] = useState([]);
  const [triageScore, setTriageScore] = useState('low');
  const [myReports, setMyReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [bloodBanks, setBloodBanks] = useState([]);
  const [myPrescriptions, setMyPrescriptions] = useState([]);
  const [searchBloodGroup, setSearchBloodGroup] = useState('O+');

  useEffect(() => {
    initializeData();
  }, []);

  const initializeData = async () => {
    try {
      await seedData();
      loadBloodBanks();
      loadMyReports();
      loadMyPrescriptions();
    } catch (error) {
      console.error('Error initializing:', error);
    }
  };

  const loadBloodBanks = async () => {
    try {
      const response = await bloodBank.getAll();
      setBloodBanks(response.data);
    } catch (error) {
      toast.error('Failed to load blood banks');
    }
  };

  const loadMyReports = async () => {
    try {
      const response = await reports.getMy();
      setMyReports(response.data);
    } catch (error) {
      toast.error('Failed to load reports');
    }
  };

  const loadMyPrescriptions = async () => {
    try {
      const response = await prescriptions.getMy();
      setMyPrescriptions(response.data);
    } catch (error) {
      toast.error('Failed to load prescriptions');
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim()) return;

    const userMessage = { role: 'user', content: message, timestamp: new Date() };
    setChatHistory([...chatHistory, userMessage]);
    setMessage('');
    setLoading(true);

    try {
      const response = await aiService.chat({
        message,
        session_id: user.id,
        conversation_history: chatHistory,
        symptoms
      });

      const aiMessage = {
        role: 'assistant',
        content: response.data.ai_reply,
        timestamp: new Date()
      };

      setChatHistory([...chatHistory, userMessage, aiMessage]);
      setSymptoms(response.data.symptoms);
      setTriageScore(response.data.triage_score);
    } catch (error) {
      toast.error('Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    try {
      const aiSummary = `Based on the conversation, the patient has reported the following symptoms. Medical assessment and triage have been completed.`;
      const precautions = ['Stay hydrated', 'Get adequate rest', 'Monitor symptoms'];

      const response = await reports.generate({
        symptoms,
        conversation_history: chatHistory.map(m => ({ role: m.role, content: m.content })),
        ai_summary: aiSummary,
        triage_score: triageScore,
        precautions
      });

      setSelectedReport(response.data.report);
      setActiveTab('reports');
      toast.success('Medical report generated successfully');
      loadMyReports();
    } catch (error) {
      toast.error('Failed to generate report');
    }
  };

  const handleShareReport = async (reportId) => {
    try {
      await reports.share(reportId);
      toast.success('Report shared with doctors');
      loadMyReports();
    } catch (error) {
      toast.error('Failed to share report');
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
      {/* Animated backgrounds */}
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
              <p className="text-sm text-slate-500">Patient Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-slate-900" data-testid="user-name">{user.name}</p>
              <p className="text-xs text-slate-500">DID: {user.did?.substring(0, 20)}...</p>
            </div>
            <Button
              onClick={logout}
              data-testid="logout-btn"
              variant="outline"
              className="rounded-full"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {[
            { id: 'chat', label: 'AI Chat', icon: MessageSquare },
            { id: 'reports', label: 'My Reports', icon: FileText },
            { id: 'prescriptions', label: 'Prescriptions', icon: Pill },
            { id: 'blood-bank', label: 'Blood Bank', icon: Droplet }
          ].map(tab => (
            <Button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              data-testid={`tab-${tab.id}`}
              variant={activeTab === tab.id ? 'default' : 'outline'}
              className={`rounded-full ${
                activeTab === tab.id
                  ? 'bg-teal-700 text-white'
                  : 'bg-white text-slate-700 hover:bg-teal-50'
              }`}
            >
              <tab.icon className="w-4 h-4 mr-2" />
              {tab.label}
            </Button>
          ))}
        </div>

        {/* AI Chat Tab */}
        {activeTab === 'chat' && (
          <div className="grid grid-cols-1 md:grid-cols-8 gap-6">
            <Card className="md:col-span-5 p-6 glass-card hover-lift relative z-10" data-testid="chat-container">
              <h2 className="text-2xl font-semibold mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
                AI Health Assistant
              </h2>
              <p className="text-sm text-slate-500 mb-6">
                Describe your symptoms and I'll help assess your condition.
              </p>

              <ScrollArea className="h-96 mb-4 pr-4">
                {chatHistory.length === 0 && (
                  <div className="text-center py-12 text-slate-400">
                    <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Start a conversation to get medical assistance</p>
                  </div>
                )}
                {chatHistory.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`mb-4 flex ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                    data-testid={`chat-message-${idx}`}
                  >
                    <div
                      className={`max-w-xl p-4 rounded-2xl ${
                        msg.role === 'user'
                          ? 'bg-teal-700 text-white'
                          : 'bg-slate-100 text-slate-900'
                      }`}
                    >
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start mb-4">
                    <div className="bg-slate-100 text-slate-900 p-4 rounded-2xl">
                      <p className="text-sm">AI is thinking...</p>
                    </div>
                  </div>
                )}
              </ScrollArea>

              <div className="flex gap-2">
                <Input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Describe your symptoms..."
                  data-testid="chat-input"
                  className="h-14 rounded-2xl border-slate-200 bg-white"
                  disabled={loading}
                />
                <Button
                  onClick={handleSendMessage}
                  data-testid="chat-send-btn"
                  disabled={loading || !message.trim()}
                  className="h-14 px-6 bg-teal-700 hover:bg-teal-800 rounded-full"
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            </Card>

            <div className="md:col-span-3 space-y-4">
              <Card className="p-6 glass-card hover-lift relative z-10">
                <h3 className="font-semibold mb-3">Triage Score</h3>
                <Badge
                  data-testid="triage-score-badge"
                  className={`text-sm px-3 py-1 ${
                    triageScore === 'high'
                      ? 'bg-red-100 text-red-700'
                      : triageScore === 'medium'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {triageScore.toUpperCase()}
                </Badge>
              </Card>

              <Card className="p-6 glass-card hover-lift relative z-10">
                <h3 className="font-semibold mb-3">Quick Actions</h3>
                <Button
                  onClick={handleGenerateReport}
                  data-testid="generate-report-btn"
                  disabled={chatHistory.length === 0}
                  className="w-full bg-teal-700 hover:bg-teal-800 rounded-full"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Generate Report
                </Button>
              </Card>
            </div>
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <Card className="p-6 glass-card hover-lift relative z-10">
                <h3 className="font-semibold mb-4">My Reports</h3>
                <div className="space-y-2">
                  {myReports.length === 0 && (
                    <p className="text-sm text-slate-500">No reports yet</p>
                  )}
                  {myReports.map((report) => (
                    <Button
                      key={report.id}
                      onClick={() => setSelectedReport(report)}
                      data-testid={`report-item-${report.id}`}
                      variant="outline"
                      className="w-full justify-start"
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      {new Date(report.created_at).toLocaleDateString()}
                    </Button>
                  ))}
                </div>
              </Card>
            </div>

            <div className="lg:col-span-2">
              {selectedReport ? (
                <Card className="p-6" data-testid="report-detail">
                  <h3 className="text-2xl font-semibold mb-4">Medical Report</h3>
                  <div className="space-y-4">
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
                    <div>
                      <p className="text-sm font-medium text-slate-500 mb-2">QR Code</p>
                      <div className="bg-white p-4 inline-block border rounded-lg" data-testid="report-qr-code">
                        <QRCode
                          value={JSON.stringify({
                            report_id: selectedReport.id,
                            patient_did: selectedReport.patient_did,
                            type: 'medical_report'
                          })}
                          size={200}
                        />
                      </div>
                    </div>
                    <Separator />
                    <Button
                      onClick={() => handleShareReport(selectedReport.id)}
                      data-testid="share-report-btn"
                      disabled={selectedReport.shared_with_doctors}
                      className="bg-teal-700 hover:bg-teal-800 rounded-full"
                    >
                      {selectedReport.shared_with_doctors ? 'Shared with Doctors' : 'Share with Doctors'}
                    </Button>
                  </div>
                </Card>
              ) : (
                <Card className="p-12 text-center">
                  <FileText className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                  <p className="text-slate-500">Select a report to view details</p>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Prescriptions Tab */}
        {activeTab === 'prescriptions' && (
          <Card className="p-6 glass-card hover-lift relative z-10">
            <h3 className="text-2xl font-semibold mb-6">My Prescriptions</h3>
            {myPrescriptions.length === 0 && (
              <p className="text-center text-slate-500 py-12">No prescriptions yet</p>
            )}
            <div className="space-y-4">
              {myPrescriptions.map((prescription) => (
                <Card key={prescription.id} className="p-4 border glass-card hover-lift relative z-10" data-testid={`prescription-${prescription.id}`}>
                  <h4 className="font-semibold mb-2">{prescription.diagnosis}</h4>
                  <p className="text-sm text-slate-500 mb-3">
                    {new Date(prescription.created_at).toLocaleDateString()}
                  </p>
                  <div className="space-y-2">
                    {prescription.medications.map((med, idx) => (
                      <div key={idx} className="text-sm">
                        <span className="font-medium">{med.name}</span> - {med.dosage} for {med.duration}
                      </div>
                    ))}
                  </div>
                  {prescription.advice && (
                    <p className="text-sm text-slate-600 mt-3 border-t pt-3">{prescription.advice}</p>
                  )}
                </Card>
              ))}
            </div>
          </Card>
        )}

        {/* Blood Bank Tab */}
        {activeTab === 'blood-bank' && (
          <Card className="p-6 glass-card hover-lift relative z-10">
            <h3 className="text-2xl font-semibold mb-6">Blood Bank Availability</h3>
            <div className="flex gap-2 mb-6">
              <Input
                value={searchBloodGroup}
                onChange={(e) => setSearchBloodGroup(e.target.value)}
                placeholder="Blood group (e.g., O+)"
                data-testid="blood-group-input"
                className="max-w-xs"
              />
              <Button
                onClick={searchBloodBanks}
                data-testid="search-blood-btn"
                className="bg-teal-700 hover:bg-teal-800 rounded-full"
              >
                Search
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
                      <td className="p-3 text-sm">{bank.hospital_name}</td>
                      <td className="p-3 text-sm">
                        <Badge variant="outline">{bank.blood_group}</Badge>
                      </td>
                      <td className="p-3 text-sm font-medium">{bank.units_available} units</td>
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

export default PatientDashboard;
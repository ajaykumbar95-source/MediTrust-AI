import React, { useState, useEffect } from 'react';
import { useAuth } from '../utils/AuthContext';
import { admin, seedData } from '../utils/api';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import { LogOut, Users, FileText, Activity } from 'lucide-react';
import GradientOrbs from '../components/GradientOrbs';
import GridBackground from '../components/GridBackground';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  useEffect(() => {
    loadUsers();
    loadAuditLogs();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await admin.getUsers();
      setUsers(response.data);
    } catch (error) {
      toast.error('Failed to load users');
    }
  };

  const loadAuditLogs = async () => {
    try {
      const response = await admin.getAuditLogs();
      setAuditLogs(response.data);
    } catch (error) {
      toast.error('Failed to load audit logs');
    }
  };

  const handleSeedData = async () => {
    try {
      await seedData();
      toast.success('Seed data created successfully');
    } catch (error) {
      toast.error('Failed to seed data');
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
              <p className="text-sm text-slate-500">Admin Dashboard</p>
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
            { id: 'users', label: 'Users', icon: Users },
            { id: 'audit', label: 'Audit Logs', icon: FileText }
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

        <Card className="p-6 glass-card hover-lift relative z-10">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-semibold">
              {activeTab === 'users' ? 'System Users' : 'Audit Logs'}
            </h3>
            {activeTab === 'users' && (
              <Button
                onClick={handleSeedData}
                data-testid="seed-data-btn"
                className="bg-teal-700 hover:bg-teal-800 rounded-full"
              >
                Seed Blood Bank Data
              </Button>
            )}
          </div>

          {activeTab === 'users' && (
            <div className="overflow-x-auto">
              <table className="w-full" data-testid="users-table">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3 text-sm font-medium text-slate-500">Name</th>
                    <th className="text-left p-3 text-sm font-medium text-slate-500">Email</th>
                    <th className="text-left p-3 text-sm font-medium text-slate-500">Role</th>
                    <th className="text-left p-3 text-sm font-medium text-slate-500">DID</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b hover:bg-slate-50" data-testid={`user-row-${u.id}`}>
                      <td className="p-3 text-sm">{u.name}</td>
                      <td className="p-3 text-sm">{u.email}</td>
                      <td className="p-3 text-sm">
                        <Badge variant="outline">{u.role}</Badge>
                      </td>
                      <td className="p-3 text-xs text-slate-500">{u.did?.substring(0, 30)}...</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="space-y-2">
              {auditLogs.length === 0 && (
                <p className="text-center text-slate-500 py-12">No audit logs</p>
              )}
              {auditLogs.map((log) => (
                <Card key={log.id} className="p-4 border" data-testid={`audit-log-${log.id}`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium">{log.action}</p>
                      <p className="text-xs text-slate-500">Resource: {log.resource}</p>
                      <p className="text-xs text-slate-500">User: {log.user_id}</p>
                    </div>
                    <p className="text-xs text-slate-500">
                      {new Date(log.timestamp).toLocaleString()}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
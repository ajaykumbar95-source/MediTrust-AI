import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { 
  Activity, LogOut, MessageSquare, FileText, QrCode, Droplet, 
  FlaskConical, Pill, Ambulance, Users, Shield, Brain,
  Zap, Lock, Globe, Mail, Phone, MapPin, Heart
} from 'lucide-react';
import GradientOrbs from '../components/GradientOrbs';
import GridBackground from '../components/GridBackground';
import AnimatedBackground from '../components/AnimatedBackground';

const HomePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const getRoleDashboardPath = () => {
    switch (user?.role) {
      case 'patient': return '/patient';
      case 'doctor': return '/doctor';
      case 'lab': return '/lab';
      case 'ambulance': return '/ambulance';
      case 'admin': return '/admin';
      default: return '/';
    }
  };

  const features = [
    {
      icon: Brain,
      title: 'AI Health Assistant',
      description: 'Multi-turn conversation with GPT-5.1 for intelligent symptom analysis and triage scoring',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      icon: QrCode,
      title: 'QR-Based Medical Records',
      description: 'Secure medical report sharing with QR codes and DID-based identity verification',
      color: 'text-teal-600',
      bgColor: 'bg-teal-50'
    },
    {
      icon: FlaskConical,
      title: 'Lab Test Management',
      description: 'Complete lab workflow from doctor requests to results with Verifiable Credentials',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      icon: Droplet,
      title: 'Blood Bank Tracker',
      description: 'Real-time blood availability across multiple hospitals for emergency situations',
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    },
    {
      icon: Shield,
      title: 'Policy-Based Access Control',
      description: 'ABAC security ensuring role-based data access and audit logging for compliance',
      color: 'text-slate-600',
      bgColor: 'bg-slate-50'
    },
    {
      icon: Ambulance,
      title: 'Emergency Response',
      description: 'Quick patient data access for ambulance staff with critical medical information',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }
  ];

  const benefits = [
    {
      icon: Zap,
      title: 'Instant AI Diagnosis',
      benefit: 'Get preliminary health assessments in seconds with our advanced AI chatbot'
    },
    {
      icon: Lock,
      title: 'Secure & Private',
      benefit: 'DID-based identity and blockchain-anchored audit logs ensure data security'
    },
    {
      icon: Globe,
      title: 'Accessible Anywhere',
      benefit: 'Cloud-based platform accessible from any device, anytime, anywhere'
    },
    {
      icon: Heart,
      title: 'Patient-Centric',
      benefit: 'Designed to empower patients with control over their medical data'
    }
  ];

  const roleFeatures = {
    patient: [
      'AI-powered symptom checker',
      'Generate medical reports',
      'Share records with doctors via QR',
      'Search blood banks',
      'View prescriptions'
    ],
    doctor: [
      'Review patient reports',
      'Verify medical QR codes',
      'Request lab tests',
      'Write prescriptions',
      'Track lab results'
    ],
    lab: [
      'View pending test requests',
      'Submit lab results',
      'Issue Verifiable Credentials',
      'Notify doctors automatically'
    ],
    ambulance: [
      'Emergency patient data access',
      'Blood bank emergency search',
      'Critical information retrieval',
      'Quick response support'
    ],
    admin: [
      'User management',
      'System audit logs',
      'Blood bank administration',
      'Platform monitoring'
    ]
  };

  return (
    <div className="min-h-screen relative" style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f0fdfa 50%, #e0f2fe 100%)' }}>
      {/* Animated backgrounds */}
      <GridBackground />
      <GradientOrbs />
      <AnimatedBackground />

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200/50 sticky top-0 z-40 relative">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Activity className="w-8 h-8 text-teal-700" />
            <div>
              <h1 className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
                MediTrust AI
              </h1>
              <p className="text-sm text-slate-500">Decentralized Healthcare Platform</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="text-teal-700 border-teal-700">
              {user?.role?.toUpperCase()}
            </Badge>
            <div className="text-right hidden md:block">
              <p className="text-sm font-medium text-slate-900" data-testid="user-name">{user?.name}</p>
              <p className="text-xs text-slate-500">DID: {user?.did?.substring(0, 20)}...</p>
            </div>
            <Button
              onClick={() => navigate(getRoleDashboardPath())}
              data-testid="go-to-dashboard-btn"
              className="bg-teal-700 hover:bg-teal-800 rounded-full"
            >
              <Activity className="w-4 h-4 mr-2" />
              My Dashboard
            </Button>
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

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 py-16 text-center">
          <div className="mb-8">
            <Badge className="mb-4 bg-teal-100 text-teal-700 hover:bg-teal-200 px-4 py-2">
              🚀 Powered by GPT-5.1 AI
            </Badge>
            <h2 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Welcome to the Future of
              <span className="block text-teal-700 mt-2">Healthcare Management</span>
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
              A decentralized, AI-powered healthcare platform with DID-based identity, 
              Verifiable Credentials, and intelligent medical assistance.
            </p>
          </div>
        </section>

        {/* Your Role Section */}
        {user?.role && (
          <section className="max-w-7xl mx-auto px-6 py-12">
            <Card className="glass-card hover-lift relative p-8">
              <div className="flex items-start gap-6">
                <div className="p-4 bg-teal-100 rounded-2xl">
                  <Activity className="w-12 h-12 text-teal-700" />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-slate-900 mb-3" style={{ fontFamily: 'Manrope, sans-serif' }}>
                    Your Role: {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                  </h3>
                  <p className="text-slate-600 mb-4">Access your personalized dashboard for role-specific features:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                    {roleFeatures[user.role]?.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-slate-700">
                        <div className="w-2 h-2 bg-teal-600 rounded-full"></div>
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                  <Button
                    onClick={() => navigate(getRoleDashboardPath())}
                    className="bg-teal-700 hover:bg-teal-800 rounded-full px-8 py-6 text-base"
                  >
                    Go to My Dashboard →
                  </Button>
                </div>
              </div>
            </Card>
          </section>
        )}

        {/* Features Section */}
        <section className="max-w-7xl mx-auto px-6 py-16">
          <div className="text-center mb-12">
            <h3 className="text-4xl font-bold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Platform Features
            </h3>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Comprehensive healthcare management powered by blockchain and AI technology
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <Card key={idx} className="glass-card hover-lift relative p-6 group cursor-pointer">
                <div className={`p-3 ${feature.bgColor} rounded-xl inline-block mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className={`w-8 h-8 ${feature.color}`} />
                </div>
                <h4 className="text-xl font-semibold text-slate-900 mb-3">{feature.title}</h4>
                <p className="text-slate-600 text-sm leading-relaxed">{feature.description}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Benefits Section */}
        <section className="max-w-7xl mx-auto px-6 py-16">
          <div className="text-center mb-12">
            <h3 className="text-4xl font-bold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Why MediTrust AI?
            </h3>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Built with cutting-edge technology to revolutionize healthcare delivery
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((item, idx) => (
              <Card key={idx} className="glass-card hover-lift relative p-6 text-center">
                <div className="p-4 bg-teal-100 rounded-full inline-block mb-4">
                  <item.icon className="w-8 h-8 text-teal-700" />
                </div>
                <h4 className="text-lg font-semibold text-slate-900 mb-2">{item.title}</h4>
                <p className="text-sm text-slate-600">{item.benefit}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Contact Section */}
        <section className="max-w-7xl mx-auto px-6 py-16">
          <Card className="glass-card hover-lift relative p-12">
            <div className="text-center mb-8">
              <h3 className="text-4xl font-bold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Get in Touch
              </h3>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                Have questions or need support? We're here to help.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="p-4 bg-teal-100 rounded-full inline-block mb-4">
                  <Mail className="w-6 h-6 text-teal-700" />
                </div>
                <h4 className="font-semibold text-slate-900 mb-2">Email</h4>
                <p className="text-sm text-slate-600">support@meditrust.ai</p>
                <p className="text-sm text-slate-600">info@meditrust.ai</p>
              </div>
              <div className="text-center">
                <div className="p-4 bg-blue-100 rounded-full inline-block mb-4">
                  <Phone className="w-6 h-6 text-blue-700" />
                </div>
                <h4 className="font-semibold text-slate-900 mb-2">Phone</h4>
                <p className="text-sm text-slate-600">+1 (555) 123-4567</p>
                <p className="text-sm text-slate-600">24/7 Support</p>
              </div>
              <div className="text-center">
                <div className="p-4 bg-purple-100 rounded-full inline-block mb-4">
                  <MapPin className="w-6 h-6 text-purple-700" />
                </div>
                <h4 className="font-semibold text-slate-900 mb-2">Address</h4>
                <p className="text-sm text-slate-600">123 Healthcare Blvd</p>
                <p className="text-sm text-slate-600">San Francisco, CA 94102</p>
              </div>
            </div>
          </Card>
        </section>

        {/* Stats Section */}
        <section className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { number: '10K+', label: 'Active Users' },
              { number: '50K+', label: 'Medical Reports' },
              { number: '99.9%', label: 'Uptime' },
              { number: '24/7', label: 'AI Support' }
            ].map((stat, idx) => (
              <Card key={idx} className="glass-card hover-lift relative p-6 text-center">
                <div className="text-4xl font-bold text-teal-700 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  {stat.number}
                </div>
                <div className="text-sm text-slate-600">{stat.label}</div>
              </Card>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200/50 bg-white/60 backdrop-blur-xl mt-16">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <Activity className="w-8 h-8 text-teal-700" />
                <h4 className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  MediTrust AI
                </h4>
              </div>
              <p className="text-sm text-slate-600 max-w-md mb-4">
                A decentralized healthcare platform leveraging AI, blockchain, and DID technology 
                to revolutionize medical data management and patient care.
              </p>
              <div className="flex gap-2">
                <Badge variant="outline" className="text-xs">DID-Based</Badge>
                <Badge variant="outline" className="text-xs">AI-Powered</Badge>
                <Badge variant="outline" className="text-xs">Blockchain</Badge>
              </div>
            </div>
            <div>
              <h5 className="font-semibold text-slate-900 mb-4">Quick Links</h5>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><a href="#features" className="hover:text-teal-700">Features</a></li>
                <li><a href="#benefits" className="hover:text-teal-700">Benefits</a></li>
                <li><a href="#contact" className="hover:text-teal-700">Contact</a></li>
                <li><a href="#privacy" className="hover:text-teal-700">Privacy Policy</a></li>
              </ul>
            </div>
            <div>
              <h5 className="font-semibold text-slate-900 mb-4">Resources</h5>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><a href="#docs" className="hover:text-teal-700">Documentation</a></li>
                <li><a href="#api" className="hover:text-teal-700">API Reference</a></li>
                <li><a href="#support" className="hover:text-teal-700">Support Center</a></li>
                <li><a href="#blog" className="hover:text-teal-700">Blog</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-200 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-slate-600">
              © 2025 MediTrust AI. All rights reserved.
            </p>
            <div className="flex gap-4 text-sm text-slate-600">
              <a href="#terms" className="hover:text-teal-700">Terms of Service</a>
              <span>•</span>
              <a href="#privacy" className="hover:text-teal-700">Privacy Policy</a>
              <span>•</span>
              <a href="#cookies" className="hover:text-teal-700">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
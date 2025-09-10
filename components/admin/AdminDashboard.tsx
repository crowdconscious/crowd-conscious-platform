import React, { useState } from 'react';
import { Shield, Users, Building, Calendar, Award, FileText, BarChart3, RefreshCw, CheckCircle, Gavel } from 'lucide-react';
import AdminUsers from './AdminUsers';
import AdminBusinesses from './AdminBusinesses';
import AdminEvents from './AdminEvents';
import AdminCertifications from './AdminCertifications';
import AdminCertificationApplications from './AdminCertificationApplications';
import AutomatedSystemsPanel from './AutomatedSystemsPanel';
import SecurityMonitoring from './SecurityMonitoring';
import SecurityOverviewCards from './SecurityOverviewCards';
import RecentAdminActions from './RecentAdminActions';
import SecurityRecommendations from './SecurityRecommendations';
import AdminNotifications from './AdminNotifications';
import TestEmailButton from '../TestEmailButton';
import PlatformStatsOverview from './PlatformStatsOverview';
import CommissionTracker from './CommissionTracker';
import ModerationTools from './ModerationTools';
import { useSecurityMonitoring } from '@/hooks/useSecurityMonitoring';
import { useIsMobile } from '@/hooks/use-mobile';
import AdminOrganizationApprovals from './AdminOrganizationApprovals';

interface AdminDashboardProps {
  onNavigateToTab?: (tab: string) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigateToTab }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const isMobile = useIsMobile();
  const {
    auditLogs,
    sessionTimeRemaining,
    formatTimeRemaining,
    getActionBadgeColor,
    recentLogs,
    suspiciousActivity
  } = useSecurityMonitoring();

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'moderation', label: 'Moderation', icon: Gavel },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'businesses', label: 'Businesses', icon: Building },
    { id: 'org-approvals', label: 'Org Approvals', icon: CheckCircle },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'certifications', label: 'Certifications', icon: Award },
    { id: 'applications', label: 'Applications', icon: FileText },
    { id: 'automated', label: 'Automated', icon: RefreshCw },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            <PlatformStatsOverview />
            <CommissionTracker />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SecurityOverviewCards
                auditLogs={auditLogs}
                suspiciousActivity={suspiciousActivity}
                sessionTimeRemaining={sessionTimeRemaining}
                formatTimeRemaining={formatTimeRemaining}
              />
              <div className="space-y-6">
                <RecentAdminActions
                  recentLogs={recentLogs}
                  getActionBadgeColor={getActionBadgeColor}
                />
                <SecurityRecommendations />
              </div>
            </div>
          </div>
        );
      case 'moderation':
        return <ModerationTools />;
      case 'users':
        return <AdminUsers />;
      case 'businesses':
        return <AdminBusinesses />;
      case 'org-approvals':
        return <AdminOrganizationApprovals />;
      case 'events':
        return <AdminEvents />;
      case 'certifications':
        return <AdminCertifications />;
      case 'applications':
        return <AdminCertificationApplications />;
      case 'automated':
        return <AutomatedSystemsPanel />;
      case 'security':
        return <SecurityMonitoring />;
      default:
        return <div>Select a tab</div>;
    }
  };

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    if (onNavigateToTab) {
      onNavigateToTab(tabId);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-radial from-background-start to-background-end">
      {/* Mobile-optimized header */}
      <header className="glass-card border-b border-border/20 sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <Shield className="h-6 w-6 md:h-8 md:w-8 text-primary mr-2 md:mr-3" />
              <div>
                <h1 className="text-lg md:text-2xl font-semibold text-foreground">Admin Console</h1>
                <p className="text-xs md:text-sm text-muted-foreground hidden sm:block">Platform management</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <TestEmailButton />
              <AdminNotifications />
            </div>
          </div>
        </div>
      </header>

      {/* Main content area */}
      <main className="container mx-auto px-4 py-4 md:py-8">
        {/* Mobile-first tab navigation */}
        <nav className="mb-6">
          {isMobile ? (
            <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleTabClick(tab.id)}
                    className={`flex flex-col items-center space-y-2 px-3 py-3 rounded-xl font-medium transition-all duration-smooth whitespace-nowrap touch-friendly min-w-[72px] flex-shrink-0 ${
                      activeTab === tab.id
                        ? 'glass-card bg-primary/10 text-primary shadow-elegant border border-primary/20'
                        : 'glass-card text-muted-foreground hover:text-foreground hover:bg-muted/30'
                    }`}
                  >
                    <Icon size={18} />
                    <span className="text-xs leading-tight text-center">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-wrap gap-1 bg-muted/20 rounded-xl p-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleTabClick(tab.id)}
                    className={`flex items-center px-3 py-2 rounded-lg font-medium transition-all duration-smooth whitespace-nowrap hover-scale ${
                      activeTab === tab.id
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                    }`}
                  >
                    <Icon size={16} className="mr-2" />
                    <span className="text-sm">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </nav>

        {/* Content area with proper mobile spacing */}
        <div className="animate-fade-in pb-safe">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;

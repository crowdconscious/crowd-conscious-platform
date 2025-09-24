
import { Users, Building, Award, Calendar, BarChart3, FileCheck, Shield, AlertTriangle, LucideIcon } from 'lucide-react';
import AdminBrandes from './AdminBusinesses';
import AdminUsers from './AdminUsers';
// import AdminCertifications from './AdminCertifications';
import AdminEvents from './AdminEvents';
import AdminDashboard from './AdminDashboard';
// import AdminCertificationApplications from './AdminCertificationApplications';
// import SecurityMonitoring from './SecurityMonitoring';
// import ErrorDashboard from './ErrorDashboard';

export interface AdminTab {
  id: string;
  label: string;
  icon: LucideIcon;
  component: React.ComponentType;
}

export const adminTabs: AdminTab[] = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3, component: AdminDashboard },
  { id: 'brandes', label: 'Brandes', icon: Building, component: AdminBrandes },
  { id: 'users', label: 'Users', icon: Users, component: AdminUsers },
  // { id: 'certifications', label: 'Certifications', icon: Award, component: AdminCertifications },
  // { id: 'applications', label: 'Applications', icon: FileCheck, component: AdminCertificationApplications },
  { id: 'events', label: 'Events', icon: Calendar, component: AdminEvents },
  // { id: 'security', label: 'Security', icon: Shield, component: SecurityMonitoring },
  // { id: 'errors', label: 'Error Logs', icon: AlertTriangle, component: ErrorDashboard },
];

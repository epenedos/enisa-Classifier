import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  BarChart3, 
  Shield, 
  AlertTriangle, 
  TrendingUp,
  Activity,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { apiClient } from '@/services/api';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import Link from 'next/link';

export default function Dashboard() {
  const { data: incidents, isLoading: incidentsLoading, error: incidentsError } = useQuery({
    queryKey: ['incidents-dashboard'],
    queryFn: () => apiClient.getIncidents({ limit: 100 }),
    retry: false, // Don't retry if it fails
  });

  const { data: settings } = useQuery({
    queryKey: ['settings-dashboard'],
    queryFn: apiClient.getSettings,
  });

  // Calculate statistics
  const stats = React.useMemo(() => {
    if (!incidents?.resources || incidentsError) return null;

    const total = incidents.resources.length;
    const byStatus = incidents.resources.reduce((acc: any, inc: any) => {
      acc[inc.status || 'unknown'] = (acc[inc.status || 'unknown'] || 0) + 1;
      return acc;
    }, {});

    const byClassification = incidents.resources.reduce((acc: any, inc: any) => {
      const category = inc.enisa_classification?.primary || 'unclassified';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});

    const critical = incidents.resources.filter((inc: any) => inc.fine_score >= 80).length;
    const high = incidents.resources.filter((inc: any) => inc.fine_score >= 60 && inc.fine_score < 80).length;
    const medium = incidents.resources.filter((inc: any) => inc.fine_score >= 40 && inc.fine_score < 60).length;
    const low = incidents.resources.filter((inc: any) => inc.fine_score < 40).length;

    return {
      total,
      byStatus,
      byClassification,
      severity: { critical, high, medium, low }
    };
  }, [incidents]);

  const classificationData = stats ? Object.entries(stats.byClassification).map(([name, value]) => ({
    name: name.replace('-', ' '),
    value
  })) : [];

  const severityData = stats ? [
    { name: 'Critical', value: stats.severity.critical, color: '#F91C3D' },
    { name: 'High', value: stats.severity.high, color: '#FF6C0A' },
    { name: 'Medium', value: stats.severity.medium, color: '#FFD400' },
    { name: 'Low', value: stats.severity.low, color: '#00C853' }
  ] : [];

  const COLORS = ['#F91C3D', '#FF6C0A', '#FFD400', '#00C853', '#1D9BF0', '#7856FF'];

  if (!settings?.configured) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <Shield className="w-20 h-20 text-cs-text-muted mb-6" />
        <h2 className="text-2xl font-bold mb-4">Welcome to ENISA Classifier</h2>
        <p className="text-cs-text-secondary mb-8 text-center max-w-md">
          To get started, please configure your CrowdStrike API credentials in the Settings page.
        </p>
        <div className="flex gap-3">
          <Link href="/settings" className="cs-button">
            Configure API Credentials
          </Link>
          <Link href="/demo" className="cs-button-secondary">
            View Demo
          </Link>
        </div>
      </div>
    );
  }

  // If credentials are configured but incidents failed to load, show fallback
  if (incidentsError) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-cs-text-primary flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-cs-blue" />
            Dashboard
          </h1>
          <p className="mt-2 text-cs-text-secondary">
            CrowdStrike API is connected but incident data is not available
          </p>
        </div>

        {/* API Status Card */}
        <div className="cs-panel p-6 border-cs-green/30 bg-cs-green/5">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle className="w-6 h-6 text-cs-green" />
            <h2 className="text-lg font-semibold text-cs-green">API Connection Successful</h2>
          </div>
          <p className="text-cs-text-secondary mb-4">
            Your CrowdStrike credentials are working, but the incidents endpoint may require additional API scopes or permissions.
          </p>
          <div className="flex gap-3">
            <Link href="/demo" className="cs-button">
              View Demo Incidents
            </Link>
            <Link href="/settings" className="cs-button-secondary">
              Check Settings
            </Link>
          </div>
        </div>

        {/* Demo Preview */}
        <div className="cs-panel p-6">
          <h3 className="text-lg font-semibold mb-4">Try the Demo</h3>
          <p className="text-cs-text-secondary mb-4">
            See how the ENISA classification system works with sample security incidents.
          </p>
          <Link href="/demo" className="cs-button">
            <Activity className="w-4 h-4 mr-2" />
            View Demo Incidents
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-cs-text-primary flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-cs-blue" />
          Dashboard
        </h1>
        <p className="mt-2 text-cs-text-secondary">
          Real-time incident analysis and classification overview
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="cs-panel p-6">
          <div className="flex items-center justify-between mb-4">
            <AlertTriangle className="w-8 h-8 text-cs-orange" />
            <span className="text-2xl font-bold">{stats?.total || 0}</span>
          </div>
          <p className="text-sm text-cs-text-secondary">Total Incidents</p>
          <div className="mt-2 flex items-center gap-2 text-xs">
            <TrendingUp className="w-3 h-3 text-cs-green" />
            <span className="text-cs-green">Active monitoring</span>
          </div>
        </div>

        <div className="cs-panel p-6">
          <div className="flex items-center justify-between mb-4">
            <AlertCircle className="w-8 h-8 text-cs-red" />
            <span className="text-2xl font-bold">{stats?.severity.critical || 0}</span>
          </div>
          <p className="text-sm text-cs-text-secondary">Critical Severity</p>
          <div className="mt-2 flex items-center gap-2 text-xs">
            <Activity className="w-3 h-3 text-cs-red" />
            <span className="text-cs-red">Immediate attention</span>
          </div>
        </div>

        <div className="cs-panel p-6">
          <div className="flex items-center justify-between mb-4">
            <CheckCircle className="w-8 h-8 text-cs-green" />
            <span className="text-2xl font-bold">{stats?.byStatus?.closed || 0}</span>
          </div>
          <p className="text-sm text-cs-text-secondary">Closed Incidents</p>
          <div className="mt-2 flex items-center gap-2 text-xs">
            <Clock className="w-3 h-3 text-cs-text-muted" />
            <span className="text-cs-text-muted">Resolved</span>
          </div>
        </div>

        <div className="cs-panel p-6">
          <div className="flex items-center justify-between mb-4">
            <Activity className="w-8 h-8 text-cs-blue" />
            <span className="text-2xl font-bold">{stats?.byStatus?.in_progress || 0}</span>
          </div>
          <p className="text-sm text-cs-text-secondary">In Progress</p>
          <div className="mt-2 flex items-center gap-2 text-xs">
            <Shield className="w-3 h-3 text-cs-blue" />
            <span className="text-cs-blue">Being investigated</span>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Classification Distribution */}
        <div className="cs-panel p-6">
          <h3 className="text-lg font-semibold mb-4">ENISA Classification Distribution</h3>
          {classificationData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={classificationData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {classificationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1A1F26', 
                    border: '1px solid #2A3139',
                    borderRadius: '8px'
                  }}
                  labelStyle={{ color: '#E1E8ED' }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center">
              <p className="text-cs-text-muted">No data available</p>
            </div>
          )}
        </div>

        {/* Severity Distribution */}
        <div className="cs-panel p-6">
          <h3 className="text-lg font-semibold mb-4">Severity Distribution</h3>
          {severityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={severityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A3139" />
                <XAxis dataKey="name" stroke="#8B98A5" />
                <YAxis stroke="#8B98A5" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1A1F26', 
                    border: '1px solid #2A3139',
                    borderRadius: '8px'
                  }}
                  labelStyle={{ color: '#E1E8ED' }}
                />
                <Bar dataKey="value" fill="#1D9BF0">
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center">
              <p className="text-cs-text-muted">No data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Incidents */}
      <div className="cs-panel p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Recent Incidents</h3>
          <Link href="/incidents" className="text-cs-blue hover:text-cs-blue-light text-sm">
            View all →
          </Link>
        </div>
        {incidents?.resources && incidents.resources.length > 0 ? (
          <div className="space-y-3">
            {incidents.resources.slice(0, 5).map((incident: any) => (
              <div key={incident.incident_id} className="flex items-center justify-between p-3 bg-cs-darker rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${
                    incident.fine_score >= 80 ? 'bg-cs-red' :
                    incident.fine_score >= 60 ? 'bg-cs-orange' :
                    incident.fine_score >= 40 ? 'bg-cs-yellow' : 'bg-cs-green'
                  }`} />
                  <div>
                    <p className="font-medium text-sm">
                      {incident.name || incident.description || 'Unnamed Incident'}
                    </p>
                    <p className="text-xs text-cs-text-muted">
                      {incident.enisa_classification?.primary || 'Unclassified'} • {incident.status}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-cs-text-secondary">
                  Score: {incident.fine_score || 0}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-cs-text-muted text-center py-8">No incidents available</p>
        )}
      </div>
    </div>
  );
}
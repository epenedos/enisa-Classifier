import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { 
  Play, 
  AlertTriangle, 
  Info,
  Shield,
  Database
} from 'lucide-react';
import IncidentDetails from '@/components/IncidentDetails';
import ClassificationBadge from '@/components/ClassificationBadge';
import axios from 'axios';

// Demo API client
const demoApiClient = {
  getIncidents: async (params?: any) => {
    const response = await axios.get('/api/demo/incidents', { params });
    return response.data;
  },
  getIncident: async (id: string) => {
    const response = await axios.get(`/api/demo/incidents/${id}`);
    return response.data;
  }
};

export default function Demo() {
  const [selectedIncident, setSelectedIncident] = React.useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['demo-incidents'],
    queryFn: () => demoApiClient.getIncidents({ limit: 100 })
  });

  const getSeverityColor = (severity: number) => {
    if (severity >= 80) return 'severity-critical';
    if (severity >= 60) return 'severity-high';
    if (severity >= 40) return 'severity-medium';
    if (severity >= 20) return 'severity-low';
    return 'severity-info';
  };

  const getStatusColor = (status: string) => {
    if (!status || typeof status !== 'string') return 'text-cs-text-secondary';
    
    switch (status.toLowerCase()) {
      case 'new': return 'text-cs-yellow';
      case 'in_progress': return 'text-cs-blue';
      case 'closed': return 'text-cs-text-muted';
      case 'reopened': return 'text-cs-orange';
      default: return 'text-cs-text-secondary';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-cs-text-primary flex items-center gap-3">
            <Play className="w-8 h-8 text-cs-green" />
            Demo Mode
          </h1>
          <p className="mt-2 text-cs-text-secondary">
            Demo incidents with ENISA taxonomy classification
          </p>
        </div>
      </div>

      {/* Info Banner */}
      <div className="cs-panel p-4 border-cs-blue/30 bg-cs-blue/5">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-cs-blue mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-cs-blue mb-1">Demo Mode Active</h3>
            <p className="text-sm text-cs-text-secondary">
              This page shows sample security incidents to demonstrate the ENISA classification system. 
              Real incidents from your CrowdStrike environment will appear on the main Incidents page once API credentials are properly configured.
            </p>
          </div>
        </div>
      </div>

      {/* Demo Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="cs-panel p-4">
          <div className="flex items-center justify-between mb-2">
            <Database className="w-6 h-6 text-cs-blue" />
            <span className="text-xl font-bold">{data?.resources?.length || 0}</span>
          </div>
          <p className="text-sm text-cs-text-secondary">Demo Incidents</p>
        </div>
        <div className="cs-panel p-4">
          <div className="flex items-center justify-between mb-2">
            <AlertTriangle className="w-6 h-6 text-cs-red" />
            <span className="text-xl font-bold">
              {data?.resources?.filter((inc: any) => inc.fine_score >= 80).length || 0}
            </span>
          </div>
          <p className="text-sm text-cs-text-secondary">Critical Severity</p>
        </div>
        <div className="cs-panel p-4">
          <div className="flex items-center justify-between mb-2">
            <Shield className="w-6 h-6 text-cs-yellow" />
            <span className="text-xl font-bold">
              {data?.resources?.filter((inc: any) => inc.status === 'new').length || 0}
            </span>
          </div>
          <p className="text-sm text-cs-text-secondary">New Incidents</p>
        </div>
        <div className="cs-panel p-4">
          <div className="flex items-center justify-between mb-2">
            <Shield className="w-6 h-6 text-cs-green" />
            <span className="text-xl font-bold">
              {data?.resources?.filter((inc: any) => inc.status === 'closed').length || 0}
            </span>
          </div>
          <p className="text-sm text-cs-text-secondary">Resolved</p>
        </div>
      </div>

      {/* Demo Incidents Table */}
      <div className="cs-panel overflow-hidden">
        <div className="p-4 border-b border-cs-border">
          <h2 className="text-lg font-semibold">Demo Security Incidents</h2>
        </div>
        
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="cs-loader"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="cs-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Name</th>
                  <th>ENISA Classification</th>
                  <th>Confidence</th>
                  <th>Created</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {data?.resources?.map((incident: any) => (
                  <tr 
                    key={incident.incident_id}
                    className="cursor-pointer"
                    onClick={() => setSelectedIncident(incident)}
                  >
                    <td className="font-mono text-xs">
                      {incident.incident_id.substring(0, 8)}...
                    </td>
                    <td>
                      <span className={`cs-badge ${getSeverityColor(incident.fine_score)}`}>
                        {incident.fine_score}
                      </span>
                    </td>
                    <td>
                      <span className={`font-medium ${getStatusColor(incident.status)}`}>
                        {incident.status}
                      </span>
                    </td>
                    <td className="max-w-xs truncate">
                      {incident.name}
                    </td>
                    <td>
                      <ClassificationBadge 
                        primary={incident.enisa_classification?.primary}
                        secondary={incident.enisa_classification?.secondary}
                      />
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-cs-darker rounded-full h-2 overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-cs-blue to-cs-blue-light"
                            style={{ width: `${incident.enisa_classification?.confidence || 0}%` }}
                          />
                        </div>
                        <span className="text-xs text-cs-text-secondary">
                          {incident.enisa_classification?.confidence || 0}%
                        </span>
                      </div>
                    </td>
                    <td className="text-cs-text-secondary text-sm">
                      {incident.created_timestamp && !isNaN(incident.created_timestamp)
                        ? format(new Date(incident.created_timestamp * 1000), 'MMM dd, HH:mm')
                        : 'N/A'}
                    </td>
                    <td>
                      <button className="text-cs-blue hover:text-cs-blue-light">
                        View →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Incident Details Modal */}
      {selectedIncident && (
        <IncidentDetails
          incident={selectedIncident}
          onClose={() => setSelectedIncident(null)}
        />
      )}
    </div>
  );
}
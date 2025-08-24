import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { 
  AlertTriangle, 
  ChevronRight, 
  Filter,
  RefreshCw,
  Search,
  Shield,
  Clock,
  Tag,
  TrendingUp,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { apiClient } from '@/services/api';
import IncidentDetails from '@/components/IncidentDetails';
import ClassificationBadge from '@/components/ClassificationBadge';
import Link from 'next/link';

export default function Incidents() {
  const [selectedIncident, setSelectedIncident] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['incidents', filterStatus],
    queryFn: () => apiClient.getIncidents({ 
      limit: 100,
      filter: filterStatus !== 'all' ? `status:'${filterStatus}'` : undefined
    }),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const filteredIncidents = data?.resources?.filter((incident: any) => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      incident.incident_id?.toLowerCase().includes(searchLower) ||
      incident.name?.toLowerCase().includes(searchLower) ||
      incident.description?.toLowerCase().includes(searchLower) ||
      incident.enisa_classification?.primary?.includes(searchLower)
    );
  }) || [];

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

  if (error) {
    const errorStatus = (error as any)?.response?.status;
    const errorMessage = (error as any)?.response?.data?.message || (error as any)?.message;
    
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <AlertCircle className="w-16 h-16 text-cs-red mb-4" />
        <h2 className="text-xl font-semibold mb-2">Failed to Load Incidents</h2>
        <p className="text-cs-text-secondary mb-6 text-center max-w-md">
          {errorStatus === 400 || errorStatus === 404 ? 
            'Your CrowdStrike API credentials work, but may not have access to the incidents endpoint. This could be due to API scope limitations or license restrictions.' :
            errorMessage || 'Unable to fetch incidents from CrowdStrike API'
          }
        </p>
        <div className="flex gap-3">
          <button onClick={() => refetch()} className="cs-button-secondary">
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </button>
          <Link href="/demo" className="cs-button">
            <Shield className="w-4 h-4 mr-2" />
            View Demo Incidents
          </Link>
        </div>
        <p className="text-xs text-cs-text-muted mt-4 text-center">
          Use the Demo page to see how incident classification works with sample data
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-cs-text-primary flex items-center gap-3">
            <AlertTriangle className="w-8 h-8 text-cs-orange" />
            Incidents
          </h1>
          <p className="mt-2 text-cs-text-secondary">
            CrowdStrike incidents classified with ENISA taxonomy
          </p>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="cs-button-secondary flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filters and Search */}
      <div className="cs-panel p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-cs-text-muted" />
            <input
              type="text"
              placeholder="Search incidents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="cs-input pl-10"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="cs-input"
            >
              <option value="all">All Status</option>
              <option value="new">New</option>
              <option value="in_progress">In Progress</option>
              <option value="closed">Closed</option>
              <option value="reopened">Reopened</option>
            </select>
          </div>
        </div>
      </div>

      {/* Incidents Table */}
      <div className="cs-panel overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-cs-blue" />
          </div>
        ) : filteredIncidents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64">
            <Shield className="w-16 h-16 text-cs-text-muted mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Incidents Found</h3>
            <p className="text-cs-text-secondary">
              {searchTerm ? 'Try adjusting your search criteria' : 'No incidents to display'}
            </p>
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
                {filteredIncidents.map((incident: any) => (
                  <tr 
                    key={incident.incident_id}
                    className="cursor-pointer"
                    onClick={() => setSelectedIncident(incident)}
                  >
                    <td className="font-mono text-xs">
                      {incident.incident_id?.substring(0, 8)}...
                    </td>
                    <td>
                      <span className={`cs-badge ${getSeverityColor(incident.fine_score || 0)}`}>
                        {incident.fine_score || 0}
                      </span>
                    </td>
                    <td>
                      <span className={`font-medium ${getStatusColor(incident.status)}`}>
                        {incident.status || 'Unknown'}
                      </span>
                    </td>
                    <td className="max-w-xs truncate">
                      {incident.name || incident.description || 'Unnamed Incident'}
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
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {incident.created_timestamp && !isNaN(incident.created_timestamp)
                          ? format(new Date(incident.created_timestamp * 1000), 'MMM dd, HH:mm')
                          : 'N/A'}
                      </div>
                    </td>
                    <td>
                      <ChevronRight className="w-5 h-5 text-cs-text-muted" />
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
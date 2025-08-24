import React from 'react';
import { format } from 'date-fns';
import { 
  X, 
  AlertTriangle, 
  Clock, 
  User, 
  Shield, 
  Tag,
  FileText,
  Activity,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import ClassificationBadge from './ClassificationBadge';

interface IncidentDetailsProps {
  incident: any;
  onClose: () => void;
}

const IncidentDetails: React.FC<IncidentDetailsProps> = ({ incident, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-cs-panel border border-cs-border rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-cs-border">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-cs-orange" />
            <div>
              <h2 className="text-xl font-bold">Incident Details</h2>
              <p className="text-sm text-cs-text-muted font-mono">
                {incident.incident_id}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-cs-hover rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          {/* ENISA Classification */}
          <div className="bg-cs-darker p-4 rounded-lg">
            <h3 className="text-sm font-semibold text-cs-text-secondary mb-3 flex items-center gap-2">
              <Tag className="w-4 h-4" />
              ENISA Classification
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <ClassificationBadge 
                  primary={incident.enisa_classification?.primary}
                  secondary={incident.enisa_classification?.secondary}
                  size="lg"
                />
                <div className="text-right">
                  <p className="text-xs text-cs-text-muted">Confidence</p>
                  <p className="text-lg font-semibold">
                    {incident.enisa_classification?.confidence || 0}%
                  </p>
                </div>
              </div>
              {incident.enisa_classification?.reasoning && (
                <div className="mt-3 pt-3 border-t border-cs-border">
                  <p className="text-xs text-cs-text-muted mb-2">Classification Reasoning:</p>
                  <ul className="space-y-1">
                    {incident.enisa_classification.reasoning.slice(0, 3).map((reason: string, idx: number) => (
                      <li key={idx} className="text-sm text-cs-text-secondary flex items-start gap-2">
                        <ChevronRight className="w-3 h-3 mt-0.5 flex-shrink-0" />
                        {reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Incident Information */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div>
                <p className="text-xs text-cs-text-muted mb-1">Status</p>
                <p className="font-medium">{incident.status || 'Unknown'}</p>
              </div>
              <div>
                <p className="text-xs text-cs-text-muted mb-1">Severity Score</p>
                <p className="font-medium">{incident.fine_score || 0}</p>
              </div>
              <div>
                <p className="text-xs text-cs-text-muted mb-1">Created</p>
                <p className="font-medium">
                  {incident.created_timestamp && !isNaN(incident.created_timestamp)
                    ? format(new Date(incident.created_timestamp * 1000), 'PPpp')
                    : 'N/A'}
                </p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-cs-text-muted mb-1">State</p>
                <p className="font-medium">{incident.state || 'Unknown'}</p>
              </div>
              <div>
                <p className="text-xs text-cs-text-muted mb-1">Assigned To</p>
                <p className="font-medium">{incident.assigned_to_name || 'Unassigned'}</p>
              </div>
              <div>
                <p className="text-xs text-cs-text-muted mb-1">Modified</p>
                <p className="font-medium">
                  {incident.modified_timestamp && !isNaN(incident.modified_timestamp)
                    ? format(new Date(incident.modified_timestamp * 1000), 'PPpp')
                    : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          {(incident.name || incident.description) && (
            <div>
              <h3 className="text-sm font-semibold text-cs-text-secondary mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Description
              </h3>
              <div className="bg-cs-darker p-4 rounded-lg">
                {incident.name && (
                  <p className="font-medium mb-2">{incident.name}</p>
                )}
                {incident.description && (
                  <p className="text-sm text-cs-text-secondary">
                    {incident.description}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Tactics & Techniques */}
          {(incident.tactics || incident.techniques) && (
            <div>
              <h3 className="text-sm font-semibold text-cs-text-secondary mb-2 flex items-center gap-2">
                <Activity className="w-4 h-4" />
                MITRE ATT&CK
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {incident.tactics && (
                  <div className="bg-cs-darker p-3 rounded-lg">
                    <p className="text-xs text-cs-text-muted mb-2">Tactics</p>
                    <div className="flex flex-wrap gap-2">
                      {(Array.isArray(incident.tactics) ? incident.tactics : [incident.tactics]).map((tactic: string, idx: number) => (
                        <span key={idx} className="cs-badge bg-cs-blue/20 text-cs-blue-light border-cs-blue/30">
                          {tactic}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {incident.techniques && (
                  <div className="bg-cs-darker p-3 rounded-lg">
                    <p className="text-xs text-cs-text-muted mb-2">Techniques</p>
                    <div className="flex flex-wrap gap-2">
                      {(Array.isArray(incident.techniques) ? incident.techniques : [incident.techniques]).map((technique: string, idx: number) => (
                        <span key={idx} className="cs-badge bg-cs-purple/20 text-cs-purple-light border-cs-purple/30">
                          {technique}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Host Information */}
          {incident.hosts && incident.hosts.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-cs-text-secondary mb-2 flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Affected Hosts
              </h3>
              <div className="bg-cs-darker rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-cs-panel">
                    <tr>
                      <th className="px-4 py-2 text-left text-cs-text-muted">Hostname</th>
                      <th className="px-4 py-2 text-left text-cs-text-muted">Platform</th>
                      <th className="px-4 py-2 text-left text-cs-text-muted">OS Version</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cs-border">
                    {incident.hosts.slice(0, 5).map((host: any, idx: number) => (
                      <tr key={idx}>
                        <td className="px-4 py-2">{host.hostname || 'Unknown'}</td>
                        <td className="px-4 py-2">{host.platform_name || 'Unknown'}</td>
                        <td className="px-4 py-2">{host.os_version || 'Unknown'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-cs-border flex justify-between">
          <button
            onClick={onClose}
            className="cs-button-secondary"
          >
            Close
          </button>
          <button className="cs-button flex items-center gap-2">
            <ExternalLink className="w-4 h-4" />
            View in CrowdStrike
          </button>
        </div>
      </div>
    </div>
  );
};

export default IncidentDetails;
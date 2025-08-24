import React, { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { 
  Settings as SettingsIcon, 
  Key, 
  Shield, 
  CheckCircle, 
  XCircle,
  Loader2,
  Save,
  TestTube,
  Trash2,
  Eye,
  EyeOff
} from 'lucide-react';
import { apiClient } from '@/services/api';

export default function Settings() {
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [baseURL, setBaseURL] = useState('https://api.crowdstrike.com');
  const [showSecret, setShowSecret] = useState(false);

  // Check if credentials are configured
  const { data: settingsStatus, refetch: refetchStatus } = useQuery({
    queryKey: ['settings'],
    queryFn: apiClient.getSettings,
  });

  // Save credentials mutation
  const saveMutation = useMutation({
    mutationFn: (credentials: { clientId: string; clientSecret: string; baseURL: string }) =>
      apiClient.saveCredentials(credentials),
    onSuccess: (data) => {
      console.log('Save response:', data);
      if (data.warning) {
        toast.success(data.message);
        toast.error(`Warning: ${data.warning}`, { duration: 6000 });
      } else {
        toast.success('Credentials saved successfully');
      }
      setClientSecret(''); // Clear sensitive data
      refetchStatus();
    },
    onError: (error: any) => {
      console.error('Save error:', error);
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message || 'Failed to save credentials';
      toast.error(errorMessage);
    },
  });

  // Test connection mutation
  const testMutation = useMutation({
    mutationFn: apiClient.testConnection,
    onSuccess: (data) => {
      if (data.success) {
        toast.success('Connection successful!');
      } else {
        toast.error(data.message || 'Connection failed');
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Connection test failed');
    },
  });

  // Clear credentials mutation
  const clearMutation = useMutation({
    mutationFn: apiClient.clearCredentials,
    onSuccess: () => {
      toast.success('Credentials cleared');
      setClientId('');
      setClientSecret('');
      refetchStatus();
    },
    onError: () => {
      toast.error('Failed to clear credentials');
    },
  });

  const handleSave = () => {
    if (!clientId || !clientSecret) {
      toast.error('Please provide both Client ID and Client Secret');
      return;
    }
    saveMutation.mutate({ clientId, clientSecret, baseURL });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-cs-text-primary flex items-center gap-3">
            <SettingsIcon className="w-8 h-8 text-cs-blue" />
            Settings
          </h1>
          <p className="mt-2 text-cs-text-secondary">
            Configure your CrowdStrike API credentials
          </p>
        </div>
        <div className="flex items-center gap-2">
          {settingsStatus?.configured && (
            <div className="flex items-center gap-2 px-4 py-2 bg-cs-green/10 border border-cs-green/30 rounded-lg">
              <CheckCircle className="w-4 h-4 text-cs-green" />
              <span className="text-sm text-cs-green">API Configured</span>
            </div>
          )}
        </div>
      </div>

      {/* API Configuration Card */}
      <div className="cs-panel p-6">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-6 h-6 text-cs-red" />
          <h2 className="text-xl font-semibold">CrowdStrike API Configuration</h2>
        </div>

        <div className="space-y-4">
          {/* Client ID */}
          <div>
            <label className="block text-sm font-medium text-cs-text-secondary mb-2">
              Client ID
            </label>
            <div className="relative">
              <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-cs-text-muted" />
              <input
                type="text"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                placeholder="Enter your CrowdStrike Client ID"
                className="cs-input pl-10"
              />
            </div>
            <p className="mt-1 text-xs text-cs-text-muted">
              Your CrowdStrike API Client ID
            </p>
          </div>

          {/* Client Secret */}
          <div>
            <label className="block text-sm font-medium text-cs-text-secondary mb-2">
              Client Secret
            </label>
            <div className="relative">
              <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-cs-text-muted" />
              <input
                type={showSecret ? 'text' : 'password'}
                value={clientSecret}
                onChange={(e) => setClientSecret(e.target.value)}
                placeholder="Enter your CrowdStrike Client Secret"
                className="cs-input pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowSecret(!showSecret)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cs-text-muted hover:text-cs-text-secondary"
              >
                {showSecret ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
            <p className="mt-1 text-xs text-cs-text-muted">
              Your CrowdStrike API Client Secret (stored securely)
            </p>
          </div>

          {/* Base URL */}
          <div>
            <label className="block text-sm font-medium text-cs-text-secondary mb-2">
              API Base URL
            </label>
            <input
              type="text"
              value={baseURL}
              onChange={(e) => setBaseURL(e.target.value)}
              placeholder="https://api.crowdstrike.com"
              className="cs-input"
            />
            <p className="mt-1 text-xs text-cs-text-muted">
              CrowdStrike API endpoint (default: https://api.crowdstrike.com)
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={handleSave}
              disabled={saveMutation.isPending || !clientId || !clientSecret}
              className="cs-button flex items-center gap-2"
            >
              {saveMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Save Credentials
            </button>

            <button
              onClick={() => testMutation.mutate()}
              disabled={testMutation.isPending || !settingsStatus?.configured}
              className="cs-button-secondary flex items-center gap-2"
            >
              {testMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <TestTube className="w-4 h-4" />
              )}
              Test Connection
            </button>

            {settingsStatus?.configured && (
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to clear the stored credentials?')) {
                    clearMutation.mutate();
                  }
                }}
                disabled={clearMutation.isPending}
                className="cs-button-secondary text-cs-red border-cs-red/30 hover:bg-cs-red/10 flex items-center gap-2"
              >
                {clearMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                Clear Credentials
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Instructions Card */}
      <div className="cs-panel p-6">
        <h3 className="text-lg font-semibold mb-4">How to get your API credentials</h3>
        <ol className="space-y-3 text-sm text-cs-text-secondary">
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-cs-blue/20 text-cs-blue rounded-full flex items-center justify-center text-xs font-bold">
              1
            </span>
            <span>Log in to your CrowdStrike Falcon console</span>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-cs-blue/20 text-cs-blue rounded-full flex items-center justify-center text-xs font-bold">
              2
            </span>
            <span>Navigate to Support → API Clients and Keys</span>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-cs-blue/20 text-cs-blue rounded-full flex items-center justify-center text-xs font-bold">
              3
            </span>
            <span>Click "Add new API client"</span>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-cs-blue/20 text-cs-blue rounded-full flex items-center justify-center text-xs font-bold">
              4
            </span>
            <span>
              Select the following scopes:
              <ul className="mt-2 ml-6 space-y-1">
                <li>• Incidents: Read</li>
                <li>• Detections: Read</li>
                <li>• Alerts: Read</li>
              </ul>
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 bg-cs-blue/20 text-cs-blue rounded-full flex items-center justify-center text-xs font-bold">
              5
            </span>
            <span>Copy the Client ID and Client Secret</span>
          </li>
        </ol>
      </div>
    </div>
  );
}
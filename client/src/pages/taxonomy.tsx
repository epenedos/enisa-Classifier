import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Database, 
  Tag, 
  Shield, 
  AlertTriangle,
  Info,
  Search
} from 'lucide-react';
import { apiClient } from '@/services/api';
import ClassificationBadge from '@/components/ClassificationBadge';

export default function Taxonomy() {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<string | null>(null);

  const { data: taxonomy, isLoading } = useQuery({
    queryKey: ['taxonomy'],
    queryFn: apiClient.getTaxonomy,
  });

  const filteredCategories = React.useMemo(() => {
    if (!taxonomy) return [];
    
    return Object.entries(taxonomy).filter(([key, category]: [string, any]) => {
      if (!searchTerm) return true;
      const searchLower = searchTerm.toLowerCase();
      return (
        key.toLowerCase().includes(searchLower) ||
        category.name.toLowerCase().includes(searchLower) ||
        category.description.toLowerCase().includes(searchLower) ||
        Object.values(category.subcategories || {}).some((sub: any) => 
          sub.toLowerCase().includes(searchLower)
        )
      );
    });
  }, [taxonomy, searchTerm]);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'malicious-code': return <AlertTriangle className="w-5 h-5 text-cs-red" />;
      case 'intrusions': return <Shield className="w-5 h-5 text-cs-orange" />;
      case 'intrusion-attempts': return <Shield className="w-5 h-5 text-cs-yellow" />;
      case 'information-gathering': return <Search className="w-5 h-5 text-cs-blue" />;
      case 'availability': return <Database className="w-5 h-5 text-cs-purple" />;
      case 'information-security': return <Shield className="w-5 h-5 text-cs-green" />;
      default: return <Tag className="w-5 h-5 text-cs-text-muted" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-cs-text-primary flex items-center gap-3">
          <Database className="w-8 h-8 text-cs-purple" />
          ENISA Taxonomy
        </h1>
        <p className="mt-2 text-cs-text-secondary">
          European Union Agency for Cybersecurity Reference Incident Classification
        </p>
      </div>

      {/* Info Banner */}
      <div className="cs-panel p-4 border-cs-blue/30 bg-cs-blue/5">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-cs-blue mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-cs-blue mb-1">About ENISA Taxonomy</h3>
            <p className="text-sm text-cs-text-secondary">
              The ENISA Reference Incident Classification Taxonomy provides a standardized way to categorize 
              cybersecurity incidents. This classification helps organizations understand threat patterns, 
              improve response procedures, and facilitate information sharing across the cybersecurity community.
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="cs-panel p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-cs-text-muted" />
          <input
            type="text"
            placeholder="Search taxonomy categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="cs-input pl-10"
          />
        </div>
      </div>

      {/* Taxonomy Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="cs-loader"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredCategories.map(([key, category]: [string, any]) => (
            <div key={key} className="cs-panel cs-card-hover">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {getCategoryIcon(key)}
                    <div>
                      <h3 className="text-lg font-semibold text-cs-text-primary">
                        {category.name}
                      </h3>
                      <ClassificationBadge primary={key} size="sm" />
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedCategory(selectedCategory === key ? null : key)}
                    className="text-cs-blue hover:text-cs-blue-light text-sm"
                  >
                    {selectedCategory === key ? 'Hide' : 'Details'}
                  </button>
                </div>

                <p className="text-cs-text-secondary mb-4">
                  {category.description}
                </p>

                {selectedCategory === key && category.subcategories && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-cs-text-primary">Subcategories:</h4>
                    <div className="space-y-2">
                      {Object.entries(category.subcategories).map(([subKey, subDesc]: [string, any]) => (
                        <div key={subKey} className="bg-cs-darker p-3 rounded-lg">
                          <div className="flex items-start justify-between">
                            <div>
                              <span className="font-medium text-cs-text-primary">
                                {subKey.replace('-', ' ')}
                              </span>
                              <p className="text-sm text-cs-text-secondary mt-1">
                                {subDesc}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {category.subcategories && selectedCategory !== key && (
                  <div className="flex flex-wrap gap-2">
                    {Object.keys(category.subcategories).slice(0, 3).map((subKey) => (
                      <span key={subKey} className="cs-badge bg-cs-panel text-cs-text-secondary border border-cs-border">
                        {subKey.replace('-', ' ')}
                      </span>
                    ))}
                    {Object.keys(category.subcategories).length > 3 && (
                      <span className="cs-badge bg-cs-panel text-cs-text-muted border border-cs-border">
                        +{Object.keys(category.subcategories).length - 3} more
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredCategories.length === 0 && !isLoading && (
        <div className="cs-panel p-12 text-center">
          <Database className="w-16 h-16 text-cs-text-muted mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Categories Found</h3>
          <p className="text-cs-text-secondary">
            Try adjusting your search criteria to find taxonomy categories.
          </p>
        </div>
      )}
    </div>
  );
}
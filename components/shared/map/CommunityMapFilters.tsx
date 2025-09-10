'use client'

import React from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  FunnelIcon,
  XMarkIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'

export interface MapFilters {
  core_values: string[]
  need_category: string | null
  min_funding: string | null
  max_funding: string | null
  urgent_only: boolean
}

interface CommunityMapFiltersProps {
  filters: MapFilters
  onFiltersChange: (filters: MapFilters) => void
  isLoading?: boolean
  resultCount?: number
}

const coreValueOptions = [
  "Clean Air",
  "Clean Water", 
  "Safe Cities",
  "Zero Waste",
  "Fair Trade"
]

const needCategoryOptions = [
  { value: 'infrastructure', label: 'Infrastructure' },
  { value: 'education', label: 'Education' },
  { value: 'health', label: 'Healthcare' },
  { value: 'environment', label: 'Environment' },
  { value: 'social', label: 'Social Impact' }
]

const fundingRangeOptions = [
  { min: null, max: null, label: 'Any Amount' },
  { min: '0', max: '1000', label: 'Under $1K' },
  { min: '1000', max: '5000', label: '$1K - $5K' },
  { min: '5000', max: '10000', label: '$5K - $10K' },
  { min: '10000', max: '25000', label: '$10K - $25K' },
  { min: '25000', max: null, label: '$25K+' }
]

export default function CommunityMapFilters({ 
  filters, 
  onFiltersChange, 
  isLoading = false,
  resultCount 
}: CommunityMapFiltersProps) {
  const [isExpanded, setIsExpanded] = React.useState(false)

  const hasActiveFilters = 
    filters.core_values.length > 0 ||
    filters.need_category ||
    filters.min_funding ||
    filters.max_funding ||
    filters.urgent_only

  const handleCoreValueToggle = (value: string) => {
    const newValues = filters.core_values.includes(value)
      ? filters.core_values.filter(v => v !== value)
      : [...filters.core_values, value]
    
    onFiltersChange({ ...filters, core_values: newValues })
  }

  const handleCategoryChange = (category: string | null) => {
    onFiltersChange({ ...filters, need_category: category })
  }

  const handleFundingRangeChange = (min: string | null, max: string | null) => {
    onFiltersChange({ ...filters, min_funding: min, max_funding: max })
  }

  const handleUrgentToggle = () => {
    onFiltersChange({ ...filters, urgent_only: !filters.urgent_only })
  }

  const clearAllFilters = () => {
    onFiltersChange({
      core_values: [],
      need_category: null,
      min_funding: null,
      max_funding: null,
      urgent_only: false
    })
  }

  const currentFundingRange = fundingRangeOptions.find(
    option => option.min === filters.min_funding && option.max === filters.max_funding
  ) || fundingRangeOptions[0]

  return (
    <Card className="mb-4">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FunnelIcon className="h-5 w-5 text-medium-contrast" />
            <h3 className="font-medium text-high-contrast">Filter Communities</h3>
            {hasActiveFilters && (
              <Badge variant="secondary" className="ml-2">
                {filters.core_values.length + 
                 (filters.need_category ? 1 : 0) + 
                 (filters.min_funding || filters.max_funding ? 1 : 0) + 
                 (filters.urgent_only ? 1 : 0)} active
              </Badge>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            {resultCount !== undefined && (
              <span className="text-sm text-medium-contrast">
                {isLoading ? 'Loading...' : `${resultCount} communities`}
              </span>
            )}
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? 'Collapse' : 'Expand'}
            </Button>
          </div>
        </div>

        {/* Quick Filters (Always Visible) */}
        <div className="flex flex-wrap gap-2 mb-4">
          <Button
            variant={filters.urgent_only ? "default" : "outline"}
            size="sm"
            onClick={handleUrgentToggle}
            className="flex items-center gap-1"
          >
            <ExclamationTriangleIcon className="h-3 w-3" />
            Urgent Only
          </Button>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
              className="flex items-center gap-1 text-red-600 hover:text-red-700"
            >
              <XMarkIcon className="h-3 w-3" />
              Clear All
            </Button>
          )}
        </div>

        {/* Expanded Filters */}
        {isExpanded && (
          <div className="space-y-6">
            {/* Core Values */}
            <div>
              <h4 className="font-medium text-sm text-high-contrast mb-3">Core Values</h4>
              <div className="flex flex-wrap gap-2">
                {coreValueOptions.map(value => (
                  <Button
                    key={value}
                    variant={filters.core_values.includes(value) ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleCoreValueToggle(value)}
                    className="text-xs"
                  >
                    {value}
                  </Button>
                ))}
              </div>
            </div>

            {/* Need Category */}
            <div>
              <h4 className="font-medium text-sm text-high-contrast mb-3">Need Category</h4>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={!filters.need_category ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleCategoryChange(null)}
                  className="text-xs"
                >
                  All Categories
                </Button>
                {needCategoryOptions.map(option => (
                  <Button
                    key={option.value}
                    variant={filters.need_category === option.value ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleCategoryChange(option.value)}
                    className="text-xs"
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Funding Range */}
            <div>
              <h4 className="font-medium text-sm text-high-contrast mb-3 flex items-center gap-2">
                <CurrencyDollarIcon className="h-4 w-4" />
                Funding Range
              </h4>
              <div className="flex flex-wrap gap-2">
                {fundingRangeOptions.map((option, index) => (
                  <Button
                    key={index}
                    variant={
                      option.min === filters.min_funding && option.max === filters.max_funding
                        ? "default" 
                        : "outline"
                    }
                    size="sm"
                    onClick={() => handleFundingRangeChange(option.min, option.max)}
                    className="text-xs"
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Active Filters Summary */}
        {hasActiveFilters && (
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex flex-wrap gap-2">
              {filters.core_values.map(value => (
                <Badge 
                  key={value}
                  variant="secondary"
                  className="flex items-center gap-1"
                >
                  {value}
                  <XMarkIcon 
                    className="h-3 w-3 cursor-pointer hover:text-red-600" 
                    onClick={() => handleCoreValueToggle(value)}
                  />
                </Badge>
              ))}
              
              {filters.need_category && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  {needCategoryOptions.find(opt => opt.value === filters.need_category)?.label}
                  <XMarkIcon 
                    className="h-3 w-3 cursor-pointer hover:text-red-600" 
                    onClick={() => handleCategoryChange(null)}
                  />
                </Badge>
              )}
              
              {(filters.min_funding || filters.max_funding) && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  {currentFundingRange.label}
                  <XMarkIcon 
                    className="h-3 w-3 cursor-pointer hover:text-red-600" 
                    onClick={() => handleFundingRangeChange(null, null)}
                  />
                </Badge>
              )}
              
              {filters.urgent_only && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  <ExclamationTriangleIcon className="h-3 w-3" />
                  Urgent Only
                  <XMarkIcon 
                    className="h-3 w-3 cursor-pointer hover:text-red-600" 
                    onClick={handleUrgentToggle}
                  />
                </Badge>
              )}
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}



'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  BuildingOffice2Icon,
  CheckCircleIcon,
  XMarkIcon,
  EyeIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  CurrencyDollarIcon,
  UsersIcon,
  ClockIcon
} from '@heroicons/react/24/outline'

interface Brand {
  id: string
  companyName: string
  contactPerson: string
  email: string
  industry: string
  website?: string
  description?: string
  created_at: string
  verification_status: string
  verification_documents: string[]
  total_sponsored: number
  communities_supported: number
  last_activity: string
}

interface AdminBrandVerificationProps {
  brands: Brand[]
}

export default function AdminBrandVerification({
  brands: initialBrands
}: AdminBrandVerificationProps) {
  const [brands, setBrands] = useState(initialBrands)
  const [selectedTab, setSelectedTab] = useState<'pending' | 'verified' | 'rejected' | 'all'>('pending')
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  const handleVerifyBrand = async (brandId: string) => {
    setIsLoading(true)
    try {
      // In a real implementation, you would update a brand verification table
      console.log('Verifying brand:', brandId)
      
      // Update local state
      setBrands(prev => 
        prev.map(b => 
          b.id === brandId 
            ? { ...b, verification_status: 'verified' }
            : b
        )
      )
      
      alert('Brand verified successfully!')
    } catch (error) {
      console.error('Error verifying brand:', error)
      alert('Error verifying brand')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRejectBrand = async (brandId: string, reason?: string) => {
    const rejectionReason = reason || prompt('Please provide a reason for rejection:')
    if (!rejectionReason) return

    setIsLoading(true)
    try {
      console.log('Rejecting brand:', brandId, 'Reason:', rejectionReason)
      
      // Update local state
      setBrands(prev => 
        prev.map(b => 
          b.id === brandId 
            ? { ...b, verification_status: 'rejected', rejection_reason: rejectionReason }
            : b
        )
      )
      
      alert('Brand verification rejected.')
    } catch (error) {
      console.error('Error rejecting brand:', error)
      alert('Error rejecting brand')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSuspendBrand = async (brandId: string) => {
    if (!confirm('Are you sure you want to suspend this brand? They will not be able to create new sponsorships.')) {
      return
    }

    setIsLoading(true)
    try {
      console.log('Suspending brand:', brandId)
      
      // Update local state
      setBrands(prev => 
        prev.map(b => 
          b.id === brandId 
            ? { ...b, verification_status: 'suspended' }
            : b
        )
      )
      
      alert('Brand suspended successfully.')
    } catch (error) {
      console.error('Error suspending brand:', error)
      alert('Error suspending brand')
    } finally {
      setIsLoading(false)
    }
  }

  const filteredBrands = brands.filter(brand => {
    if (selectedTab === 'all') return true
    return brand.verification_status === selectedTab
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
      case 'suspended':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300'
      default:
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
    }
  }

  const pendingCount = brands.filter(b => b.verification_status === 'pending').length
  const verifiedCount = brands.filter(b => b.verification_status === 'verified').length
  const rejectedCount = brands.filter(b => b.verification_status === 'rejected').length

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card p-4 rounded-lg border">
          <div className="flex items-center gap-3">
            <ClockIcon className="h-8 w-8 text-yellow-600" />
            <div>
              <p className="text-sm text-medium-contrast">Pending</p>
              <p className="text-2xl font-bold text-high-contrast">{pendingCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-card p-4 rounded-lg border">
          <div className="flex items-center gap-3">
            <ShieldCheckIcon className="h-8 w-8 text-green-600" />
            <div>
              <p className="text-sm text-medium-contrast">Verified</p>
              <p className="text-2xl font-bold text-high-contrast">{verifiedCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-card p-4 rounded-lg border">
          <div className="flex items-center gap-3">
            <XMarkIcon className="h-8 w-8 text-red-600" />
            <div>
              <p className="text-sm text-medium-contrast">Rejected</p>
              <p className="text-2xl font-bold text-high-contrast">{rejectedCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-card p-4 rounded-lg border">
          <div className="flex items-center gap-3">
            <BuildingOffice2Icon className="h-8 w-8 text-primary" />
            <div>
              <p className="text-sm text-medium-contrast">Total Brands</p>
              <p className="text-2xl font-bold text-high-contrast">{brands.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-border">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'pending', label: 'Pending', count: pendingCount },
            { key: 'verified', label: 'Verified', count: verifiedCount },
            { key: 'rejected', label: 'Rejected', count: rejectedCount },
            { key: 'all', label: 'All Brands', count: brands.length }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setSelectedTab(tab.key as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                selectedTab === tab.key
                  ? 'border-primary text-primary'
                  : 'border-transparent text-medium-contrast hover:text-high-contrast hover:border-border'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </nav>
      </div>

      {/* Brands List */}
      <div className="space-y-4">
        {filteredBrands.map((brand) => (
          <div key={brand.id} className="bg-card p-6 rounded-lg border">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-high-contrast">
                    {brand.companyName}
                  </h3>
                  <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(brand.verification_status)}`}>
                    {brand.verification_status.toUpperCase()}
                  </span>
                </div>
                
                <div className="space-y-2 text-sm text-medium-contrast">
                  <div className="flex items-center gap-4">
                    <span><strong>Contact:</strong> {brand.contactPerson}</span>
                    <span><strong>Industry:</strong> {brand.industry}</span>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-1">
                      <CurrencyDollarIcon className="h-4 w-4" />
                      <span>Sponsored: ${brand.total_sponsored.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <UsersIcon className="h-4 w-4" />
                      <span>Communities: {brand.communities_supported}</span>
                    </div>
                    <span>Joined: {new Date(brand.created_at).toLocaleDateString()}</span>
                  </div>

                  <div>
                    <span><strong>Documents:</strong> {brand.verification_documents.length} submitted</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 ml-4">
                <button
                  onClick={() => setSelectedBrand(brand)}
                  className="p-2 text-medium-contrast hover:text-high-contrast border border-border rounded-md hover:bg-muted"
                  title="View details"
                >
                  <EyeIcon className="h-4 w-4" />
                </button>

                {brand.verification_status === 'pending' && (
                  <>
                    <button
                      onClick={() => handleVerifyBrand(brand.id)}
                      disabled={isLoading}
                      className="flex items-center gap-1 px-3 py-1 text-green-600 hover:text-green-700 border border-green-200 rounded-md hover:bg-green-50 disabled:opacity-50"
                    >
                      <CheckCircleIcon className="h-4 w-4" />
                      Verify
                    </button>
                    
                    <button
                      onClick={() => handleRejectBrand(brand.id)}
                      disabled={isLoading}
                      className="flex items-center gap-1 px-3 py-1 text-red-600 hover:text-red-700 border border-red-200 rounded-md hover:bg-red-50 disabled:opacity-50"
                    >
                      <XMarkIcon className="h-4 w-4" />
                      Reject
                    </button>
                  </>
                )}

                {brand.verification_status === 'verified' && (
                  <button
                    onClick={() => handleSuspendBrand(brand.id)}
                    disabled={isLoading}
                    className="flex items-center gap-1 px-3 py-1 text-orange-600 hover:text-orange-700 border border-orange-200 rounded-md hover:bg-orange-50 disabled:opacity-50"
                  >
                    <ExclamationTriangleIcon className="h-4 w-4" />
                    Suspend
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {filteredBrands.length === 0 && (
          <div className="text-center py-12 text-medium-contrast">
            <BuildingOffice2Icon className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No brands found for this filter.</p>
          </div>
        )}
      </div>

      {/* Brand Details Modal */}
      {selectedBrand && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-card rounded-lg max-w-4xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-high-contrast">
                  Brand Verification Details
                </h3>
                <button
                  onClick={() => setSelectedBrand(null)}
                  className="p-2 text-medium-contrast hover:text-high-contrast"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Information */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-high-contrast">Company Information</h4>
                  
                  <div>
                    <label className="font-medium text-high-contrast">Company Name</label>
                    <p className="text-medium-contrast">{selectedBrand.companyName}</p>
                  </div>

                  <div>
                    <label className="font-medium text-high-contrast">Contact Person</label>
                    <p className="text-medium-contrast">{selectedBrand.contactPerson}</p>
                  </div>

                  <div>
                    <label className="font-medium text-high-contrast">Email</label>
                    <p className="text-medium-contrast">{selectedBrand.email}</p>
                  </div>

                  <div>
                    <label className="font-medium text-high-contrast">Industry</label>
                    <p className="text-medium-contrast">{selectedBrand.industry}</p>
                  </div>

                  {selectedBrand.website && (
                    <div>
                      <label className="font-medium text-high-contrast">Website</label>
                      <a 
                        href={selectedBrand.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary/80"
                      >
                        {selectedBrand.website}
                      </a>
                    </div>
                  )}

                  {selectedBrand.description && (
                    <div>
                      <label className="font-medium text-high-contrast">Description</label>
                      <p className="text-medium-contrast">{selectedBrand.description}</p>
                    </div>
                  )}
                </div>

                {/* Verification Information */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-high-contrast">Verification Status</h4>
                  
                  <div>
                    <label className="font-medium text-high-contrast">Status</label>
                    <span className={`inline-block text-sm px-3 py-1 rounded-full mt-1 ${getStatusColor(selectedBrand.verification_status)}`}>
                      {selectedBrand.verification_status.toUpperCase()}
                    </span>
                  </div>

                  <div>
                    <label className="font-medium text-high-contrast">Submitted Documents</label>
                    <ul className="text-medium-contrast space-y-1">
                      {selectedBrand.verification_documents.map((doc, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <CheckCircleIcon className="h-4 w-4 text-green-600" />
                          {doc}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <label className="font-medium text-high-contrast">Registration Date</label>
                    <p className="text-medium-contrast">
                      {new Date(selectedBrand.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div>
                    <label className="font-medium text-high-contrast">Last Activity</label>
                    <p className="text-medium-contrast">
                      {new Date(selectedBrand.last_activity).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Platform Activity */}
              <div className="mt-6 pt-6 border-t">
                <h4 className="font-semibold text-high-contrast mb-4">Platform Activity</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <CurrencyDollarIcon className="h-8 w-8 mx-auto text-green-600 mb-2" />
                    <p className="text-2xl font-bold text-high-contrast">
                      ${selectedBrand.total_sponsored.toLocaleString()}
                    </p>
                    <p className="text-sm text-medium-contrast">Total Sponsored</p>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <UsersIcon className="h-8 w-8 mx-auto text-primary mb-2" />
                    <p className="text-2xl font-bold text-high-contrast">
                      {selectedBrand.communities_supported}
                    </p>
                    <p className="text-sm text-medium-contrast">Communities Supported</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              {selectedBrand.verification_status === 'pending' && (
                <div className="flex gap-3 mt-6 pt-4 border-t">
                  <button
                    onClick={() => {
                      handleVerifyBrand(selectedBrand.id)
                      setSelectedBrand(null)
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    <CheckCircleIcon className="h-4 w-4" />
                    Verify Brand
                  </button>
                  
                  <button
                    onClick={() => {
                      handleRejectBrand(selectedBrand.id)
                      setSelectedBrand(null)
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                  >
                    <XMarkIcon className="h-4 w-4" />
                    Reject Verification
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

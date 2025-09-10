'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import LocationAutocomplete from '@/components/shared/map/LocationAutocomplete'

interface CreateCommunityFormProps {
  userProfile: {
    id: string
    full_name?: string | null
    user_type: string
  } | null
}

// Core value options with colors
const coreValueOptions = [
  {
    value: 'clean_air',
    label: 'Clean Air',
    color: '#87CEEB',
    description: 'Reducing air pollution and improving air quality'
  },
  {
    value: 'clean_water',
    label: 'Clean Water',
    color: '#4682B4',
    description: 'Ensuring access to safe, clean drinking water'
  },
  {
    value: 'safe_cities',
    label: 'Safe Cities',
    color: '#32CD32',
    description: 'Creating secure and livable urban environments'
  },
  {
    value: 'zero_waste',
    label: 'Zero Waste',
    color: '#FFD700',
    description: 'Minimizing waste and promoting circular economy'
  },
  {
    value: 'fair_trade',
    label: 'Fair Trade',
    color: '#FF69B4',
    description: 'Supporting ethical and sustainable commerce'
  }
]

export default function CreateCommunityForm({ userProfile }: CreateCommunityFormProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [selectedCoreValues, setSelectedCoreValues] = useState<string[]>([])
  const [membershipType, setMembershipType] = useState('open')
  const [locationAddress, setLocationAddress] = useState('')
  const [locationCoordinates, setLocationCoordinates] = useState<{latitude: number, longitude: number} | null>(null)
  const [maxMembers, setMaxMembers] = useState('')
  const [loading, setLoading] = useState(false)
  
  const { toast } = useToast()
  const router = useRouter()

  const handleLocationSelect = (location: { address: string, latitude: number, longitude: number }) => {
    setLocationAddress(location.address)
    setLocationCoordinates({ latitude: location.latitude, longitude: location.longitude })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (loading) {
      console.log('⏳ Already loading, preventing double submission')
      return
    }
    
    setLoading(true)
    console.log('🔄 Starting community creation...')

    try {
      // Validation
      if (selectedCoreValues.length < 1) {
        toast({
          title: "Invalid selection",
          description: "Please select at least 1 core value for your community.",
          variant: "destructive",
        })
        setLoading(false)
        return
      }

      if (!name.trim()) {
        toast({
          title: "Name required",
          description: "Please enter a community name.",
          variant: "destructive",
        })
        setLoading(false)
        return
      }

      if (!description.trim()) {
        toast({
          title: "Description required", 
          description: "Please enter a community description.",
          variant: "destructive",
        })
        setLoading(false)
        return
      }

      if (!userProfile) {
        toast({
          title: "Profile error",
          description: "User profile not found. Please try logging in again.",
          variant: "destructive",
        })
        setLoading(false)
        return
      }

      // Prepare data for API
      const communityData = {
        name: name.trim(),
        description: description.trim(),
        core_values: selectedCoreValues,
        membership_type: membershipType,
        location_address: locationAddress.trim() || null,
        location_coordinates: locationCoordinates,
        max_members: maxMembers ? parseInt(maxMembers) : null
      }

      console.log('📝 Submitting community data:', communityData)

      // Call API endpoint
      const response = await fetch('/api/communities', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(communityData)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || `HTTP ${response.status}`)
      }

      if (result.success && result.community) {
        console.log('✅ Community created successfully:', result.community.id)
        
        toast({
          title: "Community Created!",
          description: `${result.community.name} has been created successfully.`,
          variant: "default",
        })

        // Redirect to the new community
        router.push(`/communities/${result.community.id}`)
      } else {
        throw new Error('Community creation failed: No community returned')
      }

    } catch (error: any) {
      console.error('❌ Community creation failed:', error)
      
      toast({
        title: "Creation Failed",
        description: error.message || "Failed to create community. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCoreValueChange = (value: string, checked: boolean) => {
    if (checked) {
      setSelectedCoreValues([...selectedCoreValues, value])
    } else {
      setSelectedCoreValues(selectedCoreValues.filter(v => v !== value))
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Information */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold">Basic Information</h2>
          
          <div>
            <Label htmlFor="name">Community Name *</Label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input mt-1"
              placeholder="Enter community name"
              required
            />
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input mt-1 min-h-[100px]"
              placeholder="Describe your community's mission and goals"
              required
            />
          </div>
        </div>

        {/* Core Values */}
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-2">Core Values *</h2>
            <p className="text-sm text-gray-600 mb-4">
              Select the values that best represent your community (select at least 1)
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {coreValueOptions.map((option) => (
              <div key={option.value} className="flex items-start space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                <Checkbox
                  id={option.value}
                  checked={selectedCoreValues.includes(option.value)}
                  onCheckedChange={(checked) => 
                    handleCoreValueChange(option.value, checked as boolean)
                  }
                />
                <div className="flex-1">
                  <Label 
                    htmlFor={option.value}
                    className="font-medium cursor-pointer"
                    style={{ color: option.color }}
                  >
                    {option.label}
                  </Label>
                  <p className="text-sm text-gray-600 mt-1">
                    {option.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Membership Settings */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold">Membership Settings</h2>
          
          <div>
            <Label>Membership Type</Label>
            <RadioGroup 
              value={membershipType} 
              onValueChange={setMembershipType}
              className="mt-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="open" id="open" />
                <Label htmlFor="open">Open - Anyone can join</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="application" id="application" />
                <Label htmlFor="application">Application Required</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="invite_only" id="invite_only" />
                <Label htmlFor="invite_only">Invite Only</Label>
              </div>
            </RadioGroup>
          </div>

          <div>
            <Label htmlFor="maxMembers">Maximum Members (optional)</Label>
            <input
              id="maxMembers"
              type="number"
              value={maxMembers}
              onChange={(e) => setMaxMembers(e.target.value)}
              className="input mt-1"
              placeholder="Leave empty for unlimited"
              min="1"
            />
          </div>
        </div>

        {/* Location */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold">Location (Optional)</h2>
          
          <div>
            <Label htmlFor="location">Community Location</Label>
            <LocationAutocomplete
              onLocationSelect={handleLocationSelect}
              placeholder="Enter location (city, neighborhood, etc.)"
            />
            {locationAddress && (
              <p className="text-sm text-gray-600 mt-2">
                Selected: {locationAddress}
              </p>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-4 pt-6 border-t">
          <button
            type="button"
            onClick={() => router.back()}
            className="btn btn-outline"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              'Create Community'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
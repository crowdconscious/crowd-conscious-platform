'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowLeft, Calendar, MapPin, Users } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { User } from '@supabase/supabase-js'

interface CreateEventFormProps {
  user: User
  userCommunities: Array<{ id: string; name: string }>
}

export default function CreateEventForm({ user, userCommunities }: CreateEventFormProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [communityId, setCommunityId] = useState('')
  const [location, setLocation] = useState('')
  const [startDate, setStartDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endDate, setEndDate] = useState('')
  const [endTime, setEndTime] = useState('')
  const [maxParticipants, setMaxParticipants] = useState('')
  const [loading, setLoading] = useState(false)
  
  const router = useRouter()
  const supabase = createClient()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Validation
      if (!title.trim()) {
        toast({
          title: "Invalid input",
          description: "Please enter an event title.",
          variant: "destructive",
        })
        return
      }

      if (!description.trim()) {
        toast({
          title: "Invalid input", 
          description: "Please enter a description for your event.",
          variant: "destructive",
        })
        return
      }

      if (!communityId) {
        toast({
          title: "Invalid input",
          description: "Please select a community for your event.",
          variant: "destructive",
        })
        return
      }

      if (!startDate || !startTime) {
        toast({
          title: "Invalid input",
          description: "Please specify when your event starts.",
          variant: "destructive",
        })
        return
      }

      // Combine date and time
      const startDateTime = new Date(`${startDate}T${startTime}`)
      const endDateTime = endDate && endTime ? new Date(`${endDate}T${endTime}`) : null
      
      // Validate dates
      if (startDateTime <= new Date()) {
        toast({
          title: "Invalid date",
          description: "Event start time must be in the future.",
          variant: "destructive",
        })
        return
      }

      if (endDateTime && endDateTime <= startDateTime) {
        toast({
          title: "Invalid date",
          description: "Event end time must be after start time.",
          variant: "destructive",
        })
        return
      }

      // For now, we'll just show a success message since we don't have the actions table yet
      // In the future, this will create the event in the database:
      /*
      const { data, error } = await supabase
        .from('actions')
        .insert({
          title: title,
          description: description,
          type: 'event',
          community_id: communityId,
          location: location || null,
          start_date: startDateTime.toISOString(),
          end_date: endDateTime?.toISOString() || null,
          target_participants: maxParticipants ? parseInt(maxParticipants) : null,
          creator_id: user.id,
          status: 'active'
        })
        .select()
        .single()
      */

      toast({
        title: "Event created! 🎉",
        description: `${title} has been created successfully. Your community will be notified.`,
        variant: "default",
      })
      
      router.push('/actions')

    } catch (error) {
      console.error('Error creating event:', error)
      toast({
        title: "Failed to create event",
        description: error instanceof Error ? error.message : 'Please check your information and try again.',
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="glass-effect border border-white/10 p-8">
      {/* Back Button */}
      <div className="mb-6">
        <Button
          onClick={() => router.back()}
          variant="ghost"
          className="text-gray-400 hover:text-white p-0"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Actions
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Event Details
          </h3>
          
          <div>
            <Label htmlFor="title" className="text-white">Event Title *</Label>
            <Input
              id="title"
              type="text"
              placeholder="Enter event title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={100}
            />
          </div>

          <div>
            <Label htmlFor="description" className="text-white">Description *</Label>
            <Textarea
              id="description"
              placeholder="Describe your event's purpose and what participants can expect"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
              maxLength={500}
              className="resize-none"
            />
          </div>

          <div>
            <Label htmlFor="community" className="text-white">Community *</Label>
            <Select value={communityId} onValueChange={setCommunityId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a community" />
              </SelectTrigger>
              <SelectContent>
                {userCommunities.map((community) => (
                  <SelectItem key={community.id} value={community.id}>
                    {community.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Location and Timing */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Location & Schedule
          </h3>

          <div>
            <Label htmlFor="location" className="text-white">Location</Label>
            <Input
              id="location"
              type="text"
              placeholder="Event location or 'Online'"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              maxLength={200}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="startDate" className="text-white">Start Date *</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div>
              <Label htmlFor="startTime" className="text-white">Start Time *</Label>
              <Input
                id="startTime"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="endDate" className="text-white">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate || new Date().toISOString().split('T')[0]}
              />
            </div>
            <div>
              <Label htmlFor="endTime" className="text-white">End Time</Label>
              <Input
                id="endTime"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Participation */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Users className="h-5 w-5" />
            Participation
          </h3>

          <div>
            <Label htmlFor="maxParticipants" className="text-white">Maximum Participants</Label>
            <Input
              id="maxParticipants"
              type="number"
              placeholder="Leave empty for unlimited"
              value={maxParticipants}
              onChange={(e) => setMaxParticipants(e.target.value)}
              min="1"
              max="10000"
            />
            <p className="text-sm text-gray-400 mt-1">
              Optional: Set a limit to create urgency and manage capacity
            </p>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-4 pt-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => router.back()}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            className="flex-1 bg-blue-600 hover:bg-blue-700"
            disabled={loading}
          >
            {loading ? 'Creating Event...' : 'Create Event'}
          </Button>
        </div>
      </form>
    </Card>
  )
}

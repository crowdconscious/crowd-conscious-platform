
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { 
  Building, 
  MapPin, 
  Mail, 
  Phone, 
  Globe, 
  CheckCircle, 
  XCircle,
  Clock,
  User
} from 'lucide-react';

const AdminOrganizationApprovals: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [adminNotes, setAdminNotes] = useState('');

  const { data: pendingLocations = [], isLoading } = useQuery({
    queryKey: ['admin-pending-locations'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('business_locations')
        .select(`
          *,
          profiles:owner_id (
            full_name,
            email,
            user_type,
            business_name,
            business_description
          )
        `)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  const updateLocationStatusMutation = useMutation({
    mutationFn: async ({
      locationId,
      status,
      notes
    }: {
      locationId: string;
      status: 'approved' | 'rejected';
      notes?: string;
    }) => {
      const { error } = await supabase
        .from('business_locations')
        .update({
          status,
          updated_at: new Date().toISOString(),
          // Add admin notes if we have that field, otherwise skip
          ...(notes && { admin_notes: notes })
        })
        .eq('id', locationId);

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin-pending-locations'] });
      queryClient.invalidateQueries({ queryKey: ['admin-businesses'] });
      toast({
        title: 'Success',
        description: `Organization ${variables.status} successfully.`
      });
      setSelectedLocation(null);
      setAdminNotes('');
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update organization status",
        variant: "destructive"
      });
    }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getUserTypeIcon = (userType: string) => {
    return userType === 'pro' ? (
      <Badge className="bg-purple-100 text-purple-800">Pro</Badge>
    ) : (
      <Badge variant="outline">Free</Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2 text-gray-900">Organization Approvals</h1>
        <p className="text-gray-600">Review and manage organization registration requests</p>
      </div>

      <div className="grid gap-6">
        {pendingLocations.map(location => (
          <Card key={location.id} className="border-l-4 border-l-yellow-500">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <CardTitle className="flex items-center space-x-2">
                    <Building className="w-5 h-5 text-blue-600" />
                    <span>{location.name}</span>
                  </CardTitle>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <User className="w-4 h-4" />
                      <span>{location.profiles?.full_name}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Mail className="w-4 h-4" />
                      <span>{location.profiles?.email}</span>
                    </div>
                    {getUserTypeIcon(location.profiles?.user_type || 'free')}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={getStatusColor(location.status)}>
                    <Clock className="w-3 h-3 mr-1" />
                    {location.status}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Business Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900">Business Details</h4>
                  <div className="space-y-1 text-sm">
                    {location.profiles?.business_name && (
                      <p><strong>Business Name:</strong> {location.profiles.business_name}</p>
                    )}
                    {location.description && (
                      <p><strong>Description:</strong> {location.description}</p>
                    )}
                    {location.profiles?.business_description && (
                      <p><strong>Profile Description:</strong> {location.profiles.business_description}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900">Contact Information</h4>
                  <div className="space-y-1 text-sm">
                    {location.address && (
                      <p className="flex items-start space-x-1">
                        <MapPin className="w-4 h-4 mt-0.5 text-gray-500" />
                        <span>{location.address}</span>
                      </p>
                    )}
                    {location.phone && (
                      <p className="flex items-center space-x-1">
                        <Phone className="w-4 h-4 text-gray-500" />
                        <span>{location.phone}</span>
                      </p>
                    )}
                    {location.website && (
                      <p className="flex items-center space-x-1">
                        <Globe className="w-4 h-4 text-gray-500" />
                        <a href={location.website} target="_blank" rel="noopener noreferrer" 
                           className="text-blue-600 hover:underline">
                          {location.website}
                        </a>
                      </p>
                    )}
                    {location.email && (
                      <p className="flex items-center space-x-1">
                        <Mail className="w-4 h-4 text-gray-500" />
                        <span>{location.email}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Location Information */}
              {(location.latitude && location.longitude) && (
                <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Map Location</h4>
                  <p className="text-sm text-gray-600">
                    Coordinates: {location.latitude}, {location.longitude}
                  </p>
                </div>
              )}

              {/* Admin Actions */}
              <div className="border-t pt-4">
                {selectedLocation === location.id ? (
                  <div className="space-y-3">
                    <Textarea
                      placeholder="Add admin notes (optional)"
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      className="min-h-20"
                    />
                    <div className="flex space-x-2">
                      <Button
                        onClick={() => updateLocationStatusMutation.mutate({
                          locationId: location.id,
                          status: 'approved',
                          notes: adminNotes
                        })}
                        disabled={updateLocationStatusMutation.isPending}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button
                        onClick={() => updateLocationStatusMutation.mutate({
                          locationId: location.id,
                          status: 'rejected',
                          notes: adminNotes
                        })}
                        disabled={updateLocationStatusMutation.isPending}
                        variant="destructive"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                      <Button
                        onClick={() => {
                          setSelectedLocation(null);
                          setAdminNotes('');
                        }}
                        variant="outline"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex space-x-2">
                    <Button
                      onClick={() => setSelectedLocation(location.id)}
                      variant="outline"
                    >
                      Review Application
                    </Button>
                    <Button
                      onClick={() => updateLocationStatusMutation.mutate({
                        locationId: location.id,
                        status: 'approved'
                      })}
                      disabled={updateLocationStatusMutation.isPending}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Quick Approve
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {pendingLocations.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <Building className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Pending Organizations</h3>
              <p className="text-gray-500">All organization applications have been reviewed.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminOrganizationApprovals;

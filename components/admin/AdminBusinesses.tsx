import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import AddBusinessDialog from './businesses/AddBusinessDialog';
import BusinessesTable from './businesses/BusinessesTable';
const AdminBusinesses = () => {
  const {
    toast
  } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('all');
  const {
    data: businesses = [],
    isLoading,
    error
  } = useQuery({
    queryKey: ['admin-businesses', statusFilter],
    queryFn: async () => {
      console.log('🔄 [AdminBusinesses] Fetching businesses with filter:', statusFilter);
      let query = supabase.from('business_locations').select(`
          *,
          business_categories(name),
          profiles(full_name, email)
        `).order('created_at', {
        ascending: false
      });
      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }
      const {
        data,
        error
      } = await query;
      if (error) {
        console.error('❌ [AdminBusinesses] Error fetching businesses:', error);
        throw error;
      }
      console.log('✅ [AdminBusinesses] Successfully fetched businesses:', {
        total: data?.length || 0,
        byStatus: {
          pending: data?.filter(b => b.status === 'pending').length || 0,
          approved: data?.filter(b => b.status === 'approved').length || 0,
          rejected: data?.filter(b => b.status === 'rejected').length || 0,
          suspended: data?.filter(b => b.status === 'suspended').length || 0
        },
        recentBusinesses: data?.slice(0, 3).map(b => ({
          id: b.id,
          name: b.name,
          status: b.status,
          owner: b.profiles?.full_name || b.profiles?.email || 'Unknown',
          created: b.created_at ? new Date(b.created_at).toLocaleDateString() : 'Unknown'
        }))
      });
      return data;
    },
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    staleTime: 0 // Always fetch fresh data for admin
  });
  const updateStatusMutation = useMutation({
    mutationFn: async ({
      id,
      status
    }: {
      id: string;
      status: string;
    }) => {
      console.log(`🔄 [AdminBusinesses] Updating business ${id} status to ${status}`);
      const {
        error
      } = await supabase.from('business_locations').update({
        status
      }).eq('id', id);
      if (error) {
        console.error('❌ [AdminBusinesses] Error updating status:', error);
        throw error;
      }
      console.log('✅ [AdminBusinesses] Status updated successfully');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['admin-businesses']
      });
      queryClient.invalidateQueries({
        queryKey: ['approved-businesses']
      });
      queryClient.invalidateQueries({
        queryKey: ['debug-all-businesses']
      });
      toast({
        title: "Success",
        description: "Business status updated successfully"
      });
    },
    onError: error => {
      console.error('❌ [AdminBusinesses] Status update failed:', error);
      toast({
        title: "Error",
        description: "Failed to update business status",
        variant: "destructive"
      });
    }
  });
  const deleteBusinessMutation = useMutation({
    mutationFn: async (businessId: string) => {
      console.log(`🔄 [AdminBusinesses] Deleting business ${businessId}`);
      const {
        error
      } = await supabase.from('business_locations').delete().eq('id', businessId);
      if (error) {
        console.error('❌ [AdminBusinesses] Error deleting business:', error);
        throw error;
      }
      console.log('✅ [AdminBusinesses] Business deleted successfully');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['admin-businesses']
      });
      queryClient.invalidateQueries({
        queryKey: ['approved-businesses']
      });
      queryClient.invalidateQueries({
        queryKey: ['debug-all-businesses']
      });
      toast({
        title: "Success",
        description: "Business deleted successfully"
      });
    },
    onError: error => {
      console.error('❌ [AdminBusinesses] Delete failed:', error);
      toast({
        title: "Error",
        description: `Failed to delete business: ${error.message}`,
        variant: "destructive"
      });
    }
  });
  if (error) {
    console.error('❌ [AdminBusinesses] Component error:', error);
    return <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="text-red-400 mb-4">
          <h3 className="text-lg font-semibold">Error Loading Businesses</h3>
          <p className="text-sm text-gray-400">{error.message}</p>
        </div>
        <button onClick={() => queryClient.invalidateQueries({
        queryKey: ['admin-businesses']
      })} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
          Retry
        </button>
      </div>;
  }
  if (isLoading) {
    return <div className="flex justify-center items-center h-64">
        <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
      </div>;
  }
  return <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-zinc-500">Business Management</h1>
          <p className="text-gray-400">Manage business locations and their approval status</p>
          <div className="mt-2 text-sm text-gray-500">
            Total: {businesses.length} | 
            Pending: {businesses.filter(b => b.status === 'pending').length} | 
            Approved: {businesses.filter(b => b.status === 'approved').length}
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <AddBusinessDialog />
          
          <Label htmlFor="status-filter" className="text-gray-300">Filter by status:</Label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40 bg-gray-700 border-gray-600 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-gray-700 border-gray-600">
              <SelectItem value="all" className="text-white hover:bg-gray-600">All ({businesses.length})</SelectItem>
              <SelectItem value="pending" className="text-white hover:bg-gray-600">
                Pending ({businesses.filter(b => b.status === 'pending').length})
              </SelectItem>
              <SelectItem value="approved" className="text-white hover:bg-gray-600">
                Approved ({businesses.filter(b => b.status === 'approved').length})
              </SelectItem>
              <SelectItem value="rejected" className="text-white hover:bg-gray-600">
                Rejected ({businesses.filter(b => b.status === 'rejected').length})
              </SelectItem>
              <SelectItem value="suspended" className="text-white hover:bg-gray-600">
                Suspended ({businesses.filter(b => b.status === 'suspended').length})
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {businesses.length === 0 ? <div className="text-center py-12">
          <h3 className="text-xl font-semibold text-gray-300 mb-2">
            {statusFilter === 'all' ? 'No businesses found' : `No ${statusFilter} businesses found`}
          </h3>
          <p className="text-gray-400 mb-4">
            {statusFilter === 'all' ? 'Businesses added by users will appear here for review and approval.' : `Try changing the filter to see businesses with other statuses.`}
          </p>
          {statusFilter !== 'all' && <button onClick={() => setStatusFilter('all')} className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-50 dark:bg-gray-8000">
              Show All Businesses
            </button>}
        </div> : <BusinessesTable businesses={businesses} updateStatusMutation={updateStatusMutation} deleteBusinessMutation={deleteBusinessMutation} />}
    </div>;
};
export default AdminBusinesses;
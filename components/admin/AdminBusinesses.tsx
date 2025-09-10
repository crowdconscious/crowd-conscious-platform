import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import AddBrandDialog from './brandes/AddBrandDialog';
import BrandesTable from './brandes/BrandesTable';
const AdminBrandes = () => {
  const {
    toast
  } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('all');
  const {
    data: brandes = [],
    isLoading,
    error
  } = useQuery({
    queryKey: ['admin-brandes', statusFilter],
    queryFn: async () => {
      console.log('🔄 [AdminBrandes] Fetching brandes with filter:', statusFilter);
      let query = supabase.from('brand_locations').select(`
          *,
          brand_categories(name),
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
        console.error('❌ [AdminBrandes] Error fetching brandes:', error);
        throw error;
      }
      console.log('✅ [AdminBrandes] Successfully fetched brandes:', {
        total: data?.length || 0,
        byStatus: {
          pending: data?.filter(b => b.status === 'pending').length || 0,
          approved: data?.filter(b => b.status === 'approved').length || 0,
          rejected: data?.filter(b => b.status === 'rejected').length || 0,
          suspended: data?.filter(b => b.status === 'suspended').length || 0
        },
        recentBrandes: data?.slice(0, 3).map(b => ({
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
      console.log(`🔄 [AdminBrandes] Updating brand ${id} status to ${status}`);
      const {
        error
      } = await supabase.from('brand_locations').update({
        status
      }).eq('id', id);
      if (error) {
        console.error('❌ [AdminBrandes] Error updating status:', error);
        throw error;
      }
      console.log('✅ [AdminBrandes] Status updated successfully');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['admin-brandes']
      });
      queryClient.invalidateQueries({
        queryKey: ['approved-brandes']
      });
      queryClient.invalidateQueries({
        queryKey: ['debug-all-brandes']
      });
      toast({
        title: "Success",
        description: "Brand status updated successfully"
      });
    },
    onError: error => {
      console.error('❌ [AdminBrandes] Status update failed:', error);
      toast({
        title: "Error",
        description: "Failed to update brand status",
        variant: "destructive"
      });
    }
  });
  const deleteBrandMutation = useMutation({
    mutationFn: async (brandId: string) => {
      console.log(`🔄 [AdminBrandes] Deleting brand ${brandId}`);
      const {
        error
      } = await supabase.from('brand_locations').delete().eq('id', brandId);
      if (error) {
        console.error('❌ [AdminBrandes] Error deleting brand:', error);
        throw error;
      }
      console.log('✅ [AdminBrandes] Brand deleted successfully');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['admin-brandes']
      });
      queryClient.invalidateQueries({
        queryKey: ['approved-brandes']
      });
      queryClient.invalidateQueries({
        queryKey: ['debug-all-brandes']
      });
      toast({
        title: "Success",
        description: "Brand deleted successfully"
      });
    },
    onError: error => {
      console.error('❌ [AdminBrandes] Delete failed:', error);
      toast({
        title: "Error",
        description: `Failed to delete brand: ${error.message}`,
        variant: "destructive"
      });
    }
  });
  if (error) {
    console.error('❌ [AdminBrandes] Component error:', error);
    return <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="text-red-400 mb-4">
          <h3 className="text-lg font-semibold">Error Loading Brandes</h3>
          <p className="text-sm text-gray-400">{error.message}</p>
        </div>
        <button onClick={() => queryClient.invalidateQueries({
        queryKey: ['admin-brandes']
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
          <h1 className="text-3xl font-bold mb-2 text-zinc-500">Brand Management</h1>
          <p className="text-gray-400">Manage brand locations and their approval status</p>
          <div className="mt-2 text-sm text-gray-500">
            Total: {brandes.length} | 
            Pending: {brandes.filter(b => b.status === 'pending').length} | 
            Approved: {brandes.filter(b => b.status === 'approved').length}
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <AddBrandDialog />
          
          <Label htmlFor="status-filter" className="text-gray-300">Filter by status:</Label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40 bg-gray-700 border-gray-600 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-gray-700 border-gray-600">
              <SelectItem value="all" className="text-white hover:bg-gray-600">All ({brandes.length})</SelectItem>
              <SelectItem value="pending" className="text-white hover:bg-gray-600">
                Pending ({brandes.filter(b => b.status === 'pending').length})
              </SelectItem>
              <SelectItem value="approved" className="text-white hover:bg-gray-600">
                Approved ({brandes.filter(b => b.status === 'approved').length})
              </SelectItem>
              <SelectItem value="rejected" className="text-white hover:bg-gray-600">
                Rejected ({brandes.filter(b => b.status === 'rejected').length})
              </SelectItem>
              <SelectItem value="suspended" className="text-white hover:bg-gray-600">
                Suspended ({brandes.filter(b => b.status === 'suspended').length})
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {brandes.length === 0 ? <div className="text-center py-12">
          <h3 className="text-xl font-semibold text-gray-300 mb-2">
            {statusFilter === 'all' ? 'No brandes found' : `No ${statusFilter} brandes found`}
          </h3>
          <p className="text-gray-400 mb-4">
            {statusFilter === 'all' ? 'Brandes added by users will appear here for review and approval.' : `Try changing the filter to see brandes with other statuses.`}
          </p>
          {statusFilter !== 'all' && <button onClick={() => setStatusFilter('all')} className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-50 dark:bg-gray-8000">
              Show All Brandes
            </button>}
        </div> : <BrandesTable brandes={brandes} updateStatusMutation={updateStatusMutation} deleteBrandMutation={deleteBrandMutation} />}
    </div>;
};
export default AdminBrandes;

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Certification } from '@/types/certification';

const DEFAULT_ICON_URL = '/lovable-uploads/bba0c867-6160-4398-ae9f-c999b0865a45.png';

export const useAdminCertifications = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<Certification>>({});

  const { data: certifications = [], isLoading } = useQuery({
    queryKey: ['admin-certifications'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('certifications')
        .select('*')
        .order('name');

      if (error) throw error;
      return data as Certification[];
    },
  });

  const addMutation = useMutation({
    mutationFn: async (data: { name: string; description: string; icon_url: string; }) => {
      const { error } = await supabase
        .from('certifications')
        .insert([{
          ...data,
          icon_url: data.icon_url || DEFAULT_ICON_URL
        }]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-certifications'] });
      toast({
        title: "Success",
        description: "Certification added successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add certification",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Certification> }) => {
      const { error } = await supabase
        .from('certifications')
        .update({
          ...data,
          icon_url: data.icon_url || DEFAULT_ICON_URL
        })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-certifications'] });
      setEditingId(null);
      setEditData({});
      toast({
        title: "Success",
        description: "Certification updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update certification",
        variant: "destructive",
      });
    },
  });

  const updateAllIconsMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from('certifications')
        .update({ icon_url: DEFAULT_ICON_URL })
        .is('icon_url', null);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-certifications'] });
      toast({
        title: "Success",
        description: "All certification icons updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update certification icons",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.functions.invoke('delete-certification', {
        body: { certificationId: id }
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-certifications'] });
      toast({
        title: "Success",
        description: "Certification deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete certification" + (error ? `: ${error.message}`: ""),
        variant: "destructive",
      });
    },
  });

  const startEdit = (cert: Certification) => {
    setEditingId(cert.id);
    setEditData({
      name: cert.name,
      description: cert.description || '',
      icon_url: cert.icon_url || DEFAULT_ICON_URL
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  const saveEdit = () => {
    if (!editingId || !editData.name?.trim()) return;
    updateMutation.mutate({
      id: editingId,
      data: {
        name: editData.name,
        description: editData.description || null,
        icon_url: editData.icon_url || DEFAULT_ICON_URL
      }
    });
  };

  return {
    certifications,
    isLoading,
    editingId,
    editData,
    setEditData,
    startEdit,
    cancelEdit,
    saveEdit,
    addMutation,
    updateMutation,
    deleteMutation,
    updateAllIconsMutation,
  };
};


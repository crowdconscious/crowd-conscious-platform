import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Award } from 'lucide-react';
import ApplicationCard from './ApplicationCard';

const AdminCertificationApplications = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [uploadingFiles, setUploadingFiles] = useState<Record<string, boolean>>({});

  const { data: applications = [], isLoading } = useQuery({
    queryKey: ['admin-certification-applications'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('certification_applications')
        .select(`
          *,
          certifications(name, description),
          business_locations(name, address),
          applicant_profiles:profiles!certification_applications_applicant_id_fkey(full_name, email, business_name),
          certification_challenges ( * ),
          certification_application_answers (
            id,
            certification_questions ( question_text ),
            certification_question_options ( option_text, value )
          )
        `)
        .order('applied_at', { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#application-')) {
      const element = document.getElementById(hash.substring(1));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.style.boxShadow = '0 0 0 2px #34D399';
        setTimeout(() => {
          element.style.boxShadow = '';
        }, 3000);
      }
    }
  }, [applications]);

  const updateApplicationMutation = useMutation({
    mutationFn: async ({
      applicationId,
      status,
      adminNotes
    }: {
      applicationId: string;
      status: 'approved' | 'rejected';
      adminNotes?: string;
    }) => {
      if (status === 'rejected') {
        const { error } = await supabase
          .from('certification_applications')
          .delete()
          .eq('id', applicationId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('certification_applications')
          .update({
            status,
            admin_notes: adminNotes,
            reviewed_at: new Date().toISOString()
          })
          .eq('id', applicationId);
        if (error) throw error;
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin-certification-applications'] });
      toast({
        title: 'Success',
        description: `Application ${variables.status === 'rejected' ? 'rejected and removed' : 'approved'}.`
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update application",
        variant: "destructive"
      });
    }
  });

  const handleCertificateUpload = async (applicationId: string, file: File) => {
    setUploadingFiles(prev => ({ ...prev, [applicationId]: true }));
    
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${applicationId}_certificate.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('certificates')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('certificates')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('certification_applications')
        .update({ certificate_url: urlData.publicUrl })
        .eq('id', applicationId);

      if (updateError) throw updateError;

      queryClient.invalidateQueries({ queryKey: ['admin-certification-applications'] });
      toast({
        title: "Success",
        description: "Certificate uploaded successfully"
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to upload certificate",
        variant: "destructive"
      });
    } finally {
      setUploadingFiles(prev => ({ ...prev, [applicationId]: false }));
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2 text-zinc-500">Certification Applications</h1>
        <p className="text-gray-400">Review and manage certification applications from businesses</p>
      </div>

      <div className="grid gap-6">
        {applications.map(application => (
          <ApplicationCard
            key={application.id}
            application={application as any}
            updateApplicationMutation={updateApplicationMutation}
            uploadingFiles={uploadingFiles}
            handleCertificateUpload={handleCertificateUpload}
          />
        ))}

        {applications.length === 0 && (
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="text-center py-12">
              <Award className="w-12 h-12 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Applications Found</h3>
              <p className="text-gray-400">There are no certification applications to review at this time.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminCertificationApplications;


import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Mail, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBusinesses } from '@/hooks/useBusinesses';
import { useCertificationReminder } from '@/hooks/useCertificationReminder';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Certification } from '@/types/certification';

const SendSpecificReminderButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(null);
  const [selectedCertificationId, setSelectedCertificationId] = useState<string | null>(null);
  const { data: businesses, isLoading: isLoadingBusinesses } = useBusinesses();
  
  const { data: certifications, isLoading: isLoadingCertifications } = useQuery({
    queryKey: ['admin-certifications'],
    queryFn: async () => {
      const { data, error } = await supabase.from('certifications').select('*').order('name');
      if (error) throw error;
      return data as Certification[];
    },
  });

  const { sendReminders, isSending } = useCertificationReminder();
  const { toast } = useToast();

  const handleSendReminder = async () => {
    if (!selectedBusinessId) {
        toast({ title: "Error", description: "Please select a business.", variant: "destructive" });
        return;
    }
    if (!selectedCertificationId) {
        toast({ title: "Error", description: "Please select a certification.", variant: "destructive" });
        return;
    }
    await sendReminders(selectedBusinessId, selectedCertificationId);
    setIsOpen(false);
    setSelectedBusinessId(null);
    setSelectedCertificationId(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (!open) {
        setSelectedBusinessId(null);
        setSelectedCertificationId(null);
      }
    }}>
      <DialogTrigger asChild>
        <Button variant="outline" className="border-blue-600 text-blue-400 hover:bg-blue-600 hover:text-white">
          <Mail className="mr-2 h-4 w-4" />
          Send Specific Reminder
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-gray-800 border-gray-700 text-white">
        <DialogHeader>
          <DialogTitle className="text-white">Send Reminder to a Business</DialogTitle>
          <DialogDescription className="text-gray-400">
            Select a business and a certification to send a challenge reminder email.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <Select onValueChange={setSelectedBusinessId} value={selectedBusinessId || ''}>
            <SelectTrigger className="w-full bg-gray-700 border-gray-600 text-white">
              <SelectValue placeholder="Select a business" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700 text-white">
              {isLoadingBusinesses ? (
                <SelectItem value="loading" disabled>Loading businesses...</SelectItem>
              ) : (
                businesses?.map((business) => (
                  <SelectItem key={business.id} value={business.id} className="hover:bg-gray-700 focus:bg-gray-700">
                    {business.name}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
          <Select onValueChange={setSelectedCertificationId} value={selectedCertificationId || ''} disabled={!selectedBusinessId || isLoadingCertifications}>
            <SelectTrigger className="w-full bg-gray-700 border-gray-600 text-white" disabled={!selectedBusinessId || isLoadingCertifications}>
              <SelectValue placeholder="Select a certification" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700 text-white">
              {isLoadingCertifications ? (
                <SelectItem value="loading" disabled>Loading certifications...</SelectItem>
              ) : (
                certifications?.map((cert) => (
                  <SelectItem key={cert.id} value={cert.id} className="hover:bg-gray-700 focus:bg-gray-700">
                    {cert.name}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button
            onClick={handleSendReminder}
            disabled={isSending || !selectedBusinessId || !selectedCertificationId}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isSending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            {isSending ? 'Sending...' : 'Send Reminder'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SendSpecificReminderButton;


import React, { useEffect, useState } from 'react';
import { Database } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

type Certification = Database['public']['Tables']['certifications']['Row'];

interface CertificationInfoProps {
  certificationData: Certification | undefined;
}

const centsToUsd = (cents: number) => `$${(cents / 100).toFixed(2)}`;

const CertificationInfo: React.FC<CertificationInfoProps> = ({ certificationData }) => {
  const { toast } = useToast();
  const [priceCents, setPriceCents] = useState<number | null>(null);
  const [loadingPrice, setLoadingPrice] = useState(false);
  const [creatingCheckout, setCreatingCheckout] = useState(false);

  useEffect(() => {
    const loadPrice = async () => {
      if (!certificationData?.id) return;
      setLoadingPrice(true);
      const { data, error } = await supabase.rpc('get_certification_price', { p_certification_id: certificationData.id });
      if (!error) setPriceCents(data as number);
      setLoadingPrice(false);
    };
    loadPrice();
  }, [certificationData?.id]);

  if (!certificationData) return null;

  const startCheckout = async () => {
    try {
      setCreatingCheckout(true);
      const { data, error } = await supabase.functions.invoke('create-certification-purchase', {
        body: { certification_id: certificationData.id }
      });
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, '_blank');
      } else {
        toast({ title: 'Unable to start checkout', variant: 'destructive' });
      }
    } catch (e: any) {
      toast({ title: 'Checkout error', description: e?.message || 'Please try again', variant: 'destructive' });
    } finally {
      setCreatingCheckout(false);
    }
  };

  return (
    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
      <h4 className="font-medium text-green-800 mb-2">{certificationData.name}</h4>
      <p className="text-sm text-green-700 mb-4">{certificationData.description}</p>

      <div className="flex items-center gap-3">
        <Button size="sm" onClick={startCheckout} disabled={creatingCheckout}>
          {creatingCheckout ? 'Redirecting…' : 'Purchase Certification'}
        </Button>
        <span className="text-sm text-green-800">
          {loadingPrice ? 'Fetching price…' : priceCents !== null ? `Current price: ${centsToUsd(priceCents)}` : ''}
        </span>
      </div>
    </div>
  );
};

export default CertificationInfo;

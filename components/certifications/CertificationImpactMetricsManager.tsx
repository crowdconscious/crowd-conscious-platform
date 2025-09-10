import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const METRICS = [
  { key: 'water', label: 'Conscious handling of water resources' },
  { key: 'air', label: 'Conscious handling of emissions and clean air' },
  { key: 'cities', label: 'Inclusive, resilient and safe cities' },
  { key: 'fair_trade', label: 'Fair trade practices' },
  { key: 'circular_economy', label: 'Circular economy and zero waste practices' },
] as const;

type MetricKey = typeof METRICS[number]['key'];

interface Props {
  certificationId: string;
}

const CertificationImpactMetricsManager: React.FC<Props> = ({ certificationId }) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<MetricKey[]>([]);
  const [progress, setProgress] = useState<Record<MetricKey, number>>({
    water: 0,
    air: 0,
    cities: 0,
    fair_trade: 0,
    circular_economy: 0,
  });
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tempSelected, setTempSelected] = useState<MetricKey[]>([]);

  const selectedLabels = useMemo(() => {
    if (selected.length === 0) return 'Select metrics';
    return `${selected.length} selected`;
  }, [selected.length]);

  const refresh = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('certification_metrics')
        .select('metric_key, progress_percent')
        .eq('certification_id', certificationId)
        .order('created_at');
      if (error) throw error;
      const sel = (data || []).map((r: any) => r.metric_key as MetricKey);
      const prog: Record<MetricKey, number> = { ...progress };
      (data || []).forEach((r: any) => {
        const k = r.metric_key as MetricKey;
        prog[k] = r.progress_percent ?? 0;
      });
      setSelected(sel);
      setTempSelected(sel);
      setProgress(prog);
    } catch (e: any) {
      console.error(e);
      toast({ title: 'Failed to load metrics', description: e.message || 'Try again', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [certificationId]);

  const toggleTemp = (key: MetricKey, checked: boolean) => {
    setTempSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(key);
      else next.delete(key);
      return Array.from(next) as MetricKey[];
    });
  };

  const applySelection = async () => {
    if (tempSelected.length < 3) {
      toast({ title: 'Select at least 3 metrics', description: 'Please choose a minimum of three impact metrics.', variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      const add = tempSelected.filter((k) => !selected.includes(k));
      const remove = selected.filter((k) => !tempSelected.includes(k));

      if (add.length) {
        const rows = add.map((k) => ({ certification_id: certificationId, metric_key: k, progress_percent: 0 }));
        const { error: insErr } = await supabase.from('certification_metrics').insert(rows);
        if (insErr) throw insErr;
      }
      if (remove.length) {
        const { error: delErr } = await supabase
          .from('certification_metrics')
          .delete()
          .eq('certification_id', certificationId)
          .in('metric_key', remove);
        if (delErr) throw delErr;
      }
      setSelected(tempSelected);
      toast({ title: 'Saved', description: 'Impact metrics updated.' });
    } catch (e: any) {
      console.error(e);
      toast({ title: 'Update failed', description: e.message || 'Please try again', variant: 'destructive' });
    } finally {
      setSaving(false);
      setOpen(false);
    }
  };

  const updateMetricProgress = async (key: MetricKey, value: number) => {
    setProgress((p) => ({ ...p, [key]: value }));
    try {
      const { error } = await supabase
        .from('certification_metrics')
        .update({ progress_percent: value })
        .eq('certification_id', certificationId)
        .eq('metric_key', key);
      if (error) throw error;
    } catch (e: any) {
      console.error(e);
      toast({ title: 'Save failed', description: e.message || 'Please try again', variant: 'destructive' });
    }
  };

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle>Impact Metrics</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" disabled={loading || saving}>{selectedLabels}</Button>
            </PopoverTrigger>
            <PopoverContent className="z-[60] w-80 p-0 bg-background border border-border shadow-lg pointer-events-auto" align="start">
              <div className="max-h-80 overflow-auto py-2">
                {METRICS.map((m) => {
                  const checked = tempSelected.includes(m.key);
                  return (
                    <label key={m.key} className="flex items-start gap-3 px-3 py-2 hover:bg-accent/30 cursor-pointer">
                      <Checkbox checked={checked} onCheckedChange={(v) => toggleTemp(m.key, Boolean(v))} />
                      <div>
                        <div className="text-sm font-medium">{m.label}</div>
                        <div className="text-xs text-muted-foreground uppercase tracking-wide">{m.key.replace(/_/g, ' ')}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
              <div className="border-t border-border p-2 flex justify-end gap-2">
                <Button variant="ghost" onClick={() => { setTempSelected(selected); setOpen(false); }}>Cancel</Button>
                <Button onClick={applySelection} disabled={saving}>Apply</Button>
              </div>
            </PopoverContent>
          </Popover>
          <div className="text-sm text-muted-foreground">Choose at least three metrics that best represent this certification’s impact.</div>
        </div>

        {selected.length > 0 && (
          <div className="space-y-5">
            {selected.map((k) => {
              const label = METRICS.find((m) => m.key === k)?.label || k;
              const val = progress[k] ?? 0;
              return (
                <div key={k} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{label}</span>
                    <span className="text-sm text-muted-foreground">{val}%</span>
                  </div>
                  <Slider
                    value={[val]}
                    max={100}
                    step={1}
                    onValueChange={(v) => updateMetricProgress(k, v[0] ?? 0)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CertificationImpactMetricsManager;

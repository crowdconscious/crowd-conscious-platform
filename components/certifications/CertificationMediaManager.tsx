import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface CertificationMediaManagerProps {
  certificationId: string;
  currentIconUrl: string | null;
  onIconUpdated?: (url: string) => void;
}

interface MediaItem {
  id: string;
  url: string;
  storage_bucket: string;
  path: string;
  media_type: 'logo' | 'image' | 'video';
}

const CertificationMediaManager: React.FC<CertificationMediaManagerProps> = ({ certificationId, currentIconUrl, onIconUpdated }) => {
  const { toast } = useToast();
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [uploading, setUploading] = useState(false);

  const refresh = async () => {
    const { data } = await supabase.from('certification_media').select('id,url,storage_bucket,path,media_type').eq('certification_id', certificationId).order('created_at', { ascending: false });
    setMedia((data as any) || []);
  };

  useEffect(() => {
    refresh();
  }, [certificationId]);

  const uploadFile = async (file: File, kind: 'logo' | 'image' | 'video') => {
    const bucket = kind === 'logo' ? 'certification-logos' : 'certification-media';
    const path = `${certificationId}/${Date.now()}_${file.name}`;
    setUploading(true);
    try {
      const { error: upErr } = await supabase.storage.from(bucket).upload(path, file, { upsert: false, contentType: file.type });
      if (upErr) throw upErr;
      const { data: pub } = supabase.storage.from(bucket).getPublicUrl(path);
      const url = pub.publicUrl;

      if (kind === 'logo') {
        const { error: updErr } = await supabase.from('certifications').update({ icon_url: url }).eq('id', certificationId);
        if (updErr) throw updErr;
        onIconUpdated?.(url);
      }

      const { error: insErr } = await supabase.from('certification_media').insert({
        certification_id: certificationId,
        media_type: kind,
        storage_bucket: bucket,
        path,
        url,
      });
      if (insErr) throw insErr;

      toast({ title: 'Uploaded', description: `${kind === 'logo' ? 'Logo' : 'Media'} uploaded successfully.` });
      await refresh();
    } catch (e: any) {
      console.error(e);
      toast({ title: 'Upload failed', description: e.message || 'Please try again', variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  const removeItem = async (item: MediaItem) => {
    try {
      const { error: remErr } = await supabase.storage.from(item.storage_bucket).remove([item.path]);
      if (remErr) throw remErr;
      const { error: delErr } = await supabase.from('certification_media').delete().eq('id', item.id);
      if (delErr) throw delErr;
      toast({ title: 'Removed', description: 'Media deleted' });
      await refresh();
    } catch (e: any) {
      console.error(e);
      toast({ title: 'Delete failed', description: e.message || 'Please try again', variant: 'destructive' });
    }
  };

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle>Media & Logo</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Logo</p>
            {currentIconUrl && (
              <img src={currentIconUrl} alt="Certification logo" className="h-16 w-16 rounded object-contain border border-border" />
            )}
            <div>
              <input id="logo-input" type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files && uploadFile(e.target.files[0], 'logo')} />
              <Button variant="outline" disabled={uploading} onClick={() => document.getElementById('logo-input')?.click()}>Upload Logo</Button>
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Photos & Videos</p>
            <div>
              <input id="media-input" type="file" accept="image/*,video/*" className="hidden" onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const kind = f.type.startsWith('video') ? 'video' : 'image';
                uploadFile(f, kind);
              }} />
              <Button disabled={uploading} onClick={() => document.getElementById('media-input')?.click()}>Upload Media</Button>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {media.map((m) => (
            <div key={m.id} className="rounded border border-border p-3 space-y-2">
              {m.media_type === 'video' ? (
                <video src={m.url} controls className="w-full rounded" />
              ) : (
                <img src={m.url} alt={m.media_type} className="w-full h-40 object-cover rounded" />
              )}
              <div className="flex justify-between items-center">
                <span className="text-xs text-muted-foreground uppercase">{m.media_type}</span>
                <Button size="sm" variant="destructive" onClick={() => removeItem(m)}>Delete</Button>
              </div>
            </div>
          ))}
          {media.length === 0 && (
            <p className="text-muted-foreground">No media yet. Upload images or videos to showcase this certification.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default CertificationMediaManager;

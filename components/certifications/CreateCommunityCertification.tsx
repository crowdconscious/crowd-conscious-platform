import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useDebounce } from '@/hooks/use-debounce';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

interface CreateCommunityCertificationProps {
  onCreated?: (certificationId: string) => void;
}

type MetricKey = 'water' | 'air' | 'cities' | 'fair_trade' | 'circular_economy';
const CreateCommunityCertification: React.FC<CreateCommunityCertificationProps> = ({ onCreated }) => {
  const { user } = useAuth();
  const { toast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
const [questions, setQuestions] = useState<string[]>(['']);
const [collaborators, setCollaborators] = useState<string[]>([]);
const [submitting, setSubmitting] = useState(false);

// Impact metrics and media
const [metrics, setMetrics] = useState<Array<{ key: MetricKey; label: string; description: string | null }>>([]);
const [selectedMetricKeys, setSelectedMetricKeys] = useState<MetricKey[]>([]);
const [logoFile, setLogoFile] = useState<File | null>(null);
const [mediaFiles, setMediaFiles] = useState<File[]>([]);

  // Collaborator search (by name/email) and selection
  const [collabQuery, setCollabQuery] = useState('');
  const debouncedCollabQuery = useDebounce(collabQuery, 300);
  const [collabResults, setCollabResults] = useState<Array<{ id: string; full_name: string | null; email: string | null }>>([]);
  const [selectedCollabs, setSelectedCollabs] = useState<Array<{ id: string; full_name: string | null; email: string | null }>>([]);

  useEffect(() => {
    const search = async () => {
      if (!debouncedCollabQuery || debouncedCollabQuery.length < 2) {
        setCollabResults([]);
        return;
      }
      const { data, error } = await supabase.rpc('search_profiles', { p_query: debouncedCollabQuery });
      if (error) {
        console.error('Profile search error', error);
        return;
      }
      setCollabResults(data || []);
    };
    search();
  }, [debouncedCollabQuery]);

  // Load manifest metrics
  useEffect(() => {
    const loadMetrics = async () => {
      const { data, error } = await supabase.from('manifest_metrics').select('key,label,description');
      if (error) {
        console.error('Failed to load manifest metrics', error);
        return;
      }
      setMetrics((data || []).map((m: any) => ({ key: m.key as MetricKey, label: m.label, description: m.description })));
    };
    loadMetrics();
  }, []);

  const addSelectedCollaborator = (user: { id: string; full_name: string | null; email: string | null }) => {
    if (collaborators.includes(user.id)) return;
    setCollaborators((prev) => [...prev, user.id]);
    setSelectedCollabs((prev) => [...prev, user]);
    setCollabQuery('');
    setCollabResults([]);
  };

  const removeSelectedCollaborator = (id: string) => {
    setCollaborators((prev) => prev.filter((c) => c !== id));
    setSelectedCollabs((prev) => prev.filter((c) => c.id !== id));
  };

  const addQuestion = () => setQuestions((q) => [...q, '']);
  const updateQuestion = (idx: number, val: string) =>
    setQuestions((q) => q.map((v, i) => (i === idx ? val : v)));
  const removeQuestion = (idx: number) => setQuestions((q) => q.filter((_, i) => i !== idx));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({ title: 'Please sign in to create a certification', variant: 'destructive' });
      return;
    }

    const validCollaborators = collaborators.map((c) => c.trim()).filter(Boolean);
    if (validCollaborators.length < 3) {
      toast({ title: 'Add at least 3 collaborators', variant: 'destructive' });
      return;
    }

    if (selectedMetricKeys.length < 3) {
      toast({ title: 'Select at least 3 impact metrics', variant: 'destructive' });
      return;
    }

    const validQuestions = questions.map((q) => q.trim()).filter(Boolean);

    setSubmitting(true);
    try {
      // 1) Create certification
      const { data: created, error: certErr } = await supabase
        .from('certifications')
        .insert({ name: title, description, created_by: user.id, is_published: false })
        .select('id')
        .single();
      if (certErr) throw certErr;
      const certId = created.id as string;

      // 2) Create questionnaire
      const { data: questionnaire, error: qErr } = await supabase
        .from('certification_questionnaires')
        .insert({ certification_id: certId, title: `${title} Questionnaire` })
        .select('id')
        .single();
      if (qErr) throw qErr;

      // 3) Insert questions
      if (validQuestions.length > 0) {
        const rows = validQuestions.map((q, i) => ({ questionnaire_id: questionnaire.id, question_text: q, question_order: i + 1 }));
        const { error: qsErr } = await supabase.from('certification_questions').insert(rows);
        if (qsErr) throw qsErr;
      }

      // 4) Add collaborators
      const collabRows = validCollaborators.map((cId) => ({ certification_id: certId, user_id: cId, invited_by: user.id }));
      const { error: collabErr } = await supabase.from('certification_collaborators').insert(collabRows);
      if (collabErr) throw collabErr;

      // 5) Add selected impact metrics
      const metricRows: { certification_id: string; metric_key: MetricKey; progress_percent: number }[] =
        selectedMetricKeys.map((key) => ({ certification_id: certId, metric_key: key, progress_percent: 0 }));
      if (metricRows.length > 0) {
        const { error: metricErr } = await supabase.from('certification_metrics').insert(metricRows);
        if (metricErr) throw metricErr;
      }

      // 6) Upload media (logo + images/videos)
      let uploadedLogoUrl: string | null = null;
      if (logoFile) {
        const ext = logoFile.name.split('.').pop()?.toLowerCase() || 'png';
        const path = `${certId}/logo.${ext}`;
        const { error: upErr } = await supabase.storage.from('certification-logos').upload(path, logoFile, { upsert: true });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from('certification-logos').getPublicUrl(path);
        uploadedLogoUrl = pub.publicUrl;
        // Track media row
        await supabase.from('certification_media').insert({
          certification_id: certId,
          media_type: 'logo',
          storage_bucket: 'certification-logos',
          path,
          url: uploadedLogoUrl,
          uploaded_by: user.id,
        });
      }

      if (mediaFiles.length > 0) {
        for (const f of mediaFiles) {
          const ext = f.name.split('.').pop()?.toLowerCase() || 'png';
          const fname = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
          const path = `${certId}/${fname}`;
          const { error: upErr } = await supabase.storage.from('certification-media').upload(path, f, { upsert: true });
          if (upErr) throw upErr;
          const { data: pub } = supabase.storage.from('certification-media').getPublicUrl(path);
          const mediaType = f.type.startsWith('video') ? 'video' : 'image';
          await supabase.from('certification_media').insert({
            certification_id: certId,
            media_type: mediaType,
            storage_bucket: 'certification-media',
            path,
            url: pub.publicUrl,
            uploaded_by: user.id,
          });
        }
      }

      // 7) Publish (validates collaborators and sets up ownership)
      const { error: pubErr } = await supabase
        .from('certifications')
        .update({ is_published: true, ...(uploadedLogoUrl ? { icon_url: uploadedLogoUrl } : {}) })
        .eq('id', certId);
      if (pubErr) throw pubErr;

      toast({ title: 'Certification created!', description: 'Ownership set and published.' });
      onCreated?.(certId);
      setTitle('');
      setDescription('');
      setQuestions(['']);
      setCollaborators([]);
      setSelectedMetricKeys([]);
      setLogoFile(null);
      setMediaFiles([]);
    } catch (error: any) {
      toast({ title: 'Error creating certification', description: error?.message || 'Please try again', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="text-white">Create a Community Certification (Free)</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm text-gray-300 mb-2">Certification Title</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Zero Waste Friendly" />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-2">Description</label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What does this certify?" />
          </div>

          {/* Logo upload */}
          <div>
            <Label className="text-gray-300 mb-2">Certification Logo</Label>
            <Input type="file" accept="image/*" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} />
            <p className="text-xs text-gray-400 mt-1">PNG/SVG recommended. This logo will appear across the platform.</p>
          </div>

          {/* Media upload */}
          <div>
            <Label className="text-gray-300 mb-2">Images / Videos</Label>
            <Input type="file" accept="image/*,video/*" multiple onChange={(e) => setMediaFiles(Array.from(e.target.files || []))} />
            <p className="text-xs text-gray-400 mt-1">Add supporting visuals for the certification page.</p>
          </div>

          {/* Impact metrics selection */}
          <div>
            <Label className="text-gray-300 mb-2">Select Impact Metrics (min 3)</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {metrics.map((m) => {
                const checked = selectedMetricKeys.includes(m.key as MetricKey);
                return (
                  <label key={m.key} className="flex items-start gap-3 p-3 rounded-md border border-gray-700 bg-gray-800 hover:bg-gray-700/50 cursor-pointer">
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(val) => {
                        setSelectedMetricKeys((prev) =>
                          val === true ? [...prev, m.key] : prev.filter((k) => k !== m.key)
                        );
                      }}
                    />
                    <div>
                      <div className="text-sm text-gray-100 font-medium">{m.label}</div>
                      {m.description && (
                        <div className="text-xs text-gray-400 mt-1">{m.description}</div>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
            <p className="text-xs text-gray-400 mt-2">These metrics help buyers filter certifications by focus areas.</p>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">Questions (for applicants)</label>
            <div className="space-y-3">
              {questions.map((q, idx) => (
                <div key={idx} className="flex gap-2">
                  <Input value={q} onChange={(e) => updateQuestion(idx, e.target.value)} placeholder={`Question #${idx + 1}`} />
                  <Button type="button" variant="outline" onClick={() => removeQuestion(idx)} disabled={questions.length === 1}>Remove</Button>
                </div>
              ))}
              <Button type="button" variant="secondary" onClick={addQuestion}>Add Question</Button>
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">Add Collaborators by Name or Email (min 3)</label>
            <div className="space-y-3">
              <Input value={collabQuery} onChange={(e) => setCollabQuery(e.target.value)} placeholder="Search people..." />
              {collabResults.length > 0 && (
                <div className="border border-gray-700 rounded-md divide-y divide-gray-700">
                  {collabResults.map((u) => (
                    <div key={u.id} className="flex items-center justify-between p-2">
                      <div className="text-sm text-gray-200">
                        <span>{u.full_name || u.email || u.id}</span>
                        {u.email && <span className="text-gray-400 ml-2">({u.email})</span>}
                      </div>
                      <Button type="button" variant="secondary" onClick={() => addSelectedCollaborator(u)} disabled={collaborators.includes(u.id)}>
                        Add
                      </Button>
                    </div>
                  ))}
                </div>
              )}
              {selectedCollabs.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedCollabs.map((u) => (
                    <div key={u.id} className="flex items-center gap-2 px-2 py-1 rounded-md bg-gray-700 text-gray-100">
                      <span className="text-sm">{u.full_name || u.email || u.id}</span>
                      <Button type="button" size="sm" variant="outline" onClick={() => removeSelectedCollaborator(u.id)}>
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-2">Tip: Use the search to add co-creators. They’ll get edit access automatically.</p>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={submitting}>{submitting ? 'Creating…' : 'Create Certification'}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default CreateCommunityCertification;

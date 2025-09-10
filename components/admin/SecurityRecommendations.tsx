
import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, AlertTriangle, ExternalLink, Info } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';

// Supabase project id used for actionable links
const PROJECT_ID = 'dxgkksyyrrwiuiyawuxg';

type Priority = 'high' | 'medium' | 'low';

interface Recommendation {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  actionLabel?: string;
  actionUrl?: string;
  docUrl?: string;
}

interface SecurityCheckResult {
  id: string;
  title: string;
  status: 'ok' | 'warn' | 'info' | 'error';
  message?: string;
  actionUrl?: string;
}


const STORAGE_KEY = 'security_recommendations_completed_v1';

const getPriorityBadge = (priority: Priority) => {
  switch (priority) {
    case 'high':
      return 'bg-destructive/10 text-destructive';
    case 'medium':
      return 'bg-secondary text-secondary-foreground';
    case 'low':
      return 'bg-accent text-accent-foreground';
    default:
      return 'bg-muted text-muted-foreground';
  }
};

const SecurityRecommendations: React.FC = () => {
  const isMobile = useIsMobile();

  const recommendations: Recommendation[] = useMemo(
    () => [
      {
        id: 'public-extensions',
        title: 'Move extensions out of public schema',
        description:
          'Lint warning detected: avoid installing Postgres extensions in the public schema to reduce attack surface.',
        priority: 'high',
        actionLabel: 'Read fix guide',
        actionUrl:
          'https://supabase.com/docs/guides/database/database-linter?lint=0014_extension_in_public',
      },
      {
        id: 'rls-coverage',
        title: 'Verify RLS is enabled on all sensitive tables',
        description:
          'Confirm Row Level Security is enabled and policies are not overly permissive (true conditions).',
        priority: 'high',
        actionLabel: 'Open SQL editor',
        actionUrl: `https://supabase.com/dashboard/project/${PROJECT_ID}/sql/new`,
      },
      {
        id: 'policies-crud',
        title: 'Review policy coverage for SELECT/INSERT/UPDATE/DELETE',
        description:
          'Ensure every table with RLS has explicit, least-privilege policies for all needed operations.',
        priority: 'medium',
        actionLabel: 'Open SQL editor',
        actionUrl: `https://supabase.com/dashboard/project/${PROJECT_ID}/sql/new`,
      },
      {
        id: 'functions-secrets',
        title: 'Audit Edge Function secrets',
        description:
          'Rotate keys regularly and store provider keys (Stripe, Resend, Mapbox) in Functions > Secrets.',
        priority: 'high',
        actionLabel: 'Open Secrets',
        actionUrl: `https://supabase.com/dashboard/project/${PROJECT_ID}/settings/functions`,
      },
      {
        id: 'storage-access',
        title: 'Review Storage bucket access',
        description:
          'Keep sensitive buckets private and use signed URLs or RLS-backed access.',
        priority: 'medium',
        actionLabel: 'Open Storage',
        actionUrl: `https://supabase.com/dashboard/project/${PROJECT_ID}/storage/buckets`,
      },
      {
        id: 'auth-settings',
        title: 'Harden Auth settings',
        description:
          'Confirm production email confirmations, allowed redirects, and provider configs are correct.',
        priority: 'low',
        actionLabel: 'Auth Providers',
        actionUrl: `https://supabase.com/dashboard/project/${PROJECT_ID}/auth/providers`,
      },
    ],
    []
  );

  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [autoChecks, setAutoChecks] = useState<SecurityCheckResult[]>([]);
  const [loadingChecks, setLoadingChecks] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setCompleted(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    } catch {}
  }, [completed]);

  useEffect(() => {
    let isMounted = true;
    setLoadingChecks(true);
    supabase.functions
      .invoke('security-checks', { body: { scope: 'quick' } })
      .then(({ data, error }) => {
        if (error) {
          console.error('security-checks error', error);
          return;
        }
        if (isMounted && data?.checks) {
          setAutoChecks(data.checks as SecurityCheckResult[]);
        }
      })
      .finally(() => {
        if (isMounted) setLoadingChecks(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const doneCount = recommendations.filter((r) => completed[r.id]).length;
  const progressValue = Math.round((doneCount / recommendations.length) * 100);

  const toggleComplete = (id: string) => {
    setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <Card>
      <CardHeader className={isMobile ? 'pb-3 px-4 pt-4' : ''}>
        <div className="flex items-center justify-between gap-3">
          <CardTitle className={`${isMobile ? 'text-base' : 'text-lg'}`}>
            Security Checklist
          </CardTitle>
          <div className="w-40">
            <Progress value={progressValue} />
            <div className="mt-1 text-[11px] text-muted-foreground text-right">
              {doneCount}/{recommendations.length}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className={isMobile ? 'px-4 pb-4' : ''}>
        <div className="space-y-3">
          {recommendations.map((rec) => {
            const done = !!completed[rec.id];
            return (
              <div
                key={rec.id}
                className="flex items-start gap-3 p-3 rounded-lg border"
              >
                <div className="mt-0.5">
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 text-primary" aria-hidden="true" />
                  ) : rec.priority === 'high' ? (
                    <AlertTriangle className="h-5 w-5 text-destructive" aria-hidden="true" />
                  ) : (
                    <Info className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className={`${isMobile ? 'text-sm' : 'text-base'} font-medium`}>
                      {rec.title}
                    </h4>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityBadge(
                        rec.priority
                      )}`}
                    >
                      {rec.priority}
                    </span>
                  </div>
                  <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-muted-foreground mb-2`}>
                    {rec.description}
                  </p>
                  <div className="flex items-center gap-2">
                    {rec.actionUrl && (
                      <Button
                        asChild
                        size={isMobile ? 'sm' : 'default'}
                        variant="outline"
                      >
                        <a href={rec.actionUrl} target="_blank" rel="noreferrer">
                          <ExternalLink className="mr-2 h-4 w-4" />
                          {rec.actionLabel || 'Open'}
                        </a>
                      </Button>
                    )}
                    <Button
                      size={isMobile ? 'sm' : 'default'}
                      variant={done ? 'secondary' : 'default'}
                      onClick={() => toggleComplete(rec.id)}
                    >
                      {done ? 'Completed' : 'Mark as done'}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-6">
          <div className={`${isMobile ? 'text-xs' : 'text-sm'} font-medium mb-2`}>Automated checks</div>
          {loadingChecks ? (
            <div className={`${isMobile ? 'text-xs' : 'text-sm'} text-muted-foreground`}>Running checks…</div>
          ) : autoChecks.length ? (
            <div className="space-y-3">
              {autoChecks.map((chk) => (
                <div key={chk.id} className="flex items-start gap-3 p-3 rounded-lg border">
                  <div className="mt-0.5">
                    {chk.status === 'ok' ? (
                      <CheckCircle2 className="h-5 w-5 text-primary" aria-hidden="true" />
                    ) : chk.status === 'warn' || chk.status === 'error' ? (
                      <AlertTriangle className="h-5 w-5 text-destructive" aria-hidden="true" />
                    ) : (
                      <Info className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className={`${isMobile ? 'text-sm' : 'text-base'} font-medium`}>{chk.title}</h4>
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground">
                        {chk.status}
                      </span>
                    </div>
                    {chk.message && (
                      <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-muted-foreground mb-2`}>{chk.message}</p>
                    )}
                    {chk.actionUrl && (
                      <Button asChild size={isMobile ? 'sm' : 'default'} variant="outline">
                        <a href={chk.actionUrl} target="_blank" rel="noreferrer">
                          <ExternalLink className="mr-2 h-4 w-4" />
                          Open
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={`${isMobile ? 'text-xs' : 'text-sm'} text-muted-foreground`}>No issues detected.</div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default SecurityRecommendations;


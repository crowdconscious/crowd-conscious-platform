import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.0';
import { Resend } from "npm:resend@4.0.0";
import { renderAsync } from 'npm:@react-email/components@0.0.22';
import React from 'npm:react@18.3.1';
import { MonthlySummaryEmail } from './_templates/monthly-summary.tsx';

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface UserStats {
  eventsJoined: number;
  pollsAnswered: number;
  feedbackSubmitted: number;
  eventsCreated?: number;
  pollsCreated?: number;
  totalEventSubscriptions?: number;
  totalPollVotes?: number;
  businessCertifications?: number;
  averageRating?: number;
}

async function getUserMonthlyStats(userId: string, startDate: string, endDate: string): Promise<UserStats> {
  const stats: UserStats = {
    eventsJoined: 0,
    pollsAnswered: 0,
    feedbackSubmitted: 0,
  };

  console.log(`Getting stats for user ${userId} from ${startDate} to ${endDate}`);

  // Get events joined
  const { data: eventsJoined } = await supabase
    .from('event_attendees')
    .select('id')
    .eq('user_id', userId)
    .gte('joined_at', startDate)
    .lte('joined_at', endDate);
  
  stats.eventsJoined = eventsJoined?.length || 0;

  // Get polls answered (unique polls)
  const { data: pollVotes } = await supabase
    .from('poll_votes')
    .select('poll_id')
    .eq('user_id', userId)
    .gte('created_at', startDate)
    .lte('created_at', endDate);
  
  const uniquePolls = new Set(pollVotes?.map(vote => vote.poll_id));
  stats.pollsAnswered = uniquePolls.size;

  // Get feedback submitted
  const { data: feedback } = await supabase
    .from('user_feedback')
    .select('id')
    .eq('user_id', userId)
    .gte('created_at', startDate)
    .lte('created_at', endDate);
  
  stats.feedbackSubmitted = feedback?.length || 0;

  // Check if user is pro
  const { data: userProfile } = await supabase
    .from('profiles')
    .select('user_type')
    .eq('id', userId)
    .single();

  if (userProfile?.user_type === 'pro') {
    // Get events created
    const { data: eventsCreated } = await supabase
      .from('community_events')
      .select('id')
      .eq('organizer_id', userId)
      .gte('created_at', startDate)
      .lte('created_at', endDate);
    
    stats.eventsCreated = eventsCreated?.length || 0;

    // Get polls created
    const { data: pollsCreated } = await supabase
      .from('community_polls')
      .select('id')
      .eq('creator_id', userId)
      .gte('created_at', startDate)
      .lte('created_at', endDate);
    
    stats.pollsCreated = pollsCreated?.length || 0;

    // Get total event subscriptions for user's events (auth + anonymous)
    const [{ data: eventSubscriptions }, { data: anonEventRegs }] = await Promise.all([
      supabase
        .from('event_attendees')
        .select('event_id, community_events!inner(organizer_id)')
        .eq('community_events.organizer_id', userId)
        .gte('joined_at', startDate)
        .lte('joined_at', endDate),
      supabase
        .from('anonymous_event_registrations')
        .select('id, community_events!inner(organizer_id)')
        .eq('community_events.organizer_id', userId)
        .gte('created_at', startDate)
        .lte('created_at', endDate)
    ]);
    
    stats.totalEventSubscriptions = (eventSubscriptions?.length || 0) + (anonEventRegs?.length || 0);

    // Get total poll responses on user's polls (auth votes + anonymous responses)
    const [{ data: userPollVotes }, { data: anonPollResponses }] = await Promise.all([
      supabase
        .from('poll_votes')
        .select('id, community_polls!inner(creator_id)')
        .eq('community_polls.creator_id', userId)
        .gte('created_at', startDate)
        .lte('created_at', endDate),
      supabase
        .from('anonymous_poll_responses')
        .select('id, community_polls!inner(creator_id)')
        .eq('community_polls.creator_id', userId)
        .gte('created_at', startDate)
        .lte('created_at', endDate)
    ]);
    
    stats.totalPollVotes = (userPollVotes?.length || 0) + (anonPollResponses?.length || 0);

    // Get business certifications earned
    const { data: certifications } = await supabase
      .from('certification_applications')
      .select('id, business_locations!inner(owner_id)')
      .eq('business_locations.owner_id', userId)
      .eq('status', 'approved')
      .gte('reviewed_at', startDate)
      .lte('reviewed_at', endDate);
    
    stats.businessCertifications = certifications?.length || 0;

    // Get average rating for user's businesses
    const { data: businessFeedback } = await supabase
      .from('user_feedback')
      .select('rating, business_locations!inner(owner_id)')
      .eq('business_locations.owner_id', userId)
      .eq('feedback_type', 'brand')
      .gte('created_at', startDate)
      .lte('created_at', endDate);
    
    if (businessFeedback && businessFeedback.length > 0) {
      const totalRating = businessFeedback.reduce((sum, fb) => sum + (fb.rating || 0), 0);
      stats.averageRating = Number((totalRating / businessFeedback.length).toFixed(1));
    }
  }

  return stats;
}

async function getUserRecentActivities(userId: string, startDate: string, endDate: string) {
  const activities = [];

  // Get recent events joined
  const { data: events } = await supabase
    .from('event_attendees')
    .select('joined_at, community_events(title, event_date)')
    .eq('user_id', userId)
    .gte('joined_at', startDate)
    .lte('joined_at', endDate)
    .order('joined_at', { ascending: false })
    .limit(5);

  events?.forEach(event => {
    if (event.community_events) {
      activities.push({
        type: 'event' as const,
        title: `Joined: ${event.community_events.title}`,
        date: new Date(event.joined_at).toLocaleDateString(),
        description: `Event on ${new Date(event.community_events.event_date).toLocaleDateString()}`
      });
    }
  });

  // Get recent polls answered
  const { data: polls } = await supabase
    .from('poll_votes')
    .select('created_at, community_polls(question)')
    .eq('user_id', userId)
    .gte('created_at', startDate)
    .lte('created_at', endDate)
    .order('created_at', { ascending: false })
    .limit(3);

  polls?.forEach(poll => {
    if (poll.community_polls) {
      activities.push({
        type: 'poll' as const,
        title: `Answered poll: ${poll.community_polls.question.slice(0, 50)}...`,
        date: new Date(poll.created_at).toLocaleDateString()
      });
    }
  });

  // Get recent certifications
  const { data: certifications } = await supabase
    .from('certification_applications')
    .select('reviewed_at, certifications(name), business_locations!inner(owner_id)')
    .eq('business_locations.owner_id', userId)
    .eq('status', 'approved')
    .gte('reviewed_at', startDate)
    .lte('reviewed_at', endDate)
    .order('reviewed_at', { ascending: false });

  certifications?.forEach(cert => {
    if (cert.certifications && cert.reviewed_at) {
      activities.push({
        type: 'certification' as const,
        title: `Earned: ${cert.certifications.name}`,
        date: new Date(cert.reviewed_at).toLocaleDateString(),
        description: 'Certification approved for your business'
      });
    }
  });

  return activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

function getAchievements(stats: UserStats, isPro: boolean): string[] {
  const achievements = [];

  if (stats.eventsJoined >= 5) {
    achievements.push('Community Connector - Joined 5+ events this month!');
  }
  
  if (stats.pollsAnswered >= 10) {
    achievements.push('Voice of the Community - Answered 10+ polls!');
  }
  
  if (stats.feedbackSubmitted >= 3) {
    achievements.push('Feedback Champion - Submitted 3+ reviews!');
  }

  if (isPro) {
    if (stats.eventsCreated && stats.eventsCreated >= 2) {
      achievements.push('Event Organizer - Created 2+ events this month!');
    }
    
    if (stats.totalPollVotes && stats.totalPollVotes >= 20) {
      achievements.push('Engagement Leader - Your polls received 20+ votes!');
    }
    
    if (stats.businessCertifications && stats.businessCertifications >= 1) {
      achievements.push('Sustainability Leader - Earned new business certifications!');
    }
    
    if (stats.averageRating && stats.averageRating >= 4.5) {
      achievements.push('Excellence Award - Maintained 4.5+ star rating!');
    }
  }

  return achievements;
}

async function sendMonthlySummary(userId: string, targetMonth?: string, targetYear?: string) {
  try {
    // Get user profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email, user_type')
      .eq('id', userId)
      .single();

    if (!profile || !profile.email) {
      console.log(`No profile or email found for user ${userId}`);
      return { success: false, error: 'No profile found' };
    }

    // Calculate date range (previous month by default)
    const now = new Date();
    const year = targetYear ? parseInt(targetYear) : (now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear());
    const month = targetMonth ? parseInt(targetMonth) - 1 : (now.getMonth() === 0 ? 11 : now.getMonth() - 1);
    
    const startDate = new Date(year, month, 1).toISOString();
    const endDate = new Date(year, month + 1, 0, 23, 59, 59).toISOString();
    
    const monthName = new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long' });

    console.log(`Generating summary for ${profile.full_name} (${profile.email}) for ${monthName} ${year}`);

    // Get user stats and activities
    const [stats, activities] = await Promise.all([
      getUserMonthlyStats(userId, startDate, endDate),
      getUserRecentActivities(userId, startDate, endDate)
    ]);

    const isPro = profile.user_type === 'pro';
    const achievements = getAchievements(stats, isPro);

    // Generate email HTML
    const emailHtml = await renderAsync(
      React.createElement(MonthlySummaryEmail, {
        userName: profile.full_name || 'Community Member',
        userEmail: profile.email,
        month: monthName,
        year: year.toString(),
        isPro,
        stats,
        recentActivities: activities,
        achievements
      })
    );

    // Send email
    const { data, error } = await resend.emails.send({
      from: 'Crowd Conscious <comunidad@crowdconscious.app>',
      to: [profile.email],
      subject: `Your ${monthName} ${year} Crowd Conscious Summary 🌱`,
      html: emailHtml,
    });

    if (error) {
      console.error('Error sending email:', error);
      return { success: false, error: error.message };
    }

    console.log(`Monthly summary sent successfully to ${profile.email}:`, data);
    return { success: true, data };

  } catch (error: any) {
    console.error('Error in sendMonthlySummary:', error);
    return { success: false, error: error.message };
  }
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { userId, month, year, sendToAll } = await req.json();

    if (sendToAll) {
      // Send to all users (for cron job)
      console.log('Sending monthly summaries to all users...');
      
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, email')
        .not('email', 'is', null);

      if (!profiles) {
        return new Response(JSON.stringify({ error: 'No profiles found' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const results = [];
      for (const profile of profiles) {
        const result = await sendMonthlySummary(profile.id, month, year);
        results.push({ userId: profile.id, email: profile.email, ...result });
        
        // Add delay between emails to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      return new Response(JSON.stringify({ 
        message: `Sent monthly summaries to ${results.length} users`,
        results 
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    } else if (userId) {
      // Send to specific user
      const result = await sendMonthlySummary(userId, month, year);
      
      if (result.success) {
        return new Response(JSON.stringify({ 
          message: 'Monthly summary sent successfully',
          data: result.data 
        }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } else {
        return new Response(JSON.stringify({ error: result.error }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    } else {
      return new Response(JSON.stringify({ error: 'userId or sendToAll parameter required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

  } catch (error: any) {
    console.error('Error in send-monthly-summary function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
};

serve(handler);

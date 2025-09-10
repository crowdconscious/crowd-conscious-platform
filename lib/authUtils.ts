
import { supabase } from '@/integrations/supabase/client';
import { logAdminAction, AUDIT_ACTIONS } from '@/utils/auditLogging';

export const checkAndLogAdminLogin = async (userId: string) => {
  try {
    const { data: adminRole } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .eq('role', 'admin')
      .single();

    if (adminRole) {
      await logAdminAction({
        action: AUDIT_ACTIONS.ADMIN_LOGIN,
        resource_type: 'session',
        user_id: userId,
        details: { login_time: new Date().toISOString() }
      });
    }
  } catch (error) {
    console.error('Error logging admin login:', error);
  }
};

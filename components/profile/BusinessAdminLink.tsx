
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { UserCog } from 'lucide-react';

const BrandAdminLink: React.FC = () => {
    const { user } = useAuth();
    
    const { data: canManage, isLoading } = useQuery({
        queryKey: ['user-brand-role-check', user?.id],
        queryFn: async () => {
            if (!user) return false;
            
            // Check 1: Is user an owner, or an accepted admin in brand_members?
            const { data: member } = await supabase
                .from('brand_members')
                .select('role, status')
                .eq('user_id', user.id)
                .maybeSingle();
            
            if (member) {
                if (member.role === 'owner' || (member.role === 'admin' && member.status === 'accepted')) {
                    return true;
                }
            }

            // Check 2: Is user a direct owner in brand_locations?
            // This is a fallback for owners of brandes created before the membership trigger.
            const { count: ownerCount } = await supabase
                .from('brand_locations')
                .select('*', { count: 'exact', head: true })
                .eq('owner_id', user.id);

            return ownerCount !== null && ownerCount > 0;
        },
        enabled: !!user,
        staleTime: 5 * 60 * 1000, // 5 minutes
    });

    if (isLoading || !canManage) {
        return null;
    }

    return (
        <div className="pt-6 border-t border-gray-700">
            <h3 className="text-lg font-semibold text-gray-200 flex items-center mb-4">
                <UserCog size={20} className="mr-2" />
                Brand Management
            </h3>
            <Link to="/brand-admin">
                <Button variant="outline" className="w-full h-12 justify-center text-center bg-gray-800 border-gray-700 text-gray-300 hover:text-white hover:border-teal-400">
                    Manage Brand Members
                </Button>
            </Link>
        </div>
    );
};

export default BrandAdminLink;

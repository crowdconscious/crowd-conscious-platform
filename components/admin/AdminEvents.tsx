
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

const AdminEvents = () => {
  const {
    data: events = [],
    isLoading
  } = useQuery({
    queryKey: ['admin-events'],
    queryFn: async () => {
      const {
        data,
        error
      } = await supabase.from('community_events').select(`
          *,
          profiles(full_name, email),
          business_locations(name)
        `).order('event_date', {
        ascending: false
      });
      if (error) throw error;
      return data;
    }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'bg-blue-500 text-white';
      case 'ongoing':
        return 'bg-green-500 text-white';
      case 'completed':
        return 'bg-gray-50 dark:bg-gray-8000 text-white';
      case 'cancelled':
        return 'bg-red-500 text-white';
      default:
        return 'bg-gray-50 dark:bg-gray-8000 text-white';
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
        <h1 className="text-3xl font-bold mb-2 text-white">Event Management</h1>
        <p className="text-gray-300">View and manage community events</p>
      </div>

      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-gray-700 hover:bg-gray-700">
              <TableHead className="text-gray-200 font-semibold">Event Title</TableHead>
              <TableHead className="text-gray-200 font-semibold">Organizer</TableHead>
              <TableHead className="text-gray-200 font-semibold">Date</TableHead>
              <TableHead className="text-gray-200 font-semibold">Location</TableHead>
              <TableHead className="text-gray-200 font-semibold">Attendees</TableHead>
              <TableHead className="text-gray-200 font-semibold">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.map(event => (
              <TableRow key={event.id} className="border-gray-700 hover:bg-gray-700">
                <TableCell className="text-white font-medium">
                  <div>
                    <div className="font-semibold">{event.title}</div>
                    <div className="text-sm text-gray-300">{event.description}</div>
                  </div>
                </TableCell>
                <TableCell className="text-gray-200">
                  <div>
                    <div className="font-medium">{event.profiles?.full_name || 'N/A'}</div>
                    <div className="text-sm text-gray-300">{event.profiles?.email}</div>
                  </div>
                </TableCell>
                <TableCell className="text-gray-200">
                  {new Date(event.event_date).toLocaleString()}
                </TableCell>
                <TableCell className="text-gray-200">
                  <div>
                    <div>{event.location || 'TBD'}</div>
                    {event.business_locations?.name && (
                      <div className="text-sm text-gray-300">at {event.business_locations.name}</div>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-gray-200 font-medium">
                  {event.current_attendees || 0}
                  {event.max_attendees && ` / ${event.max_attendees}`}
                </TableCell>
                <TableCell>
                  <Badge className={getStatusColor(event.status)}>
                    {event.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default AdminEvents;

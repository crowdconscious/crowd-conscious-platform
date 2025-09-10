
import { useState } from 'react';
import { useEvents } from '@/hooks/useEvents';
import type { CreateEventParams } from '@/types/event';

export const useEventForm = (onClose?: () => void) => {
  const { createEvent, isCreating } = useEvents();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [location, setLocation] = useState('');
  const [maxAttendees, setMaxAttendees] = useState('');
  const [certificationId, setCertificationId] = useState('');
  const [flyerImageUrl, setFlyerImageUrl] = useState<string | null>(null);
  const [externalLink, setExternalLink] = useState('');
  const [businessId, setBusinessId] = useState<string>('');

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setEventDate('');
    setEventTime('');
    setEndDate('');
    setEndTime('');
    setLocation('');
    setMaxAttendees('');
    setCertificationId('');
    setFlyerImageUrl(null);
    setExternalLink('');
    setBusinessId('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !eventDate || !eventTime || !businessId) return;

    const eventDateTime = new Date(`${eventDate}T${eventTime}`);
    const endDateTime = endDate && endTime ? new Date(`${endDate}T${endTime}`) : undefined;

    const eventData: CreateEventParams = {
      title: title.trim(),
      description: description.trim() || undefined,
      eventDate: eventDateTime,
      endDate: endDateTime,
      location: location.trim() || undefined,
      maxAttendees: maxAttendees ? parseInt(maxAttendees) : undefined,
      certificationId: certificationId || undefined,
      flyerImageUrl,
      externalLink: externalLink.trim() || undefined,
      businessId
    };

    createEvent(eventData);
    resetForm();
    onClose?.();
  };

  const isFormValid = Boolean(title.trim() && eventDate && eventTime && businessId);

  return {
    // State
    title, setTitle,
    description, setDescription,
    eventDate, setEventDate,
    eventTime, setEventTime,
    endDate, setEndDate,
    endTime, setEndTime,
    location, setLocation,
    maxAttendees, setMaxAttendees,
    certificationId, setCertificationId,
    flyerImageUrl, setFlyerImageUrl,
    externalLink, setExternalLink,
    businessId, setBusinessId,
    
    // Actions
    handleSubmit,
    resetForm,
    
    // Computed
    isCreating,
    isFormValid
  };
};

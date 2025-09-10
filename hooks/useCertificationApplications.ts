
import { useUserBusinesses } from './certification/useUserBusinesses';
import { useAvailableCertifications } from './certification/useAvailableCertifications';
import { useUserApplications } from './certification/useUserApplications';
import { useCertificationApplicationMutation } from './certification/useCertificationApplicationMutation';

export * from '@/types/certificationApplication';

export const useCertificationApplications = () => {
  const { data: userBusinesses = [], isLoading: businessesLoading } = useUserBusinesses();
  const { data: availableCertifications = [], isLoading: certificationsLoading } = useAvailableCertifications();
  const { data: userApplications = [], isLoading: applicationsLoading } = useUserApplications();
  const applyForCertification = useCertificationApplicationMutation();

  return {
    userBusinesses,
    availableCertifications,
    userApplications,
    isLoading: businessesLoading || certificationsLoading || applicationsLoading,
    applyForCertification,
  };
};

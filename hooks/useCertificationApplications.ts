
import { useUserBrandes } from './certification/useUserBrandes';
import { useAvailableCertifications } from './certification/useAvailableCertifications';
import { useUserApplications } from './certification/useUserApplications';
import { useCertificationApplicationMutation } from './certification/useCertificationApplicationMutation';

export * from '@/types/certificationApplication';

export const useCertificationApplications = () => {
  const { data: userBrandes = [], isLoading: brandesLoading } = useUserBrandes();
  const { data: availableCertifications = [], isLoading: certificationsLoading } = useAvailableCertifications();
  const { data: userApplications = [], isLoading: applicationsLoading } = useUserApplications();
  const applyForCertification = useCertificationApplicationMutation();

  return {
    userBrandes,
    availableCertifications,
    userApplications,
    isLoading: brandesLoading || certificationsLoading || applicationsLoading,
    applyForCertification,
  };
};

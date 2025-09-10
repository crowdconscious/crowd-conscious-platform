
import React from 'react';

interface Certification {
  id: string;
  name: string;
  description: string;
}

interface ProfileData {
  full_name: string;
  email: string;
  phone_number: string;
  user_type: 'free' | 'pro';
  avatar_url: string;
  business_name: string;
  business_type: string;
  business_description: string;
  address: string;
  city: string;
  postal_code: string;
  interests: string[];
}

interface InterestsSectionProps {
  profileData: ProfileData;
  certifications: Certification[];
  onToggleInterest: (certificationId: string) => void;
}

const InterestsSection: React.FC<InterestsSectionProps> = ({ 
  profileData, 
  certifications, 
  onToggleInterest 
}) => {
  return (
    <div className="space-y-4 border-t border-gray-700 pt-6">
      <h3 className="text-lg font-semibold text-gray-200">Your Interests</h3>
      <p className="text-gray-400 text-sm">Select certifications that match your interests</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {certifications.map((cert) => (
          <button
            key={cert.id}
            onClick={() => onToggleInterest(cert.id)}
            className={`p-3 rounded-lg border transition-all duration-200 text-left ${
              profileData.interests.includes(cert.id)
                ? 'bg-green-600 border-green-500 text-white'
                : 'bg-gray-700 border-gray-600 text-gray-300 hover:border-green-500 hover:bg-gray-600'
            }`}
          >
            <div className="font-medium">{cert.name}</div>
            {cert.description && (
              <div className="text-xs mt-1 opacity-80">{cert.description}</div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default InterestsSection;

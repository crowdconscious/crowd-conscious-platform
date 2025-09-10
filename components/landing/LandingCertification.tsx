
import React from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const LandingCertification = () => {
  const certificationBenefits = [
    'Increase customer trust and loyalty', 
    'Stand out from competitors', 
    'Join a network of conscious businesses', 
    'Access exclusive business resources', 
    'Display verified badges on your profile'
  ];

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-black to-gray-900">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="w-16 h-16 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-xl flex items-center justify-center mb-8 shadow-lg">
              <Award size={32} className="text-white" />
            </div>
            <h2 className="text-5xl font-light text-white mb-6 tracking-wide">
              Get Certified as a 
              <span className="block bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
                Conscious Business
              </span>
            </h2>
            <p className="text-xl text-gray-400 mb-8 font-light leading-relaxed">
              Showcase your commitment to ethical practices and join a community of verified conscious businesses.
            </p>
            <Link to="/register/pro">
              <Button className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white px-8 py-4 text-lg font-medium shadow-lg">
                Start Certification Process
                <Award className="ml-2" size={20} />
              </Button>
            </Link>
          </div>
          
          <div className="bg-gray-900/50 rounded-3xl p-8 border border-gray-800 backdrop-blur-sm">
            <h3 className="text-2xl font-medium text-white mb-6">Certification Benefits</h3>
            <div className="space-y-4">
              {certificationBenefits.map((benefit, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <CheckCircle className="w-6 h-6 text-teal-400 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-300 font-light">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LandingCertification;

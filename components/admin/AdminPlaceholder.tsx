'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Construction, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface AdminPlaceholderProps {
  title: string;
  description?: string;
}

const AdminPlaceholder: React.FC<AdminPlaceholderProps> = ({ 
  title, 
  description = "This admin feature is currently under development." 
}) => {
  return (
    <div className="min-h-screen bg-gray-900 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link href="/dashboard">
            <Button variant="outline" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
        
        <Card className="border-gray-800 bg-gray-900">
          <CardHeader className="text-center pb-6">
            <div className="mx-auto mb-4 p-3 bg-yellow-100 rounded-full w-fit">
              <Construction className="h-8 w-8 text-yellow-600" />
            </div>
            <CardTitle className="text-2xl text-white mb-2">
              {title}
            </CardTitle>
            <p className="text-gray-400 max-w-md mx-auto">
              {description}
            </p>
          </CardHeader>
          
          <CardContent className="text-center">
            <div className="space-y-4">
              <p className="text-gray-500 text-sm">
                Our development team is working hard to bring you this feature.
              </p>
              
              <div className="flex justify-center space-x-4">
                <Link href="/communities">
                  <Button variant="outline">
                    Explore Communities
                  </Button>
                </Link>
                <Link href="/map">
                  <Button className="bg-teal-600 hover:bg-teal-700">
                    View Map
                  </Button>
                </Link>
              </div>
              
              <div className="mt-8 p-4 bg-gray-800 rounded-lg">
                <h3 className="text-white font-medium mb-2">Working Features</h3>
                <div className="grid grid-cols-2 gap-2 text-sm text-gray-400">
                  <div>✅ Community Management</div>
                  <div>✅ User Profiles</div>
                  <div>✅ Map Integration</div>
                  <div>✅ Brand Portal</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminPlaceholder;

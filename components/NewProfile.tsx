import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { User, Building, Mail, Globe, MapPin, Save } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import NewLayout from './NewLayout';

const NewProfile = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [brandProfile, setBrandProfile] = useState<any>(null);
  
  // Form fields
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [email, setEmail] = useState('');
  
  // Brand fields
  const [brandName, setBrandName] = useState('');
  const [brandDescription, setBrandDescription] = useState('');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
  const fetchProfile = async () => {
    if (!user) return;
    
    setError(null);
    
    try {
      // Fetch user profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileError && profileError.code !== 'PGRST116') {
        throw profileError;
      }

      if (profile) {
        setUserProfile(profile);
        setFullName(profile.full_name || '');
        setUsername(profile.full_name || '');
        setBio(profile.business_description || '');
        setEmail(profile.email || user.email || '');

        // If it's a brand, fetch brand data too
        if (profile.user_type === 'brand') {
          const { data: brand, error: brandError } = await supabase
            .from('brands')
            .select('*')
            .eq('user_id', user.id)
            .single();

          if (brandError && brandError.code !== 'PGRST116') {
            console.warn('Brand profile not found:', brandError);
          }

          if (brand) {
            setBrandProfile(brand);
            setBrandName(brand.brand_name || '');
            setBrandDescription(brand.brand_description || '');
            setWebsite(brand.website || '');
            setAddress(brand.address || '');
          }
        }
      }
    } catch (error: any) {
      console.error('Error fetching profile:', error);
      setError(error.message || 'Failed to load profile');
    }
  };

    fetchProfile();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);

    try {
      // Update profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          business_description: bio,
          email,
        })
        .eq('id', user.id);

      if (profileError) throw profileError;

      // Update brand profile if it's a brand
      if (userProfile?.user_type === 'brand') {
        const { error: brandError } = await supabase
          .from('brands')
          .upsert({
            user_id: user.id,
            brand_name: brandName,
            brand_description: brandDescription,
            website,
            address,
          });

        if (brandError) throw brandError;
      }

      toast({
        title: "Success",
        description: "Profile updated successfully!",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    }

    setLoading(false);
  };

  if (!userProfile && !error) {
    return (
      <NewLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </NewLayout>
    );
  }

  if (error) {
    return (
      <NewLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="text-red-400 text-lg">Error loading profile</div>
            <div className="text-gray-400">{error}</div>
            <button 
              onClick={() => window.location.reload()} 
              className="px-4 py-2 bg-teal-500 text-white rounded-md hover:bg-teal-600"
            >
              Retry
            </button>
          </div>
        </div>
      </NewLayout>
    );
  }

  return (
    <NewLayout>
      <div className="min-h-screen p-6">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto ${
              userProfile.user_type === 'brand' 
                ? 'bg-gradient-to-r from-purple-500 to-pink-500' 
                : 'bg-gradient-to-r from-teal-500 to-cyan-500'
            }`}>
              {userProfile.user_type === 'brand' ? (
                <Building size={40} className="text-white" />
              ) : (
                <User size={40} className="text-white" />
              )}
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
              {userProfile.user_type === 'brand' ? 'Brand Profile' : 'Your Profile'}
            </h1>
            <p className="text-gray-400">
              Manage your {userProfile.user_type === 'brand' ? 'brand' : 'personal'} information
            </p>
          </div>

          {/* Profile Form */}
          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white">
                {userProfile.user_type === 'brand' ? 'Brand Information' : 'Personal Information'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {userProfile.user_type === 'individual' ? (
                <>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fullName" className="text-gray-300">Full Name</Label>
                      <Input
                        id="fullName"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-teal-400"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="username" className="text-gray-300">Username</Label>
                      <Input
                        id="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-teal-400"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-gray-300">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10 bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-teal-400"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio" className="text-gray-300">Bio</Label>
                    <Textarea
                      id="bio"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Tell us about yourself"
                      className="bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-teal-400 resize-none h-24"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="brandName" className="text-gray-300">Brand Name</Label>
                    <div className="relative">
                      <Building className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <Input
                        id="brandName"
                        value={brandName}
                        onChange={(e) => setBrandName(e.target.value)}
                        className="pl-10 bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-teal-400"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-gray-300">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10 bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-teal-400"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="brandDescription" className="text-gray-300">Brand Description</Label>
                    <Textarea
                      id="brandDescription"
                      value={brandDescription}
                      onChange={(e) => setBrandDescription(e.target.value)}
                      placeholder="Describe your brand"
                      className="bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-teal-400 resize-none h-24"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="website" className="text-gray-300">Website</Label>
                      <div className="relative">
                        <Globe className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                        <Input
                          id="website"
                          value={website}
                          onChange={(e) => setWebsite(e.target.value)}
                          placeholder="https://yourbrand.com"
                          className="pl-10 bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-teal-400"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="address" className="text-gray-300">Address</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                        <Input
                          id="address"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Your business address"
                          className="pl-10 bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-teal-400"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="flex justify-end">
                <Button 
                  onClick={handleSave}
                  disabled={loading}
                  className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white"
                >
                  <Save size={16} className="mr-2" />
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </NewLayout>
  );
};

export default NewProfile;
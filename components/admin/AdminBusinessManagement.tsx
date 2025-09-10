'use client';

import React, { useState } from 'react';
import { 
  Building, 
  Search, 
  MoreHorizontal, 
  CheckCircle, 
  X, 
  Eye,
  Edit,
  Award,
  MapPin,
  Calendar,
  DollarSign,
  Plus,
  Download,
  AlertTriangle
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Business {
  id: string;
  name: string;
  email: string;
  category: string;
  location: string;
  status: 'verified' | 'pending' | 'rejected' | 'under_review';
  certifications: number;
  revenue: number;
  joinDate: string;
  lastActivity: string;
  description: string;
}

const AdminBusinessManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Mock data - replace with real data from your API
  const [businesses] = useState<Business[]>([
    {
      id: '1',
      name: 'GreenLeaf Café',
      email: 'contact@greenleaf.com',
      category: 'Food & Beverage',
      location: 'San Francisco, CA',
      status: 'verified',
      certifications: 3,
      revenue: 15420,
      joinDate: '2024-02-20',
      lastActivity: '1 day ago',
      description: 'Organic coffee shop with sustainable practices'
    },
    {
      id: '2',
      name: 'EcoTech Solutions',
      email: 'info@ecotech.com',
      category: 'Technology',
      location: 'Austin, TX',
      status: 'pending',
      certifications: 1,
      revenue: 28500,
      joinDate: '2024-08-15',
      lastActivity: '3 hours ago',
      description: 'Clean energy technology company'
    },
    {
      id: '3',
      name: 'Sustainable Goods Co.',
      email: 'hello@sustainablegoods.com',
      category: 'Retail',
      location: 'Portland, OR',
      status: 'under_review',
      certifications: 2,
      revenue: 8750,
      joinDate: '2024-08-25',
      lastActivity: '2 days ago',
      description: 'Eco-friendly retail products'
    },
    {
      id: '4',
      name: 'Green Energy Solutions',
      email: 'contact@greenenergy.com',
      category: 'Energy',
      location: 'Denver, CO',
      status: 'verified',
      certifications: 4,
      revenue: 45200,
      joinDate: '2024-01-10',
      lastActivity: '6 hours ago',
      description: 'Renewable energy installations'
    },
    {
      id: '5',
      name: 'Fast Fashion Co.',
      email: 'info@fastfashion.com',
      category: 'Fashion',
      location: 'New York, NY',
      status: 'rejected',
      certifications: 0,
      revenue: 0,
      joinDate: '2024-07-30',
      lastActivity: '1 week ago',
      description: 'Fashion retailer - failed sustainability criteria'
    }
  ]);

  const filteredBusinesses = businesses.filter(business => {
    const matchesSearch = business.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         business.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || business.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || business.category === categoryFilter;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return <Badge className="bg-green-100 text-green-800">Verified</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'under_review':
        return <Badge className="bg-blue-100 text-blue-800">Under Review</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const categories = ['Food & Beverage', 'Technology', 'Retail', 'Energy', 'Fashion', 'Healthcare', 'Transportation'];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Business Management
          </CardTitle>
          <CardDescription>
            Manage business registrations, verifications, and certifications
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters and Search */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search businesses by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Business
              </Button>
            </div>
          </div>

          {/* Business Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Business</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Certifications</TableHead>
                  <TableHead>Revenue</TableHead>
                  <TableHead>Last Activity</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBusinesses.map((business) => (
                  <TableRow key={business.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {business.name}
                        </div>
                        <div className="text-sm text-medium-contrast flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {business.location}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{business.category}</Badge>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(business.status)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Award className="h-4 w-4 text-yellow-600" />
                        {business.certifications}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4 text-green-600" />
                        ${business.revenue.toLocaleString()}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-medium-contrast">
                      {business.lastActivity}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Business
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Award className="mr-2 h-4 w-4" />
                            Manage Certifications
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {business.status === 'pending' && (
                            <>
                              <DropdownMenuItem className="text-green-600">
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Approve Business
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600">
                                <X className="mr-2 h-4 w-4" />
                                Reject Business
                              </DropdownMenuItem>
                            </>
                          )}
                          {business.status === 'verified' && (
                            <DropdownMenuItem className="text-orange-600">
                              <AlertTriangle className="mr-2 h-4 w-4" />
                              Flag for Review
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-medium-contrast">
              Showing {filteredBusinesses.length} of {businesses.length} businesses
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled>
                Previous
              </Button>
              <Button variant="outline" size="sm">
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-medium-contrast">Pending Approvals</p>
                <p className="text-2xl font-bold text-orange-600">
                  {businesses.filter(b => b.status === 'pending').length}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-medium-contrast">Verified Businesses</p>
                <p className="text-2xl font-bold text-green-600">
                  {businesses.filter(b => b.status === 'verified').length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-medium-contrast">Total Revenue</p>
                <p className="text-2xl font-bold text-blue-600">
                  ${businesses.reduce((sum, b) => sum + b.revenue, 0).toLocaleString()}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-medium-contrast">Certifications Issued</p>
                <p className="text-2xl font-bold text-purple-600">
                  {businesses.reduce((sum, b) => sum + b.certifications, 0)}
                </p>
              </div>
              <Award className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminBusinessManagement;

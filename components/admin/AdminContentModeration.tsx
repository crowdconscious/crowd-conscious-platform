'use client';

import React, { useState } from 'react';
import { 
  Flag, 
  Eye, 
  CheckCircle, 
  X, 
  AlertTriangle, 
  MessageSquare,
  Image,
  Calendar,
  Users,
  MoreHorizontal,
  Search,
  Filter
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
import { Textarea } from '@/components/ui/textarea';

interface FlaggedContent {
  id: string;
  type: 'post' | 'comment' | 'event' | 'poll' | 'image';
  title: string;
  content: string;
  author: string;
  authorEmail: string;
  reportedBy: string[];
  reportCount: number;
  reason: string;
  status: 'pending' | 'approved' | 'removed' | 'under_review';
  createdAt: string;
  reportedAt: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  community?: string;
}

const AdminContentModeration = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [selectedContent, setSelectedContent] = useState<FlaggedContent | null>(null);

  // Mock data - replace with real data from your API
  const [flaggedContent] = useState<FlaggedContent[]>([
    {
      id: '1',
      type: 'post',
      title: 'Questionable sustainability claims',
      content: 'Our new product is 100% eco-friendly and will save the planet! Buy now for unlimited benefits!',
      author: 'GreenWash Corp',
      authorEmail: 'marketing@greenwash.com',
      reportedBy: ['user1@email.com', 'user2@email.com'],
      reportCount: 2,
      reason: 'Misleading environmental claims',
      status: 'pending',
      createdAt: '2024-08-28',
      reportedAt: '2024-08-29',
      severity: 'high',
      community: 'Sustainable Living'
    },
    {
      id: '2',
      type: 'comment',
      title: 'Inappropriate language in comment',
      content: 'This is complete nonsense and anyone who believes this is an idiot...',
      author: 'AnonymousUser',
      authorEmail: 'anon@email.com',
      reportedBy: ['user3@email.com'],
      reportCount: 1,
      reason: 'Harassment and inappropriate language',
      status: 'under_review',
      createdAt: '2024-08-29',
      reportedAt: '2024-08-29',
      severity: 'medium',
      community: 'Green Energy'
    },
    {
      id: '3',
      type: 'event',
      title: 'Suspicious event promotion',
      content: 'Join our exclusive investment opportunity! Guaranteed 500% returns on green energy stocks!',
      author: 'Investment Guru',
      authorEmail: 'guru@investments.com',
      reportedBy: ['user4@email.com', 'user5@email.com', 'user6@email.com'],
      reportCount: 3,
      reason: 'Potential scam or fraudulent activity',
      status: 'pending',
      createdAt: '2024-08-27',
      reportedAt: '2024-08-28',
      severity: 'critical',
      community: 'Green Investing'
    },
    {
      id: '4',
      type: 'image',
      title: 'Inappropriate image content',
      content: '[Image content]',
      author: 'RandomUser',
      authorEmail: 'random@email.com',
      reportedBy: ['user7@email.com'],
      reportCount: 1,
      reason: 'Inappropriate or off-topic content',
      status: 'approved',
      createdAt: '2024-08-26',
      reportedAt: '2024-08-26',
      severity: 'low',
      community: 'Eco Photography'
    }
  ]);

  const filteredContent = flaggedContent.filter(content => {
    const matchesSearch = content.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         content.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || content.status === statusFilter;
    const matchesType = typeFilter === 'all' || content.type === typeFilter;
    const matchesSeverity = severityFilter === 'all' || content.severity === severityFilter;
    
    return matchesSearch && matchesStatus && matchesType && matchesSeverity;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'approved':
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case 'removed':
        return <Badge className="bg-red-100 text-red-800">Removed</Badge>;
      case 'under_review':
        return <Badge className="bg-blue-100 text-blue-800">Under Review</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <Badge className="bg-red-500 text-white">Critical</Badge>;
      case 'high':
        return <Badge className="bg-orange-100 text-orange-800">High</Badge>;
      case 'medium':
        return <Badge className="bg-yellow-100 text-yellow-800">Medium</Badge>;
      case 'low':
        return <Badge className="bg-gray-100 dark:bg-gray-700 text-gray-800">Low</Badge>;
      default:
        return <Badge variant="secondary">{severity}</Badge>;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'post':
        return <MessageSquare className="h-4 w-4" />;
      case 'comment':
        return <MessageSquare className="h-4 w-4" />;
      case 'event':
        return <Calendar className="h-4 w-4" />;
      case 'poll':
        return <Users className="h-4 w-4" />;
      case 'image':
        return <Image className="h-4 w-4" />;
      default:
        return <MessageSquare className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Flag className="h-5 w-5" />
            Content Moderation
          </CardTitle>
          <CardDescription>
            Review and moderate flagged content across the platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters and Search */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search flagged content..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[140px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="removed">Removed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-[120px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="post">Posts</SelectItem>
                <SelectItem value="comment">Comments</SelectItem>
                <SelectItem value="event">Events</SelectItem>
                <SelectItem value="poll">Polls</SelectItem>
                <SelectItem value="image">Images</SelectItem>
              </SelectContent>
            </Select>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-full sm:w-[120px]">
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severity</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Content Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Content</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Reports</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredContent.map((content) => (
                  <TableRow key={content.id}>
                    <TableCell>
                      <div className="max-w-xs">
                        <div className="font-medium text-gray-900 dark:text-white truncate">
                          {content.title}
                        </div>
                        <div className="text-sm text-medium-contrast truncate">
                          {content.content.substring(0, 50)}...
                        </div>
                        {content.community && (
                          <div className="text-xs text-blue-600 dark:text-blue-400">
                            in {content.community}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getTypeIcon(content.type)}
                        <span className="capitalize">{content.type}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {content.author}
                        </div>
                        <div className="text-sm text-medium-contrast">
                          {content.authorEmail}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Flag className="h-4 w-4 text-red-500" />
                        {content.reportCount}
                      </div>
                    </TableCell>
                    <TableCell>
                      {getSeverityBadge(content.severity)}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(content.status)}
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
                          <DropdownMenuItem onClick={() => setSelectedContent(content)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {content.status === 'pending' && (
                            <>
                              <DropdownMenuItem className="text-green-600">
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Approve Content
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600">
                                <X className="mr-2 h-4 w-4" />
                                Remove Content
                              </DropdownMenuItem>
                            </>
                          )}
                          <DropdownMenuItem className="text-blue-600">
                            <AlertTriangle className="mr-2 h-4 w-4" />
                            Mark for Review
                          </DropdownMenuItem>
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
              Showing {filteredContent.length} of {flaggedContent.length} flagged items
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
                <p className="text-sm text-medium-contrast">Pending Review</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {flaggedContent.filter(c => c.status === 'pending').length}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-medium-contrast">Critical Issues</p>
                <p className="text-2xl font-bold text-red-600">
                  {flaggedContent.filter(c => c.severity === 'critical').length}
                </p>
              </div>
              <Flag className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-medium-contrast">Content Removed</p>
                <p className="text-2xl font-bold text-red-600">
                  {flaggedContent.filter(c => c.status === 'removed').length}
                </p>
              </div>
              <X className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-medium-contrast">Total Reports</p>
                <p className="text-2xl font-bold text-blue-600">
                  {flaggedContent.reduce((sum, c) => sum + c.reportCount, 0)}
                </p>
              </div>
              <Flag className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminContentModeration;

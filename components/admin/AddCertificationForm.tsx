
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const DEFAULT_ICON_URL = '/lovable-uploads/bba0c867-6160-4398-ae9f-c999b0865a45.png';

interface AddCertificationFormProps {
  onAdd: (data: { name: string; description: string; icon_url: string; }) => void;
  onCancel: () => void;
  isAdding: boolean;
}

const AddCertificationForm = ({ onAdd, onCancel, isAdding }: AddCertificationFormProps) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon_url: DEFAULT_ICON_URL
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    onAdd(formData);
  };

  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
      <h2 className="text-xl font-semibold text-white mb-4">Add New Certification</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="name" className="text-gray-300">Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Certification name"
              className="bg-gray-700 border-gray-600 text-white"
              required
            />
          </div>
          <div>
            <Label htmlFor="icon_url" className="text-gray-300">Icon URL</Label>
            <Input
              id="icon_url"
              value={formData.icon_url}
              onChange={(e) => setFormData({ ...formData, icon_url: e.target.value })}
              placeholder="Icon URL (defaults to fingerprint)"
              className="bg-gray-700 border-gray-600 text-white"
            />
          </div>
        </div>
        <div>
          <Label htmlFor="description" className="text-gray-300">Description</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe what this certification means..."
            className="bg-gray-700 border-gray-600 text-white"
            rows={3}
          />
        </div>
        <div className="flex space-x-2">
          <Button type="submit" className="bg-green-600 hover:bg-green-700" disabled={isAdding}>
            {isAdding ? 'Adding...' : 'Add Certification'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="border-gray-600 text-gray-300 hover:bg-gray-700"
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AddCertificationForm;

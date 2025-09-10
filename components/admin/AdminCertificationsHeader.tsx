import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import SendSpecificReminderButton from './SendSpecificReminderButton';
interface AdminCertificationsHeaderProps {
  onShowAddFormToggle: () => void;
  onUpdateAllIcons: () => void;
  isUpdatingAllIcons: boolean;
}
const AdminCertificationsHeader = ({
  onShowAddFormToggle,
  onUpdateAllIcons,
  isUpdatingAllIcons
}: AdminCertificationsHeaderProps) => {
  return <div className="flex items-center justify-between">
      <div>
        <h1 className="text-3xl font-bold mb-2 text-zinc-500">Certification Management</h1>
        <p className="text-gray-400">Manage available certifications for businesses</p>
      </div>
      <div className="flex space-x-2">
        <Button onClick={onUpdateAllIcons} variant="outline" className="border-green-600 text-green-400 hover:bg-green-600 hover:text-white" disabled={isUpdatingAllIcons}>
          {isUpdatingAllIcons ? 'Updating...' : 'Update All Icons'}
        </Button>
        <SendSpecificReminderButton />
        <Button onClick={onShowAddFormToggle} className="bg-green-600 hover:bg-green-700">
          <Plus size={16} className="mr-2" />
          Add Certification
        </Button>
      </div>
    </div>;
};
export default AdminCertificationsHeader;
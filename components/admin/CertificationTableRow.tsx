
import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { TableCell, TableRow } from '@/components/ui/table';
import { Trash2, Edit, Save, X } from 'lucide-react';
import { Certification } from '@/types/certification';

const DEFAULT_ICON_URL = '/lovable-uploads/bba0c867-6160-4398-ae9f-c999b0865a45.png';

interface CertificationTableRowProps {
  cert: Certification;
  isEditing: boolean;
  editData: Partial<Certification>;
  setEditData: React.Dispatch<React.SetStateAction<Partial<Certification>>>;
  startEdit: (cert: Certification) => void;
  cancelEdit: () => void;
  saveEdit: () => void;
  onDelete: () => void;
  isDeleting: boolean;
  isSaving: boolean;
}

const CertificationTableRow = ({
  cert,
  isEditing,
  editData,
  setEditData,
  startEdit,
  cancelEdit,
  saveEdit,
  onDelete,
  isDeleting,
  isSaving,
}: CertificationTableRowProps) => {
  return (
    <TableRow className="border-gray-700">
      <TableCell className="text-white">
        <img
          src={cert.icon_url || DEFAULT_ICON_URL}
          alt={cert.name}
          className="w-8 h-8 object-contain"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = DEFAULT_ICON_URL;
          }}
        />
      </TableCell>
      <TableCell className="text-white font-medium">
        {isEditing ? (
          <Input
            value={editData.name || ''}
            onChange={(e) => setEditData({ ...editData, name: e.target.value })}
            className="bg-gray-700 border-gray-600 text-white"
          />
        ) : (
          cert.name
        )}
      </TableCell>
      <TableCell className="text-gray-300">
        {isEditing ? (
          <Textarea
            value={editData.description || ''}
            onChange={(e) => setEditData({ ...editData, description: e.target.value })}
            className="bg-gray-700 border-gray-600 text-white"
            rows={2}
          />
        ) : (
          cert.description || 'No description provided'
        )}
      </TableCell>
      <TableCell className="text-gray-300">
        {new Date(cert.created_at).toLocaleDateString()}
      </TableCell>
      <TableCell>
        <div className="flex space-x-2">
          {isEditing ? (
            <>
              <Button
                size="sm"
                onClick={saveEdit}
                className="bg-green-600 hover:bg-green-700"
                disabled={isSaving}
              >
                {isSaving ? '...' : <Save size={16} />}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={cancelEdit}
                className="border-gray-600 text-gray-300 hover:bg-gray-700"
              >
                <X size={16} />
              </Button>
            </>
          ) : (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => startEdit(cert)}
                className="border-gray-600 text-gray-300 hover:bg-gray-700"
              >
                <Edit size={16} />
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={onDelete}
                disabled={isDeleting}
              >
                {isDeleting ? '...' : <Trash2 size={16} />}
              </Button>
            </>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
};

export default CertificationTableRow;

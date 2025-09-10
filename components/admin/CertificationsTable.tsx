
import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Certification } from '@/types/certification';
import { UseMutationResult } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Edit, Trash2, Save, X, BookText } from 'lucide-react';
import { format } from 'date-fns';

interface CertificationsTableProps {
  certifications: Certification[];
  editingId: string | null;
  editData: Partial<Certification>;
  setEditData: React.Dispatch<React.SetStateAction<Partial<Certification>>>;
  startEdit: (cert: Certification) => void;
  cancelEdit: () => void;
  saveEdit: () => void;
  deleteMutation: UseMutationResult<void, Error, string, unknown>;
  updateMutation: UseMutationResult<void, Error, { id: string; data: Partial<Certification>; }, unknown>;
  onManageQuestionnaire: (certificationId: string) => void;
}

const CertificationsTable = ({ 
  certifications,
  editingId,
  editData,
  setEditData,
  startEdit,
  cancelEdit,
  saveEdit,
  deleteMutation,
  updateMutation,
  onManageQuestionnaire
}: CertificationsTableProps) => {
  return (
    <div className="w-full">
      {/* Mobile card view */}
      <div className="block sm:hidden space-y-4 p-4">
        {certifications.map((cert) => {
          const isEditing = editingId === cert.id;
          const isDeleting = deleteMutation.isPending && deleteMutation.variables === cert.id;
          const isSaving = updateMutation.isPending && updateMutation.variables?.id === cert.id;

          return (
            <div key={cert.id} className="bg-gray-750 p-4 rounded-lg border border-gray-600 space-y-4">
              {/* Icon and basic info */}
              <div className="flex items-start space-x-3">
                <img 
                  src={cert.icon_url || ''} 
                  alt={cert.name} 
                  className="w-12 h-12 rounded-md object-cover flex-shrink-0" 
                />
                <div className="flex-1 min-w-0">
                  {isEditing ? (
                    <div className="space-y-2">
                      <Input
                        value={editData.name || ''}
                        onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                        className="bg-gray-700 border-gray-600 text-white text-base h-10"
                        placeholder="Certification name"
                      />
                      <Textarea
                        value={editData.description || ''}
                        onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                        className="bg-gray-700 border-gray-600 text-white text-base"
                        rows={3}
                        placeholder="Description"
                      />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <h3 className="text-white font-medium text-base">{cert.name}</h3>
                      <p className="text-gray-400 text-sm">{cert.description}</p>
                      <p className="text-gray-500 text-xs">
                        Created: {format(new Date(cert.created_at!), 'PPP')}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-600">
                {isEditing ? (
                  <>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={saveEdit} 
                      disabled={isSaving}
                      className="flex-1 h-10 touch-manipulation"
                    >
                      {isSaving ? (
                        <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin mr-2" />
                      ) : (
                        <Save className="h-4 w-4 text-green-500 mr-2" />
                      )}
                      Save
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={cancelEdit}
                      className="flex-1 h-10 touch-manipulation"
                    >
                      <X className="h-4 w-4 text-gray-400 mr-2" />
                      Cancel
                    </Button>
                  </>
                ) : (
                  <>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => startEdit(cert)}
                      className="flex-1 h-10 touch-manipulation"
                    >
                      <Edit className="h-4 w-4 text-blue-500 mr-2" />
                      Edit
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => deleteMutation.mutate(cert.id)} 
                      disabled={isDeleting}
                      className="flex-1 h-10 touch-manipulation"
                    >
                      {isDeleting ? (
                        <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin mr-2" />
                      ) : (
                        <Trash2 className="h-4 w-4 text-red-500 mr-2" />
                      )}
                      Delete
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => onManageQuestionnaire(cert.id)}
                      className="w-full h-10 touch-manipulation"
                    >
                      <BookText className="h-4 w-4 text-purple-400 mr-2" />
                      Manage Questions
                    </Button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop table view */}
      <div className="hidden sm:block overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-gray-700 hover:bg-gray-800">
              <TableHead className="text-gray-300">Icon</TableHead>
              <TableHead className="text-gray-300">Name</TableHead>
              <TableHead className="text-gray-300">Description</TableHead>
              <TableHead className="text-gray-300">Created</TableHead>
              <TableHead className="text-gray-300 text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {certifications.map((cert) => {
              const isEditing = editingId === cert.id;
              const isDeleting = deleteMutation.isPending && deleteMutation.variables === cert.id;
              const isSaving = updateMutation.isPending && updateMutation.variables?.id === cert.id;

              return (
                <TableRow key={cert.id} className="border-gray-700">
                  <TableCell>
                    <img src={cert.icon_url || ''} alt={cert.name} className="w-10 h-10 rounded-md object-cover" />
                  </TableCell>
                  <TableCell>
                    {isEditing ? (
                      <Input
                        value={editData.name || ''}
                        onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                        className="bg-gray-700 border-gray-600 text-white"
                      />
                    ) : (
                      <span className="text-white font-medium">{cert.name}</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditing ? (
                      <Textarea
                        value={editData.description || ''}
                        onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                        className="bg-gray-700 border-gray-600 text-white"
                        rows={2}
                      />
                    ) : (
                      <span className="text-gray-400">{cert.description}</span>
                    )}
                  </TableCell>
                  <TableCell className="text-gray-400">{format(new Date(cert.created_at!), 'PPP')}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center space-x-2">
                      {isEditing ? (
                        <>
                          <Button variant="ghost" size="icon" onClick={saveEdit} disabled={isSaving}>
                            {isSaving ? <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" /> : <Save className="h-4 w-4 text-green-500" />}
                          </Button>
                          <Button variant="ghost" size="icon" onClick={cancelEdit}>
                            <X className="h-4 w-4 text-gray-400" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button variant="ghost" size="icon" onClick={() => startEdit(cert)}>
                            <Edit className="h-4 w-4 text-blue-500" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(cert.id)} disabled={isDeleting}>
                            {isDeleting ? <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" /> : <Trash2 className="h-4 w-4 text-red-500" />}
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => onManageQuestionnaire(cert.id)}>
                            <BookText className="h-4 w-4 text-purple-400" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default CertificationsTable;

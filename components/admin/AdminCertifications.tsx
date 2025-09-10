
import React, { useState } from 'react';
import AdminCertificationsHeader from './AdminCertificationsHeader';
import AddCertificationForm from './AddCertificationForm';
import CertificationsTable from './CertificationsTable';
import QuestionnaireManager from './questionnaire/QuestionnaireManager';
import { useAdminCertifications } from '@/hooks/useAdminCertifications';

const AdminCertifications = () => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [managingQuestionnaireId, setManagingQuestionnaireId] = useState<string | null>(null);

  const {
    certifications,
    isLoading,
    editingId,
    editData,
    setEditData,
    startEdit,
    cancelEdit,
    saveEdit,
    addMutation,
    updateMutation,
    deleteMutation,
    updateAllIconsMutation,
  } = useAdminCertifications();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 px-2 sm:px-0">
      <AdminCertificationsHeader
        onShowAddFormToggle={() => setShowAddForm(!showAddForm)}
        onUpdateAllIcons={() => updateAllIconsMutation.mutate()}
        isUpdatingAllIcons={updateAllIconsMutation.isPending}
      />

      {showAddForm && (
        <div className="bg-gray-800 p-4 sm:p-6 rounded-lg border border-gray-700">
          <AddCertificationForm
            onAdd={(data) => {
              addMutation.mutate(data, {
                onSuccess: () => setShowAddForm(false),
              });
            }}
            onCancel={() => setShowAddForm(false)}
            isAdding={addMutation.isPending}
          />
        </div>
      )}

      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
        <CertificationsTable
          certifications={certifications}
          editingId={editingId}
          editData={editData}
          setEditData={setEditData}
          startEdit={startEdit}
          cancelEdit={cancelEdit}
          saveEdit={saveEdit}
          deleteMutation={deleteMutation}
          updateMutation={updateMutation}
          onManageQuestionnaire={(certId) => setManagingQuestionnaireId(certId)}
        />
      </div>

      {managingQuestionnaireId && (
        <QuestionnaireManager
          isOpen={!!managingQuestionnaireId}
          onClose={() => setManagingQuestionnaireId(null)}
          certificationId={managingQuestionnaireId}
        />
      )}
    </div>
  );
};

export default AdminCertifications;

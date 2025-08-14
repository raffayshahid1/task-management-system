import React, { useState } from 'react';
import { attachmentsAPI } from '../services/api';
import { X, Paperclip, Trash2 } from 'lucide-react';

const AttachmentsModal = ({ task, onClose, onChanged }) => {
  const [uploading, setUploading] = useState(false);

  const onFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      await attachmentsAPI.upload(task._id, file);
      onChanged && onChanged();
    } finally {
      setUploading(false);
    }
  };

  const remove = async (attId) => {
    await attachmentsAPI.remove(task._id, attId);
    onChanged && onChanged();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="w-full max-w-xl bg-white rounded-lg shadow">
        <div className="p-4 border-b flex items-center justify-between">
          <div className="text-lg font-semibold">Attachments</div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700"><X className="h-5 w-5" /></button>
        </div>
        <div className="p-4 space-y-4">
          <div>
            <label className="btn-secondary inline-flex items-center gap-2 cursor-pointer">
              <Paperclip className="h-4 w-4" />
              <span>{uploading ? 'Uploading...' : 'Upload file'}</span>
              <input type="file" className="hidden" onChange={onFileChange} disabled={uploading} />
            </label>
          </div>
          <div className="space-y-2">
            {(task.attachments || []).length === 0 ? (
              <div className="text-sm text-gray-500">No attachments</div>
            ) : (
              task.attachments.map(att => (
                <div key={att._id} className="flex items-center justify-between border rounded-lg p-2">
                  <a className="text-primary-700 hover:underline" href={att.url} target="_blank" rel="noreferrer">{att.originalName}</a>
                  <button className="btn-secondary" onClick={() => remove(att._id)}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttachmentsModal;
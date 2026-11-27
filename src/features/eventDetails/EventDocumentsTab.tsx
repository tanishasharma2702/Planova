import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FileText,
  Upload,
  Trash2,
  Download,
  Eye,
  File,
  Image as ImageIcon,
  AlertTriangle,
  CheckCircle,
  Plus,
  X,
} from 'lucide-react';
import { PlanovaEvent, EventDocument } from '../../types';
import { addDocument, deleteDocument } from '../../services/dataService';
import { compressImageFile } from '../../utils/imageCompressor';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';

interface EventDocumentsTabProps {
  event: PlanovaEvent;
  documents: EventDocument[];
  onRefresh: () => void;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

export const EventDocumentsTab: React.FC<EventDocumentsTabProps> = ({ event, documents, onRefresh }) => {
  const { i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [fileToUpload, setFileToUpload] = useState<File | null>(null);
  const [docName, setDocName] = useState('');
  const [docNotes, setDocNotes] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Preview Modal
  const [previewDoc, setPreviewDoc] = useState<EventDocument | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];

    // Validation
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setUploadError(
        isHi
          ? 'अमान्य फ़ाइल प्रकार! केवल PDF, PNG और JPG फ़ाइलें अनुमत हैं।'
          : 'Invalid file type! Only PDF, PNG, and JPG files are supported.'
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError(
        isHi
          ? 'फ़ाइल का आकार 5MB से अधिक नहीं होना चाहिए।'
          : 'File size exceeds the 5MB maximum limit.'
      );
      return;
    }

    setFileToUpload(file);
    if (!docName) {
      setDocName(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileToUpload) {
      setUploadError(isHi ? 'कृपया एक फ़ाइल चुनें।' : 'Please select a file.');
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      let fileUrl = '';
      let fileSize = fileToUpload.size;

      if (fileToUpload.type.startsWith('image/')) {
        const compressed = await compressImageFile(fileToUpload, 1200, 1200, 0.78);
        fileUrl = compressed.dataUrl;
        fileSize = compressed.sizeBytes;
      } else {
        // Read PDF / non-image file into Data URL
        fileUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = () => reject(new Error('Failed to read file'));
          reader.readAsDataURL(fileToUpload);
        });
      }

      await addDocument({
        eventId: event.id,
        userId: event.userId,
        name: docName.trim() || fileToUpload.name,
        fileType: fileToUpload.type,
        fileUrl,
        fileSize,
        notes: docNotes.trim(),
      });
      setIsUploadModalOpen(false);
      setFileToUpload(null);
      setDocName('');
      setDocNotes('');
      onRefresh();
    } catch (err: any) {
      setUploadError(err?.message || (isHi ? 'फ़ाइल सहेजने में विफल।' : 'Failed to save document.'));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm(isHi ? 'क्या आप इस दस्तावेज़ को हटाना चाहते हैं?' : 'Delete this document?')) {
      await deleteDocument(id);
      onRefresh();
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Document Manager Card */}
      <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border">
        {/* Header & Upload Button */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="font-display font-bold text-lg text-planova-brown dark:text-planova-cream-100">
              {isHi ? 'इवेंट दस्तावेज़ व अनुबंध' : 'Event Documents & Contracts'}
            </h3>
            <p className="text-xs text-planova-brown/60 dark:text-planova-dark-muted">
              {isHi ? 'वेन्यू अनुबंध, वेंडर इनवॉइस, रसीदें और आईडी प्रूफ सुरक्षित सहेजें' : 'Securely attach venue agreements, vendor receipts, and event permits (PDF, PNG, JPG up to 5MB)'}
            </p>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setFileToUpload(null);
              setDocName('');
              setDocNotes('');
              setUploadError(null);
              setIsUploadModalOpen(true);
            }}
            className="text-xs font-bold flex items-center gap-1.5"
          >
            <Upload className="w-4 h-4" />
            <span>{isHi ? 'दस्तावेज़ अपलोड करें' : 'Upload File'}</span>
          </Button>
        </div>

        {/* Documents Grid */}
        {documents.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center border-2 border-dashed border-planova-cream-300 dark:border-planova-dark-border rounded-2xl">
            <FileText className="w-10 h-10 text-planova-rose/50 mb-2" />
            <p className="font-semibold text-sm text-planova-brown dark:text-planova-cream-100">
              {isHi ? 'कोई दस्तावेज़ संलग्न नहीं है' : 'No documents attached'}
            </p>
            <p className="text-xs text-planova-brown/60 dark:text-planova-dark-muted mt-1 max-w-xs">
              {isHi ? 'वेन्यू रसीदें या वेंडर कोटेशन सुरक्षित रखने के लिए अपलोड करें।' : 'Upload invoices, permits or vendor agreements for safe keeping.'}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsUploadModalOpen(true)}
              className="mt-4 text-xs"
            >
              {isHi ? '+ पहली फ़ाइल अपलोड करें' : '+ Upload First Document'}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {documents.map((doc) => {
              const isPdf = doc.fileType === 'application/pdf';
              const isImage = doc.fileType.startsWith('image/');

              return (
                <div
                  key={doc.id}
                  className="p-4 rounded-2xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card hover:shadow-warm-xs transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-planova-cream-200 dark:bg-planova-dark-bg text-planova-brown dark:text-planova-cream-100 flex items-center justify-center shrink-0">
                        {isPdf ? (
                          <FileText className="w-5 h-5 text-red-500" />
                        ) : isImage ? (
                          <ImageIcon className="w-5 h-5 text-planova-rose" />
                        ) : (
                          <File className="w-5 h-5 text-planova-olive" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className="font-bold text-sm text-planova-brown dark:text-planova-cream-100 truncate">
                          {doc.name}
                        </h4>
                        <span className="text-[10px] text-planova-brown/60 dark:text-planova-dark-muted block">
                          {formatFileSize(doc.fileSize)} • {new Date(doc.uploadedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {doc.notes && (
                      <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted italic mb-3">
                        "{doc.notes}"
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-planova-cream-200 dark:border-planova-dark-border">
                    <button
                      onClick={() => setPreviewDoc(doc)}
                      className="text-xs font-semibold text-planova-rose hover:underline flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{isHi ? 'पूर्वावलोकन' : 'Preview'}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <a
                        href={doc.fileUrl}
                        download={doc.name}
                        className="p-1 rounded hover:bg-planova-cream-200 dark:hover:bg-planova-dark-bg text-planova-brown/70 hover:text-planova-brown transition-colors"
                        title={isHi ? 'डाउनलोड' : 'Download'}
                      >
                        <Download className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => handleDelete(doc.id)}
                        className="p-1 rounded hover:bg-red-50 text-red-500 hover:text-red-700 transition-colors"
                        title={isHi ? 'हटाएं' : 'Delete'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Upload Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title={isHi ? 'नया दस्तावेज़ अपलोड करें' : 'Upload Event Document'}
      >
        <form onSubmit={handleUploadSubmit} className="space-y-4">
          {uploadError && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
              {uploadError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
              {isHi ? 'फ़ाइल चुनें (PDF, PNG, JPG - अधिकतम 5MB) *' : 'Select File (PDF, PNG, JPG - max 5MB) *'}
            </label>
            <input
              type="file"
              required
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              onChange={handleFileChange}
              className="w-full text-xs file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-planova-rose file:text-white hover:file:bg-planova-rose/90 cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
              {isHi ? 'दस्तावेज़ का नाम *' : 'Document Name / Label *'}
            </label>
            <input
              type="text"
              required
              value={docName}
              onChange={(e) => setDocName(e.target.value)}
              placeholder={isHi ? 'उदा. वेन्यू बुकिंग एग्रीमेंट' : 'e.g. Venue Booking Agreement'}
              className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-planova-brown dark:text-planova-cream-200 mb-1">
              {isHi ? 'टिप्पणी / संदर्भ' : 'Notes / Reference (Optional)'}
            </label>
            <input
              type="text"
              value={docNotes}
              onChange={(e) => setDocNotes(e.target.value)}
              placeholder={isHi ? 'उदा. हस्ताक्षर रमेश जी द्वारा' : 'e.g. Signed contract with Banquet manager'}
              className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-bg text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-planova-cream-300 dark:border-planova-dark-border">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsUploadModalOpen(false)}>
              {isHi ? 'रद्द करें' : 'Cancel'}
            </Button>
            <Button variant="primary" size="sm" type="submit" disabled={uploading}>
              {uploading ? (
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <span>{isHi ? 'अपलोड करें' : 'Upload Document'}</span>
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Preview Modal */}
      {previewDoc && (
        <Modal
          isOpen={!!previewDoc}
          onClose={() => setPreviewDoc(null)}
          title={previewDoc.name}
        >
          <div className="space-y-4">
            {previewDoc.fileType === 'application/pdf' ? (
              <iframe
                src={previewDoc.fileUrl}
                title={previewDoc.name}
                className="w-full h-96 rounded-xl border border-planova-cream-300"
              />
            ) : previewDoc.fileType.startsWith('image/') ? (
              <div className="max-h-96 overflow-auto flex items-center justify-center p-2 bg-black/5 rounded-xl">
                <img
                  src={previewDoc.fileUrl}
                  alt={previewDoc.name}
                  className="max-h-80 object-contain rounded-lg"
                />
              </div>
            ) : (
              <p className="text-center py-8 text-xs text-planova-brown/70">
                {isHi ? 'इस फ़ाइल का पूर्वावलोकन समर्थित नहीं है। कृपया डाउनलोड करें।' : 'Preview not supported. Please download the file.'}
              </p>
            )}

            <div className="flex justify-between items-center pt-3 border-t border-planova-cream-300 dark:border-planova-dark-border">
              <span className="text-xs text-planova-brown/60">
                {formatFileSize(previewDoc.fileSize)}
              </span>
              <a href={previewDoc.fileUrl} download={previewDoc.name}>
                <Button variant="primary" size="sm" className="text-xs flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5" />
                  <span>{isHi ? 'डाउनलोड करें' : 'Download'}</span>
                </Button>
              </a>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

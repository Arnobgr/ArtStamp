import { useState } from 'react';
import { Layout } from '../components/Layout';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { FileDropzone } from '../components/FileDropzone';
import { ConfigurationForm } from '../components/ConfigurationForm';
import { ProcessingState } from '../components/ProcessingState';
import { SuccessView } from '../components/SuccessView';

type WorkflowStep = 'upload' | 'configure' | 'processing' | 'success';

interface FormData {
  watermarkText: string;
  watermarkEnabled: boolean;
  watermarkPosition: string;
  watermarkOpacity: number;
  artistName: string;
  website: string;
  creatorConfirmation: boolean;
}

interface ProcessingResult {
  imageBase64: string;
  originalHash: string;
  timestampDate: string;
  proofKitZip: string;
  reverseSearchWarning: boolean;
}

export const Workspace = () => {
  const [step, setStep] = useState<WorkflowStep>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    watermarkText: '',
    watermarkEnabled: false,
    watermarkPosition: 'bottom-right',
    watermarkOpacity: 50,
    artistName: '',
    website: '',
    creatorConfirmation: false
  });
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    setStep('configure');
  };

  const handleCancelConfiguration = () => {
    setFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setStep('upload');
  };

  const handleReset = () => {
    setFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setResult(null);
    setFormData({
        watermarkText: '',
        watermarkEnabled: false,
        watermarkPosition: 'bottom-right',
        watermarkOpacity: 50,
        artistName: '',
        website: '',
        creatorConfirmation: false
    });
    setStep('upload');
  }

  const handleSubmit = async () => {
    if (!file) return;
    
    setStep('processing');
    setError(null);

    const apiFormData = new FormData();
    apiFormData.append('file', file);
    apiFormData.append('watermark_text', formData.watermarkText);
    apiFormData.append('watermark_enabled', formData.watermarkEnabled.toString());
    apiFormData.append('watermark_position', formData.watermarkPosition);
    apiFormData.append('watermark_opacity', formData.watermarkOpacity.toString());
    apiFormData.append('artist_name', formData.artistName);
    apiFormData.append('website', formData.website);
    apiFormData.append('creator_confirmation', formData.creatorConfirmation.toString());

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await fetch(`${apiUrl}/api/process-image`, {
        method: 'POST',
        body: apiFormData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'An unknown error occurred' }));
        throw new Error(errorData.detail || `Server error: ${response.status}`);
      }

      const data = await response.json();
      
      setResult({
        imageBase64: data.image_base64,
        originalHash: data.original_hash,
        timestampDate: data.timestamp_date,
        proofKitZip: data.proof_kit_zip,
        reverseSearchWarning: data.reverse_search_warning
      });
      
      setStep('success');
    } catch (err) {
      console.error('Processing failed:', err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.');
      setStep('upload');
      setFile(null);
      if (previewUrl) {
          URL.revokeObjectURL(previewUrl);
          setPreviewUrl(null);
      }
    }
  };

  return (
    <Layout>
      <div className="container py-8 px-4 md:px-6 max-w-6xl mx-auto min-h-[calc(100vh-3.5rem)] flex flex-col">
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <h1 className="text-3xl md:text-4xl font-display text-primary mb-2">
            Studio Workspace
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto font-light">
            Secure your creation with blockchain timestamping and visible protection.
          </p>
        </motion.div>

        {/* Main Content Area */}
        <div className="flex-1 w-full mx-auto relative">
          <AnimatePresence mode="wait">
            {step === 'upload' && (
              <motion.div
                key="upload"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-3xl mx-auto"
              >
                <FileDropzone 
                  onFileSelect={handleFileSelect}
                  maxSizeMB={10}
                  acceptedTypes={['image/jpeg', 'image/png']}
                  className="min-h-[400px] flex items-center justify-center"
                />
              </motion.div>
            )}

            {step === 'configure' && file && previewUrl && (
              <motion.div
                key="configure"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="w-full"
              >
                <ConfigurationForm
                    file={file}
                    previewUrl={previewUrl}
                    formData={formData}
                    setFormData={setFormData}
                    onCancel={handleCancelConfiguration}
                    onSubmit={handleSubmit}
                />
              </motion.div>
            )}

            {step === 'processing' && (
              <motion.div
                key="processing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full"
              >
                <ProcessingState />
              </motion.div>
            )}

            {step === 'success' && result && (
              <motion.div
                key="success"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full"
              >
                <SuccessView result={result} onReset={handleReset} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="mt-8 p-4 bg-destructive/5 border border-destructive/20 text-destructive rounded-xl max-w-lg mx-auto flex items-center gap-3 shadow-lg backdrop-blur-sm"
          >
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </motion.div>
        )}
      </div>
    </Layout>
  );
};

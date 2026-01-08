import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, XCircle, FileImage } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileDropzoneProps {
  onFileSelect: (file: File) => void;
  maxSizeMB?: number;
  acceptedTypes?: string[];
  className?: string;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  onFileSelect,
  maxSizeMB = 10,
  acceptedTypes = ['image/jpeg', 'image/png'],
  className
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    if (!acceptedTypes.includes(file.type)) {
      return `Invalid file type. Accepted: ${acceptedTypes.map(t => t.split('/')[1].toUpperCase()).join(', ')}`;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      return `File too large. Max size: ${maxSizeMB}MB`;
    }
    return null;
  };

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    setError(null);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      const validationError = validateFile(file);
      
      if (validationError) {
        setError(validationError);
      } else {
        onFileSelect(file);
      }
    }
  }, [maxSizeMB, acceptedTypes, onFileSelect]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    setError(null);
    
    if (files && files.length > 0) {
      const file = files[0];
      const validationError = validateFile(file);
      
      if (validationError) {
        setError(validationError);
      } else {
        onFileSelect(file);
      }
    }
    // Reset input so same file can be selected again if needed
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  }, [maxSizeMB, acceptedTypes, onFileSelect]);

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={cn("w-full relative group", className)}>
      <motion.div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={triggerFileInput}
        animate={{
          scale: isDragging ? 1.02 : 1,
          borderColor: isDragging || error ? 'var(--primary)' : 'rgba(var(--primary), 0.2)',
          backgroundColor: isDragging ? 'rgba(var(--primary), 0.05)' : 'rgba(var(--background), 0.5)',
        }}
        whileHover={{ scale: 1.01, backgroundColor: 'rgba(var(--primary), 0.02)' }}
        transition={{ duration: 0.2 }}
        className={cn(
          "relative cursor-pointer rounded-xl border-2 border-dashed p-12 text-center transition-all duration-300 backdrop-blur-sm",
          error ? "border-destructive/50 bg-destructive/5" : "border-primary/20 hover:border-primary/40"
        )}
      >
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept={acceptedTypes.join(',')}
          onChange={handleFileInput}
        />

        <div className="flex flex-col items-center justify-center space-y-4">
          <AnimatePresence mode="wait">
            {error ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="p-4 rounded-full bg-destructive/10 text-destructive mb-2"
              >
                <XCircle className="w-10 h-10" />
              </motion.div>
            ) : (
              <motion.div
                key="upload"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="p-4 rounded-full bg-primary/5 text-primary/60 mb-2 group-hover:bg-primary/10 group-hover:text-primary transition-colors duration-300"
              >
                {isDragging ? (
                    <FileImage className="w-10 h-10 animate-pulse" />
                ) : (
                    <Upload className="w-10 h-10" />
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-2">
            <h3 className={cn(
                "text-xl font-display font-medium transition-colors duration-300",
                error ? "text-destructive" : "text-foreground group-hover:text-primary"
            )}>
              {error ? "Upload Failed" : isDragging ? "Drop it here!" : "Upload your Artwork"}
            </h3>
            <p className={cn(
                "text-sm max-w-xs mx-auto transition-colors duration-300",
                error ? "text-destructive/80" : "text-muted-foreground"
            )}>
              {error ? error : (
                <>
                  Drag and drop your creation here, or click to browse.
                  <br />
                  <span className="text-xs opacity-70 block mt-1">
                    Supports JPG & PNG up to {maxSizeMB}MB
                  </span>
                </>
              )}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

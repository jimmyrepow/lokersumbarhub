'use client';

import { useState, useCallback, useRef, type DragEvent } from 'react';
import { UploadCloud } from 'lucide-react';
import { Button } from '@/components/studio-tools/ui/button';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/studio-tools/use-toast';

interface ImageUploaderProps {
  onUpload: (files: File[]) => void;
}

export function ImageUploader({ onUpload }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length !== files.length) {
        toast({
            variant: "destructive",
            title: "Tipe File Tidak Valid",
            description: "Hanya file gambar yang diterima. File yang bukan gambar diabaikan.",
        });
    }

    if (imageFiles.length > 0) {
        onUpload(imageFiles);
    }
  }, [onUpload, toast]);

  const onDragEnter = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);
  
  const onDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true); // Keep dragging over
  }, []);

  const onDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  }, [handleFileSelect]);

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={cn(
        'w-full p-8 border-2 border-dashed rounded-lg transition-colors duration-300 flex flex-col items-center justify-center text-center',
        isDragging ? 'border-accent bg-accent/10' : 'border-border bg-card'
      )}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple={false} // Only allow single file for trim tool
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFileSelect(e.target.files)}
      />
      <UploadCloud className="w-16 h-16 text-muted-foreground mb-4" />
      <p className="text-lg font-semibold mb-2">Seret & lepas gambar di sini</p>
      <p className="text-muted-foreground mb-4">atau</p>
      <Button onClick={onButtonClick}>Pilih Gambar</Button>
    </div>
  );
}

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Upload, X, Image } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFileSelect: (file: File | null) => void;
  selectedFile: File | null;
  disabled?: boolean;
}

export function FileUpload({ onFileSelect, selectedFile, disabled }: FileUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      // File size validation (50MB limit)
      if (file.size > 50 * 1024 * 1024) {
        alert('File size must be less than 50MB');
        return;
      }
      
      onFileSelect(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp']
    },
    multiple: false,
    disabled
  });

  const clearFile = () => {
    onFileSelect(null);
    setPreview(null);
  };

  if (selectedFile && preview) {
    return (
      <div className="upload-area rounded-lg p-4 text-center relative" data-testid="upload-preview">
        <img 
          src={preview} 
          alt="Uploaded preview" 
          className="max-w-full max-h-48 mx-auto rounded-lg" 
        />
        <p className="text-sm text-muted-foreground mt-2">{selectedFile.name}</p>
        <Button
          variant="destructive"
          size="sm"
          className="mt-2"
          onClick={clearFile}
          data-testid="button-remove-image"
        >
          <X className="w-4 h-4 mr-1" />
          Remove
        </Button>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={cn(
        "upload-area rounded-lg p-8 text-center cursor-pointer transition-all",
        isDragActive && "drag-over",
        disabled && "opacity-50 cursor-not-allowed"
      )}
      data-testid="upload-area"
    >
      <input {...getInputProps()} data-testid="input-file" />
      <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
      <p className="text-lg font-medium mb-2">
        {isDragActive ? "Drop image here..." : "Add Image"}
      </p>
      <p className="text-sm text-muted-foreground mb-4">Max 50MB</p>
      <Button
        variant="default"
        className="bg-primary text-primary-foreground hover:opacity-90"
        disabled={disabled}
        data-testid="button-choose-file"
      >
        Choose File
      </Button>
      {disabled && (
        <p className="text-xs text-muted-foreground mt-2">
          Not needed for Text to Image mode
        </p>
      )}
    </div>
  );
}

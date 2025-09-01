
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Upload, X, Image } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFileSelect: (files: File[]) => void;
  selectedFiles: File[];
  disabled?: boolean;
}

export function FileUpload({ onFileSelect, selectedFiles, disabled }: FileUploadProps) {
  const [previews, setPreviews] = useState<string[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    // Check if adding new files would exceed the limit
    if (selectedFiles.length + acceptedFiles.length > 9) {
      alert('You can only upload up to 9 images total');
      return;
    }

    // Validate file sizes
    const invalidFiles = acceptedFiles.filter(file => file.size > 50 * 1024 * 1024);
    if (invalidFiles.length > 0) {
      alert('Some files are larger than 50MB and will be skipped');
      acceptedFiles = acceptedFiles.filter(file => file.size <= 50 * 1024 * 1024);
    }

    if (acceptedFiles.length === 0) return;

    // Combine existing files with new files
    const newSelectedFiles = [...selectedFiles, ...acceptedFiles];
    onFileSelect(newSelectedFiles);

    // Create previews for new files
    const newPreviews = acceptedFiles.map(file => URL.createObjectURL(file));
    setPreviews(prev => [...prev, ...newPreviews]);
  }, [onFileSelect, selectedFiles]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp']
    },
    multiple: true,
    disabled
  });

  const removeFile = (indexToRemove: number) => {
    const newSelectedFiles = selectedFiles.filter((_, index) => index !== indexToRemove);
    const newPreviews = previews.filter((_, index) => index !== indexToRemove);
    
    onFileSelect(newSelectedFiles);
    setPreviews(newPreviews);
    
    // Clean up the removed preview URL
    if (previews[indexToRemove]) {
      URL.revokeObjectURL(previews[indexToRemove]);
    }
  };

  const clearAllFiles = () => {
    // Clean up all preview URLs
    previews.forEach(preview => URL.revokeObjectURL(preview));
    
    onFileSelect([]);
    setPreviews([]);
  };

  return (
    <div className="space-y-4">
      {/* Upload Area - Always visible */}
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
          {isDragActive ? "Drop images here..." : "Add Images"}
        </p>
        <p className="text-sm text-muted-foreground mb-4">
          Max 9 images, 50MB each ({selectedFiles.length}/9 selected)
        </p>
        <Button
          variant="default"
          className="bg-primary text-primary-foreground hover:opacity-90"
          disabled={disabled || selectedFiles.length >= 9}
          data-testid="button-choose-file"
        >
          {selectedFiles.length >= 9 ? "Limit Reached" : "Choose Files"}
        </Button>
        {disabled && (
          <p className="text-xs text-muted-foreground mt-2">
            Not needed for Text to Image mode
          </p>
        )}
      </div>

      {/* Preview Area */}
      {selectedFiles.length > 0 && (
        <div className="preview-area" data-testid="upload-preview">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-sm font-medium">Selected Images ({selectedFiles.length})</h4>
            <Button
              variant="outline"
              size="sm"
              onClick={clearAllFiles}
              data-testid="button-clear-all"
            >
              Clear All
            </Button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {selectedFiles.map((file, index) => (
              <div key={`${file.name}-${index}`} className="relative group">
                <div className="aspect-square rounded-lg overflow-hidden bg-secondary">
                  {previews[index] ? (
                    <img 
                      src={previews[index]} 
                      alt={`Preview ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Image className="w-8 h-8 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  className="absolute -top-2 -right-2 w-6 h-6 rounded-full p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => removeFile(index)}
                  data-testid={`button-remove-image-${index}`}
                >
                  <X className="w-3 h-3" />
                </Button>
                <p className="text-xs text-muted-foreground mt-1 truncate" title={file.name}>
                  {file.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

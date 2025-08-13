import React, { useState, useCallback } from 'react';
import imageCompression from 'browser-image-compression';
import download from 'js-file-download';
import { Upload, Download, Image as ImageIcon, Loader2, X, Check } from 'lucide-react';

interface ProcessedImage {
  id: string;
  originalFile: File;
  originalSize: number;
  compressedBlob: Blob;
  compressedSize: number;
  compressionRatio: number;
  previewUrl: string;
  status: 'processing' | 'completed' | 'error';
}

const ImageUploader: React.FC = () => {
  const [images, setImages] = useState<ProcessedImage[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const convertToWebP = async (file: File): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Erro ao converter para WebP'));
            }
          },
          'image/webp',
          0.8
        );
      };

      img.onerror = () => reject(new Error('Erro ao carregar imagem'));
      img.src = URL.createObjectURL(file);
    });
  };

  const processImage = async (file: File): Promise<ProcessedImage> => {
    const id = Math.random().toString(36).substr(2, 9);
    
    try {
      // Primeiro converte para WebP
      const webpBlob = await convertToWebP(file);
      
      // Depois comprime o WebP
      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
        fileType: 'image/webp',
      };

      const compressedFile = new File([webpBlob], file.name.replace(/\.[^/.]+$/, '.webp'), {
        type: 'image/webp',
      });

      const compressedBlob = await imageCompression(compressedFile, options);
      const previewUrl = URL.createObjectURL(compressedBlob);
      
      const compressionRatio = ((file.size - compressedBlob.size) / file.size) * 100;

      return {
        id,
        originalFile: file,
        originalSize: file.size,
        compressedBlob,
        compressedSize: compressedBlob.size,
        compressionRatio,
        previewUrl,
        status: 'completed',
      };
    } catch (error) {
      console.error('Erro ao processar imagem:', error);
      return {
        id,
        originalFile: file,
        originalSize: file.size,
        compressedBlob: new Blob(),
        compressedSize: 0,
        compressionRatio: 0,
        previewUrl: '',
        status: 'error',
      };
    }
  };

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const validFiles = Array.from(files).filter(file => 
      file.type.startsWith('image/') && file.type !== 'image/webp'
    );

    if (validFiles.length === 0) {
      alert('Por favor, selecione apenas arquivos de imagem válidos (exceto WebP).');
      return;
    }

    setIsProcessing(true);

    // Adiciona imagens com status de processamento
    const processingImages: ProcessedImage[] = validFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      originalFile: file,
      originalSize: file.size,
      compressedBlob: new Blob(),
      compressedSize: 0,
      compressionRatio: 0,
      previewUrl: URL.createObjectURL(file),
      status: 'processing' as const,
    }));

    setImages(prev => [...prev, ...processingImages]);

    // Processa as imagens uma por uma
    for (let i = 0; i < validFiles.length; i++) {
      try {
        const processedImage = await processImage(validFiles[i]);
        
        setImages(prev => prev.map(img => 
          img.id === processingImages[i].id ? processedImage : img
        ));
      } catch (error) {
        console.error('Erro ao processar imagem:', error);
        setImages(prev => prev.map(img => 
          img.id === processingImages[i].id 
            ? { ...img, status: 'error' as const }
            : img
        ));
      }
    }

    setIsProcessing(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFiles(files);
    }
  }, [handleFiles]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
    e.target.value = '';
  }, [handleFiles]);

  const downloadImage = (image: ProcessedImage) => {
    if (image.status === 'completed') {
      const fileName = image.originalFile.name.replace(/\.[^/.]+$/, '.webp');
      download(image.compressedBlob, fileName);
    }
  };

  const downloadAll = () => {
    const completedImages = images.filter(img => img.status === 'completed');
    completedImages.forEach(image => {
      setTimeout(() => downloadImage(image), 100);
    });
  };

  const removeImage = (id: string) => {
    setImages(prev => {
      const imageToRemove = prev.find(img => img.id === id);
      if (imageToRemove?.previewUrl) {
        URL.revokeObjectURL(imageToRemove.previewUrl);
      }
      return prev.filter(img => img.id !== id);
    });
  };

  const clearAll = () => {
    images.forEach(img => {
      if (img.previewUrl) {
        URL.revokeObjectURL(img.previewUrl);
      }
    });
    setImages([]);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const completedImages = images.filter(img => img.status === 'completed');
  const totalOriginalSize = images.reduce((acc, img) => acc + img.originalSize, 0);
  const totalCompressedSize = completedImages.reduce((acc, img) => acc + img.compressedSize, 0);
  const totalSavings = totalOriginalSize > 0 ? ((totalOriginalSize - totalCompressedSize) / totalOriginalSize) * 100 : 0;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Compressor de Imagens WebP
        </h1>
        <p className="text-gray-600">
          Converta suas imagens para WebP e comprima para reduzir o tamanho
        </p>
      </div>

      {/* Área de Upload */}
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          isDragging
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <div className="space-y-2">
          <p className="text-lg font-medium text-gray-900">
            Arraste e solte suas imagens aqui
          </p>
          <p className="text-sm text-gray-500">
            ou clique para selecionar arquivos
          </p>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileInput}
            className="hidden"
            id="file-upload"
          />
          <label
            htmlFor="file-upload"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
          >
            <ImageIcon className="mr-2 h-4 w-4" />
            Selecionar Imagens
          </label>
        </div>
      </div>

      {/* Estatísticas */}
      {images.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-sm text-gray-500">Total de Imagens</p>
              <p className="text-lg font-semibold">{images.length}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Tamanho Original</p>
              <p className="text-lg font-semibold">{formatFileSize(totalOriginalSize)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Tamanho Comprimido</p>
              <p className="text-lg font-semibold">{formatFileSize(totalCompressedSize)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Economia</p>
              <p className="text-lg font-semibold text-green-600">
                {totalSavings.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Ações Globais */}
      {images.length > 0 && (
        <div className="flex justify-between items-center">
          <button
            onClick={clearAll}
            className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700"
          >
            Limpar Tudo
          </button>
          {completedImages.length > 0 && (
            <button
              onClick={downloadAll}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
            >
              <Download className="mr-2 h-4 w-4" />
              Baixar Todas ({completedImages.length})
            </button>
          )}
        </div>
      )}

      {/* Lista de Imagens */}
      {images.length > 0 && (
        <div className="space-y-4">
          {images.map((image) => (
            <div
              key={image.id}
              className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm"
            >
              <div className="flex items-center space-x-4">
                {/* Preview da Imagem */}
                <div className="flex-shrink-0">
                  <img
                    src={image.previewUrl}
                    alt={image.originalFile.name}
                    className="h-16 w-16 object-cover rounded-lg"
                  />
                </div>

                {/* Informações da Imagem */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {image.originalFile.name}
                  </p>
                  <div className="mt-1 text-sm text-gray-500">
                    <span>{formatFileSize(image.originalSize)}</span>
                    {image.status === 'completed' && (
                      <>
                        <span className="mx-2">→</span>
                        <span className="text-green-600">
                          {formatFileSize(image.compressedSize)}
                        </span>
                        <span className="ml-2 text-green-600">
                          (-{image.compressionRatio.toFixed(1)}%)
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Status e Ações */}
                <div className="flex items-center space-x-2">
                  {image.status === 'processing' && (
                    <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />
                  )}
                  {image.status === 'completed' && (
                    <>
                      <Check className="h-5 w-5 text-green-500" />
                      <button
                        onClick={() => downloadImage(image)}
                        className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-blue-600 hover:text-blue-700"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                    </>
                  )}
                  {image.status === 'error' && (
                    <X className="h-5 w-5 text-red-500" />
                  )}
                  <button
                    onClick={() => removeImage(image.id)}
                    className="text-gray-400 hover:text-red-500"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isProcessing && (
        <div className="text-center py-4">
          <Loader2 className="mx-auto h-8 w-8 text-blue-500 animate-spin mb-2" />
          <p className="text-sm text-gray-600">Processando imagens...</p>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;

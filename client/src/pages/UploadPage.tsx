import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Upload, FileText, ArrowLeft, X, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageToggle } from '@/components/LanguageToggle';

export function UploadPage() {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const [files, setFiles] = React.useState<FileList | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadProgress, setUploadProgress] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);
  const [isDragOver, setIsDragOver] = React.useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    processFiles(selectedFiles);
  };

  const processFiles = (selectedFiles: FileList | null) => {
    if (selectedFiles && selectedFiles.length > 0) {
      // Check if all files are ZIP files
      const invalidFiles = Array.from(selectedFiles).filter(
        file => !file.type.includes('zip') && !file.name.endsWith('.zip')
      );
      
      if (invalidFiles.length > 0) {
        setError(`Please select only ZIP files. Invalid files: ${invalidFiles.map(f => f.name).join(', ')}`);
        return;
      }
      
      if (selectedFiles.length > 10) {
        setError('Maximum 10 files allowed');
        return;
      }
      
      setFiles(selectedFiles);
      setError(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    processFiles(e.dataTransfer.files);
  };

  const removeFile = (indexToRemove: number) => {
    if (!files) return;
    
    const fileArray = Array.from(files);
    fileArray.splice(indexToRemove, 1);
    
    // Create new FileList
    const dt = new DataTransfer();
    fileArray.forEach(file => dt.items.add(file));
    setFiles(dt.files.length > 0 ? dt.files : null);
  };

  const handleUpload = async () => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);
    setError(null);

    try {
      const formData = new FormData();
      Array.from(files).forEach(file => {
        formData.append('chatFiles', file);
      });
      
      // Add user's language preference to the request
      formData.append('language', language);

      const response = await fetch('/api/upload-chat', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Upload failed');
      }

      const result = await response.json();
      setUploadProgress(100);
      
      // Navigate to results page
      setTimeout(() => {
        navigate(`/results/${result.sessionId}`);
      }, 1000);

    } catch (err) {
      console.error('Upload error:', err);
      setError(err instanceof Error ? err.message : 'Upload failed');
      setIsUploading(false);
    }
  };

  React.useEffect(() => {
    if (isUploading && uploadProgress < 90) {
      const timer = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 300);
      return () => clearInterval(timer);
    }
  }, [isUploading, uploadProgress]);

  const totalSize = files ? Array.from(files).reduce((sum, file) => sum + file.size, 0) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-teal-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="inline-flex items-center text-purple-600 hover:text-purple-800 transition-colors">
            <ArrowLeft className="h-4 w-4 mr-2" />
            <span className="font-medium">{t('nav.home')}</span>
          </Link>
          <LanguageToggle />
        </div>

        {/* Main Upload Card */}
        <div className="max-w-2xl mx-auto">
          <Card className={`
            transition-all duration-300 shadow-xl border-2
            ${isDragOver ? 'border-purple-400 bg-purple-50' : 'border-gray-200 bg-white'}
            ${!isUploading ? 'hover:shadow-2xl hover:border-purple-300' : ''}
          `}>
            <CardHeader className="text-center pb-6 bg-gradient-to-r from-purple-50 to-teal-50 rounded-t-xl">
              <CardTitle className="text-2xl md:text-3xl flex items-center justify-center gap-3 text-gray-800 mb-2">
                <Upload className="h-7 w-7 text-purple-600" />
                {t('upload.title')}
              </CardTitle>
              <p className="text-gray-600 text-sm md:text-base max-w-lg mx-auto leading-relaxed">
                {t('upload.subtitle')}
              </p>
            </CardHeader>
            
            <CardContent className="p-8 space-y-6">
              {!isUploading ? (
                <>
                  {/* Drag & Drop Zone */}
                  <div 
                    className={`
                      relative border-2 border-dashed rounded-xl p-8 md:p-12 text-center transition-all duration-300
                      ${isDragOver 
                        ? 'border-purple-400 bg-purple-50' 
                        : 'border-gray-300 bg-gray-50 hover:border-purple-300 hover:bg-purple-25'
                      }
                    `}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <div className="space-y-4">
                      <div className="mx-auto w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-purple-100 to-teal-100 rounded-full flex items-center justify-center">
                        <FileText className="h-10 w-10 md:h-12 md:w-12 text-purple-500" />
                      </div>
                      
                      <div className="space-y-2">
                        <p className="text-lg md:text-xl font-semibold text-gray-800">
                          Drop your ZIP files here
                        </p>
                        <p className="text-sm text-gray-600">
                          or click to browse
                        </p>
                      </div>

                      <div className="pt-4">
                        <Input
                          type="file"
                          accept=".zip"
                          multiple
                          onChange={handleFileSelect}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <Button 
                          variant="outline" 
                          className="bg-white hover:bg-gray-50 border-purple-200 text-purple-700 font-medium px-6 py-2"
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Choose Files
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Selected Files Display */}
                  {files && files.length > 0 && (
                    <div className="space-y-4">
                      <div className="text-center p-4 bg-green-50 rounded-xl border border-green-200">
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                          <p className="font-semibold text-green-800">
                            {files.length} file{files.length > 1 ? 's' : ''} selected
                          </p>
                        </div>
                        <p className="text-sm text-green-700">
                          Total size: {(totalSize / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      
                      <div className="max-h-48 overflow-y-auto space-y-2 bg-gray-50 rounded-lg p-4">
                        {Array.from(files).map((file, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200 shadow-sm">
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <FileText className="h-5 w-5 text-purple-500 flex-shrink-0" />
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-gray-800 truncate">
                                  {file.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {(file.size / 1024 / 1024).toFixed(1)} MB
                                </p>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeFile(index)}
                              className="p-2 h-8 w-8 hover:bg-red-100 text-red-500"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Error Display */}
                  {error && (
                    <div className="text-center p-4 bg-red-50 rounded-xl border border-red-200">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <AlertCircle className="h-5 w-5 text-red-600" />
                        <p className="font-semibold text-red-800">Upload Error</p>
                      </div>
                      <p className="text-sm text-red-700">{error}</p>
                    </div>
                  )}

                  {/* Upload Button */}
                  <Button 
                    onClick={handleUpload}
                    disabled={!files || files.length === 0}
                    className="w-full bg-gradient-to-r from-purple-600 to-teal-600 hover:from-purple-700 hover:to-teal-700 text-white font-semibold py-4 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                    size="lg"
                  >
                    <Sparkles className="h-5 w-5 mr-2" />
                    {t('upload.cta')}{files && files.length > 1 ? ` (${files.length} files)` : ''}
                  </Button>
                </>
              ) : (
                /* Uploading State */
                <div className="text-center space-y-6 py-8">
                  <div className="mx-auto w-24 h-24 bg-gradient-to-br from-purple-100 to-teal-100 rounded-full flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-purple-600"></div>
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold text-gray-800">
                      {t('upload.analyzing')}
                    </h3>
                    <Progress value={uploadProgress} className="w-full h-3 bg-gray-200" />
                    <p className="text-sm text-gray-700 font-medium">{uploadProgress}% complete</p>
                  </div>
                  
                  <div className="text-sm text-gray-600 space-y-2 max-w-sm mx-auto">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                      <span>🔍 Parsing messages...</span>
                    </div>
                    {files && files.length > 1 && (
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-2 h-2 bg-teal-500 rounded-full animate-pulse"></div>
                        <span>🔗 Merging chat data...</span>
                      </div>
                    )}
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                      <span>📊 Analyzing patterns...</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span>🎉 Generating insights...</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* How-to Guide */}
          <Card className="mt-8 bg-white shadow-lg border border-gray-200">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-purple-600" />
                {t('upload.howto.title')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3 text-sm text-gray-700">
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center text-xs font-bold">1</span>
                  <span>{t('upload.howto.step1')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center text-xs font-bold">2</span>
                  <span>{t('upload.howto.step2')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center text-xs font-bold">3</span>
                  <span>{t('upload.howto.step3')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center text-xs font-bold">4</span>
                  <span>{t('upload.howto.step4')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center text-xs font-bold">5</span>
                  <span>{t('upload.howto.step5')}</span>
                </li>
              </ol>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

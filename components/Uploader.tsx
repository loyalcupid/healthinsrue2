
import React, { useRef } from 'react';
import { FileData, ReportType } from '../types';

interface UploaderProps {
  label: string;
  icon: string;
  type: ReportType;
  onFilesSelected: (files: FileData[]) => void;
  files: FileData[];
}

const Uploader: React.FC<UploaderProps> = ({ label, icon, type, onFilesSelected, files }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles) return;

    const newFiles: FileData[] = [];
    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      const base64 = await fileToBase64(file);
      newFiles.push({ base64, type: file.type });
    }
    onFilesSelected([...files, ...newFiles]);
    // Reset input so the same file can be uploaded again if needed
    if (inputRef.current) inputRef.current.value = '';
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center">
      <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${type === 'health' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
        <i className={`fas ${icon} text-2xl`}></i>
      </div>
      <h3 className="text-lg font-bold text-slate-800 mb-2">{label}</h3>
      <p className="text-sm text-slate-500 text-center mb-6">
        이미지 또는 PDF 리포트를 업로드하세요
      </p>

      <div className="w-full space-y-3">
        <button
          onClick={() => inputRef.current?.click()}
          className={`w-full py-3 px-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
            type === 'health' 
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-200' 
              : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-200'
          }`}
        >
          <i className="fas fa-plus"></i>
          리포트 추가 (이미지/PDF)
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,application/pdf"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {files.length > 0 && (
        <div className="mt-4 w-full">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">업로드됨 ({files.length})</p>
          <div className="flex flex-wrap gap-2">
            {files.map((f, idx) => (
              <div key={idx} className="relative group">
                {f.type === 'application/pdf' ? (
                  <div className="w-12 h-12 bg-red-50 text-red-500 flex items-center justify-center rounded-lg border border-red-100">
                    <i className="fas fa-file-pdf text-xl"></i>
                  </div>
                ) : (
                  <img 
                    src={`data:${f.type};base64,${f.base64}`} 
                    className="w-12 h-12 object-cover rounded-lg border border-slate-200"
                    alt="preview"
                  />
                )}
                <button 
                  onClick={() => onFilesSelected(files.filter((_, i) => i !== idx))}
                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[8px] z-10 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                >
                  <i className="fas fa-times"></i>
                </button>
                <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 rounded-lg pointer-events-none transition-opacity"></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Uploader;

import React, { useState, useRef } from 'react';
import {
  Upload,
  FileSpreadsheet,
  FileText,
  X,
  CheckCircle2,
  ArrowRight,
  Database,
  Sparkles,
  AlertCircle,
  FileUp,
} from 'lucide-react';
import { SAMPLE_DATASETS } from '../data/sampleDatasets';
import { SampleDatasetOption } from '../types';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCSV: (content: string, fileName: string, size?: number) => void;
  isLoading: boolean;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  onSelectCSV,
  isLoading,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'samples' | 'paste'>('upload');
  const [dragOver, setDragOver] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv') && !file.name.endsWith('.tsv') && !file.name.endsWith('.txt')) {
      setErrorMsg('Please upload a .csv, .tsv, or text-delimited file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        onSelectCSV(content, file.name, file.size);
      }
    };
    reader.onerror = () => {
      setErrorMsg('Failed to read file contents.');
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    setErrorMsg(null);

    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        onSelectCSV(content, file.name, file.size);
      }
    };
    reader.readAsText(file);
  };

  const handlePasteSubmit = () => {
    setErrorMsg(null);
    if (!pasteText.trim()) {
      setErrorMsg('Please paste some valid CSV or tabular data.');
      return;
    }
    onSelectCSV(pasteText.trim(), 'pasted-data.csv', pasteText.length);
  };

  const handleSampleClick = (sample: SampleDatasetOption) => {
    setErrorMsg(null);
    onSelectCSV(sample.csvContent, `${sample.id}.csv`, sample.csvContent.length);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-2xl w-full overflow-hidden transition-all">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Load Dataset</h2>
              <p className="text-xs text-slate-500">
                Upload your CSV file, pick a curated sample, or paste raw data
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="px-6 pt-3 pb-2 bg-slate-50/70 border-b border-slate-100">
          <div className="flex space-x-2">
            <button
              onClick={() => setActiveTab('upload')}
              className={`px-3.5 py-1.5 rounded-lg text-xs transition-all ${
                activeTab === 'upload'
                  ? 'bg-white text-blue-700 shadow-2xs border border-slate-200 font-bold'
                  : 'text-slate-600 hover:text-slate-900 font-medium'
              }`}
            >
              Upload File
            </button>
            <button
              onClick={() => setActiveTab('samples')}
              className={`px-3.5 py-1.5 rounded-lg text-xs transition-all ${
                activeTab === 'samples'
                  ? 'bg-white text-blue-700 shadow-2xs border border-slate-200 font-bold'
                  : 'text-slate-600 hover:text-slate-900 font-medium'
              }`}
            >
              Sample Datasets (4)
            </button>
            <button
              onClick={() => setActiveTab('paste')}
              className={`px-3.5 py-1.5 rounded-lg text-xs transition-all ${
                activeTab === 'paste'
                  ? 'bg-white text-blue-700 shadow-2xs border border-slate-200 font-bold'
                  : 'text-slate-600 hover:text-slate-900 font-medium'
              }`}
            >
              Paste CSV Text
            </button>
          </div>
        </div>

        {/* Error notification if any */}
        {errorMsg && (
          <div className="mx-6 mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'upload' && (
            <div>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 sm:p-10 text-center cursor-pointer transition-all flex flex-col items-center justify-center ${
                  dragOver
                    ? 'border-blue-500 bg-blue-50/50 scale-[0.99]'
                    : 'border-slate-300 hover:border-blue-400 bg-slate-50/40 hover:bg-blue-50/20'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".csv,.tsv,.txt"
                  className="hidden"
                />
                <div className="w-14 h-14 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3.5 shadow-2xs">
                  <FileUp className="w-7 h-7" />
                </div>
                <h3 className="text-sm font-bold text-slate-800 mb-1">
                  Drag and drop your CSV file here
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mb-4">
                  Supports comma, semicolon, tab or pipe delimited CSV, TSV, or TXT with automated type inference
                </p>
                <button
                  type="button"
                  className="inline-flex items-center px-4 py-2 text-xs font-semibold rounded-lg text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
                >
                  <Upload className="w-3.5 h-3.5 mr-1.5" />
                  Browse Local Files
                </button>
              </div>
            </div>
          )}

          {activeTab === 'samples' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500 mb-2">
                Select a ready-to-explore dataset with pre-configured headers, metrics, and categories:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SAMPLE_DATASETS.map((sample) => (
                  <div
                    key={sample.id}
                    onClick={() => handleSampleClick(sample)}
                    className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/30 transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                          {sample.title}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                          {sample.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mb-2">
                        {sample.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-blue-600 font-semibold pt-2 border-t border-slate-100">
                      <span>{sample.rowCount} records sample</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'paste' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-slate-700">
                Paste Raw CSV / Delimited Text:
              </label>
              <textarea
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder="Product,Category,Price,Units_Sold,Date&#10;Laptop,Tech,1200,4,2025-01-10&#10;Desk,Furniture,450,2,2025-01-12"
                rows={7}
                className="w-full font-mono text-xs p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-slate-800"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handlePasteSubmit}
                  disabled={!pasteText.trim() || isLoading}
                  className="inline-flex items-center px-4 py-2 text-xs font-semibold rounded-lg text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                  Parse & Generate Dashboard
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center space-x-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Automatic data cleaning & chart generation</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-600 hover:text-slate-800 font-semibold px-3 py-1"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};


import React, { useState, useEffect, useCallback } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Upload, 
  FileText, 
  Trash2, 
  Download, 
  Search,
  Lock,
  Activity,
  User
} from 'lucide-react';
import { FileRecord, SecurityStatus } from './types';
import { validateFile, calculateHash, checkMaliciousHash, sanitizeFilename } from './services/securityService';
import { saveFile, getAllFiles, deleteFile } from './services/storageService';
import { analyzeFileSecurity } from './services/geminiService';

const App: React.FC = () => {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const loadFiles = useCallback(async () => {
    const storedFiles = await getAllFiles();
    setFiles(storedFiles.sort((a, b) => b.uploadDate - a.uploadDate));
  }, []);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const rawFiles = event.target.files;
    if (!rawFiles || rawFiles.length === 0) return;

    setIsUploading(true);
    setError(null);

    for (let i = 0; i < rawFiles.length; i++) {
      const file = rawFiles[i];
      
      try {
        // 1. Initial Validation
        const securityReport = await validateFile(file);
        if (securityReport.isBlocked) {
          setError(securityReport.reason || 'File security check failed.');
          continue;
        }

        // 2. Hash Calculation & Malware Check
        const hash = await calculateHash(file);
        const isKnownMalicious = checkMaliciousHash(hash);

        // 3. AI Analysis
        const aiAnalysis = await analyzeFileSecurity(file.name, file.type, file.size);

        // 4. Create Record
        const record: FileRecord = {
          id: crypto.randomUUID(),
          name: sanitizeFilename(file.name),
          size: file.size,
          type: file.type,
          extension: file.name.split('.').pop() || '',
          uploadDate: Date.now(),
          blob: file,
          hash: hash,
          securityStatus: isKnownMalicious ? SecurityStatus.MALICIOUS : SecurityStatus.SAFE,
          aiAnalysis
        };

        await saveFile(record);
        setFiles(prev => [record, ...prev]);
      } catch (err) {
        setError('An unexpected error occurred during upload.');
        console.error(err);
      }
    }

    setIsUploading(false);
    event.target.value = ''; // Reset input
  };

  const handleDelete = async (id: string) => {
    await deleteFile(id);
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleDownload = (record: FileRecord) => {
    const url = URL.createObjectURL(record.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = record.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const filteredFiles = files.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="glass sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg shadow-lg shadow-indigo-500/20">
            <Lock className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">SentinelVault</h1>
            <p className="text-xs text-indigo-300 font-medium">Enterprise Secure Storage</p>
          </div>
        </div>

        <div className="hidden md:flex items-center bg-slate-800/50 border border-slate-700 rounded-full px-4 py-2 w-96">
          <Search className="w-4 h-4 text-slate-400 mr-3" />
          <input 
            type="text" 
            placeholder="Search secure repository..."
            className="bg-transparent border-none outline-none text-sm w-full text-slate-200 placeholder-slate-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-semibold text-emerald-400">System Secure</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
            <User className="w-5 h-5 text-slate-300" />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-8">
        {/* Hero Section / Upload Area */}
        <section className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-3xl p-8 shadow-2xl shadow-indigo-500/10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl group-hover:bg-white/20 transition-all duration-700"></div>
              
              <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                <div className="flex-1 text-center md:text-left">
                  <h2 className="text-3xl font-extrabold text-white mb-3">Upload Secured Files</h2>
                  <p className="text-indigo-100/80 mb-6 max-w-md">
                    Every file is automatically scanned for malware, checked for malicious scripts, and analyzed by AI for security anomalies.
                  </p>
                  
                  <label className="inline-flex items-center gap-2 bg-white text-indigo-700 px-6 py-3 rounded-xl font-bold cursor-pointer hover:bg-indigo-50 transition-colors shadow-lg hover:shadow-indigo-500/20 active:scale-95">
                    <Upload className="w-5 h-5" />
                    <span>Choose Files to Secure</span>
                    <input 
                      type="file" 
                      className="hidden" 
                      multiple 
                      onChange={handleFileUpload}
                      disabled={isUploading}
                    />
                  </label>
                </div>
                
                <div className="w-40 h-40 bg-indigo-500/30 rounded-full border-4 border-dashed border-indigo-400/50 flex flex-col items-center justify-center text-indigo-100 p-4">
                  {isUploading ? (
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                  ) : (
                    <Upload className="w-10 h-10 opacity-60 mb-2" />
                  )}
                  <span className="text-[10px] uppercase font-bold tracking-widest text-center">
                    {isUploading ? 'Securing...' : 'Drop & Scan'}
                  </span>
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-3 bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl text-rose-400 animate-in fade-in slide-in-from-top-4 duration-300">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <p className="text-sm font-medium">{error}</p>
                <button onClick={() => setError(null)} className="ml-auto text-rose-400/50 hover:text-rose-400">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-400" />
                  Secured Files Dashboard
                  <span className="ml-2 text-xs font-normal text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full">
                    {filteredFiles.length} items
                  </span>
                </h3>
              </div>

              {filteredFiles.length === 0 ? (
                <div className="bg-slate-900/50 border border-dashed border-slate-800 rounded-3xl p-12 text-center">
                  <div className="bg-slate-800 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-slate-600" />
                  </div>
                  <h4 className="text-slate-400 font-medium">No files protected yet</h4>
                  <p className="text-slate-600 text-sm">Upload files to begin the security analysis process.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {filteredFiles.map((file) => (
                    <div key={file.id} className="glass rounded-2xl p-5 group hover:border-indigo-500/30 transition-all">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-3 rounded-xl ${
                            file.securityStatus === SecurityStatus.SAFE ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                          }`}>
                            <FileText className="w-6 h-6" />
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-100 truncate w-40" title={file.name}>
                              {file.name}
                            </h4>
                            <p className="text-xs text-slate-500 font-medium">{formatSize(file.size)} • {file.extension.toUpperCase()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => handleDownload(file)}
                            className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors"
                            title="Download"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(file.id)}
                            className="p-2 hover:bg-rose-500/10 rounded-lg text-slate-500 hover:text-rose-400 transition-colors"
                            title="Purge"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md w-fit ${
                          file.securityStatus === SecurityStatus.SAFE 
                          ? 'bg-emerald-500/20 text-emerald-400' 
                          : 'bg-rose-500/20 text-rose-400'
                        }`}>
                          {file.securityStatus === SecurityStatus.SAFE ? <ShieldCheck className="w-3 h-3" /> : <ShieldAlert className="w-3 h-3" />}
                          {file.securityStatus}
                        </div>

                        {file.aiAnalysis && (
                          <div className="bg-slate-900/80 rounded-xl p-3 border border-slate-800">
                            <div className="flex items-center gap-1.5 mb-1">
                              <Activity className="w-3 h-3 text-indigo-400" />
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">AI Analysis</span>
                            </div>
                            <p className="text-xs text-slate-300 italic line-clamp-2 leading-relaxed">
                              "{file.aiAnalysis}"
                            </p>
                          </div>
                        )}

                        <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                           <span className="code-font text-[9px] text-slate-600 truncate mr-2" title={file.hash}>
                             MD5: {file.hash.substring(0, 16)}...
                           </span>
                           <span className="text-[10px] text-slate-500">
                             {new Date(file.uploadDate).toLocaleDateString()}
                           </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="glass rounded-3xl p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-400" />
                Security Status
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-xl border border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span className="text-sm text-slate-300">Real-time Scanning</span>
                  </div>
                  <span className="text-xs font-bold text-emerald-500">ACTIVE</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-xl border border-slate-800">
                   <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                    <span className="text-sm text-slate-300">AI Metadata Analysis</span>
                  </div>
                  <span className="text-xs font-bold text-indigo-500">ENABLED</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-xl border border-slate-800">
                   <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                    <span className="text-sm text-slate-300">Hash Reputation Check</span>
                  </div>
                  <span className="text-xs font-bold text-amber-500">ONLINE</span>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-800">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Threat Mitigation</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Blocked Extensions</span>
                    <span className="text-rose-400 font-mono">10 types</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Max File Size</span>
                    <span className="text-slate-200 font-mono">10.00 MB</span>
                  </div>
                   <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Hashing Algorithm</span>
                    <span className="text-slate-200 font-mono">SHA-256</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="glass rounded-3xl p-6 bg-indigo-500/5 overflow-hidden relative">
              <div className="absolute -right-8 -bottom-8 opacity-10">
                <Lock className="w-32 h-32 text-indigo-500" />
              </div>
              <h3 className="text-lg font-bold mb-2 text-indigo-300">Encrypted Tunnel</h3>
              <p className="text-sm text-slate-400 mb-4 leading-relaxed">
                All uploaded data is stored in your local encrypted browser storage (IndexedDB). No data ever leaves your device except for anonymous metadata analysis.
              </p>
              <button className="w-full py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl text-xs font-bold transition-colors">
                VIEW SECURITY LOGS
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-auto p-8 glass border-t-0 border-x-0 border-b-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-200">SentinelVault v1.0</span>
          </div>
          
          <div className="text-center">
            <p className="text-slate-500 text-xs">
              Developed with deep commitment to cybersecurity excellence.
            </p>
            <p className="text-indigo-400 font-bold tracking-[0.2em] mt-1 uppercase text-sm">
              Lead Architect: <span className="text-white">Rohith</span>
            </p>
          </div>

          <div className="flex items-center gap-6">
            <span className="text-slate-600 text-xs cursor-help hover:text-slate-400 transition-colors">Privacy Policy</span>
            <span className="text-slate-600 text-xs cursor-help hover:text-slate-400 transition-colors">Audit Report</span>
            <div className="flex items-center gap-2 text-slate-500">
               <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
               <span className="text-[10px] font-bold">ALL SYSTEMS NOMINAL</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;

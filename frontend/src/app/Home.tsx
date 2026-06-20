import { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate, Link } from "react-router";
import { RotateCcw, Upload, FileSpreadsheet, AlertCircle, CheckCircle2, ArrowRight, Database, Loader2, CloudUpload } from "lucide-react";
import { uploadFiles, getPipelineStatus } from "../app/utils/api";

const ACCEPTED = [".xlsx", ".csv"];

function accepts(file: File) {
  return file.name.endsWith(".xlsx") || file.name.endsWith(".csv");
}

interface UploadedFile {
  file: File;
  id: string;
  valid: boolean;
}

export default function Home() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const [hasInvalid, setHasInvalid] = useState(false);

  const addFiles = useCallback((incoming: FileList | File[]) => {
    const arr = Array.from(incoming);
    const mapped: UploadedFile[] = arr.map((f) => ({
      file: f,
      id: `${f.name}-${f.size}-${Date.now()}-${Math.random()}`,
      valid: accepts(f),
    }));
    setFiles((prev) => {
      const combined = [...prev, ...mapped];
      setHasInvalid(combined.some((f) => !f.valid));
      return combined;
    });
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) addFiles(e.target.files);
    e.target.value = "";
  };

  const reset = () => {
    setFiles([]);
    setHasInvalid(false);
  };

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const next = prev.filter((f) => f.id !== id);
      setHasInvalid(next.some((f) => !f.valid));
      return next;
    });
  };

  const validFiles = files.filter((f) => f.valid);
  const canProceed = validFiles.length > 0 && !hasInvalid;

  // ── Upload state ──
  const [uploadPhase, setUploadPhase] = useState<"idle" | "uploading" | "processing" | "done" | "error">("idle");
  const [uploadError, setUploadError] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const uploadPollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleAnalyse = useCallback(async () => {
    if (!canProceed) return;
    setUploadPhase("uploading");
    setUploadError("");
    setUploadProgress(0);
    try {
      setUploadProgress(30);
      await uploadFiles(validFiles.map((f) => f.file));
      setUploadPhase("processing");
      setUploadProgress(60);

      uploadPollRef.current = setInterval(async () => {
        try {
          const status = await getPipelineStatus();
          if (!status.running && status.completed_at) {
            setUploadProgress(100);
            setUploadPhase("done");
            if (uploadPollRef.current) clearInterval(uploadPollRef.current);
            setTimeout(() => navigate("/dashboard?from_upload=true"), 1000);
          }
        } catch {
          // keep polling
        }
      }, 3000);

      setTimeout(() => {
        if (uploadPollRef.current) clearInterval(uploadPollRef.current);
        if (uploadPhase !== "done") {
          navigate("/dashboard?from_upload=true");
        }
      }, 120000);
    } catch (err: any) {
      setUploadPhase("error");
      setUploadError(err?.message || "Upload failed");
    }
  }, [canProceed, validFiles, navigate, uploadPhase]);

  useEffect(() => {
    return () => {
      if (uploadPollRef.current) clearInterval(uploadPollRef.current);
    };
  }, []);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Top bar */}
      <header className="border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-8 py-5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <div className="w-7 h-7 bg-classy-gradient rounded flex items-center justify-center">
              <div className="w-3 h-3 border border-white rounded-sm" />
            </div>
            <span className="text-slate-900 text-sm tracking-wide font-semibold">InsightX</span>
          </Link>
          <span className="text-xs text-slate-400 tracking-widest uppercase">B.Tech CSE</span>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-8 py-16">
        {/* Hero text */}
        <div className="mb-14">
          <p className="text-xs uppercase tracking-widest text-slate-400 mb-3">Data Upload</p>
          <h1 className="text-5xl text-slate-900 mb-4 leading-tight">
            Upload student data<br />to generate insights.
          </h1>
          <p className="text-slate-500 text-base max-w-lg">
            Provide your institution's student performance data and we'll analyse ROI, market alignment, DSA proficiency, and platform engagement automatically.
          </p>
        </div>

        {/* ── Upload Zone ── */}
        <div className="mb-14">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={[
              "relative rounded-2xl border-2 border-dashed transition-all duration-200 overflow-hidden",
              dragging
                ? "border-slate-900 bg-slate-50 scale-[1.005]"
                : files.length > 0
                ? "border-slate-300 bg-white"
                : "border-slate-200 bg-slate-50 hover:border-slate-400 hover:bg-white",
            ].join(" ")}
          >
            {/* Inner content */}
            <div className="px-10 pt-10 pb-4">
              {files.length === 0 ? (
                /* Empty state */
                <div className="flex flex-col items-center py-10 select-none">
                  {/* Stacked file icon — creative take on the reference */}
                  <div className="relative mb-6 w-16 h-16">
                    {/* Shadow card */}
                    <div className="absolute top-2 left-2 w-12 h-14 rounded-lg border border-slate-200 bg-white rotate-6" />
                    {/* Mid card */}
                    <div className="absolute top-1 left-1 w-12 h-14 rounded-lg border border-slate-300 bg-slate-50 rotate-3" />
                    {/* Front card */}
                    <div className="absolute top-0 left-0 w-12 h-14 rounded-lg border-2 border-teal-500 bg-white flex items-center justify-center">
                      <FileSpreadsheet className="w-5 h-5 text-teal-600" />
                    </div>
                  </div>

                  <p className="text-xl text-slate-900 mb-1">Drop your files here</p>
                  <p className="text-sm text-slate-400 mb-6">Drag & drop or use the button below</p>

                  {/* Accepted formats notice — always visible */}
                  <p className="text-xs text-slate-400">
                    ★ Accepted file formats:{" "}
                    <span className={hasInvalid ? "text-red-500 font-semibold" : "text-slate-600 font-medium"}>
                      .xlsx
                    </span>{" "}
                    and{" "}
                    <span className={hasInvalid ? "text-red-500 font-semibold" : "text-slate-600 font-medium"}>
                      .csv
                    </span>
                  </p>
                </div>
              ) : (
                /* Files list */
                <div className="space-y-2 py-2 min-h-[80px]">
                  {files.map((f) => (
                    <div
                      key={f.id}
                      className={[
                        "flex items-center gap-3 px-4 py-3 rounded-xl border transition-colors",
                        f.valid
                          ? "border-slate-100 bg-slate-50"
                          : "border-red-100 bg-red-50",
                      ].join(" ")}
                    >
                      <div className={[
                        "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                        f.valid ? "bg-classy-gradient" : "bg-red-500",
                      ].join(" ")}>
                        {f.valid
                          ? <FileSpreadsheet className="w-4 h-4 text-white" />
                          : <AlertCircle className="w-4 h-4 text-white" />
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={["text-sm truncate", f.valid ? "text-slate-900" : "text-red-700"].join(" ")}>
                          {f.file.name}
                        </p>
                        {!f.valid && (
                          <p className="text-xs text-red-500 mt-0.5">
                            Invalid format — only{" "}
                            <span className="font-semibold text-red-600">.xlsx</span> and{" "}
                            <span className="font-semibold text-red-600">.csv</span> are accepted
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {f.valid && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                        <button
                          onClick={() => removeFile(f.id)}
                          className="text-slate-300 hover:text-slate-600 text-lg leading-none transition-colors"
                          aria-label="Remove file"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Accepted formats notice — persistent below files list */}
                  <p className={["text-xs pt-1 pb-2", hasInvalid ? "text-slate-500" : "text-slate-400"].join(" ")}>
                    ★ Accepted file formats:{" "}
                    <span className={hasInvalid ? "text-red-500 font-semibold" : "text-slate-500 font-medium"}>
                      .xlsx
                    </span>{" "}
                    and{" "}
                    <span className={hasInvalid ? "text-red-500 font-semibold" : "text-slate-500 font-medium"}>
                      .csv
                    </span>
                  </p>
                </div>
              )}
            </div>

            {/* ── Bottom action bar ── */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-white">
              {/* Left: Upload from PC */}
              <button
                onClick={() => inputRef.current?.click()}
                className="flex items-center gap-2 text-sm text-teal-600 border border-teal-500 rounded-lg px-4 py-2 hover:bg-classy-gradient hover:text-white hover:border-transparent transition-all duration-150 font-medium cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Upload from PC
              </button>

              {/* Right: Reset */}
              <button
                onClick={reset}
                disabled={files.length === 0}
                className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors px-2 py-2"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            </div>

            {/* Hidden input */}
            <input
              ref={inputRef}
              type="file"
              multiple
              accept=".xlsx,.csv"
              className="hidden"
              onChange={handleInputChange}
            />

            {/* Drag overlay */}
            {dragging && (
              <div className="absolute inset-0 bg-teal-500/5 flex items-center justify-center rounded-2xl pointer-events-none">
                <p className="text-teal-600 text-lg font-medium">Release to upload</p>
              </div>
            )}
          </div>

          {/* Error banner */}
          {hasInvalid && (
            <div className="mt-3 flex items-start gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-100">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">
                Some files were rejected. Only{" "}
                <span className="font-semibold text-red-600">.xlsx</span> and{" "}
                <span className="font-semibold text-red-600">.csv</span> files are supported.
                Remove the invalid files or reset and try again.
              </p>
            </div>
          )}
        </div>

        {/* ── Requirements ── */}
        <div className="mb-16">
          <div className="flex items-baseline gap-3 mb-6">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Requirements</h2>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex gap-4 p-5 rounded-xl border border-slate-100 bg-slate-50 hover:border-slate-200 transition-colors">
              <div className="w-8 h-8 rounded-full bg-classy-gradient text-white flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">
                1
              </div>
              <div>
                <p className="text-slate-900 font-semibold mb-1">Student Platform Profiles</p>
                <p className="text-sm text-slate-500 leading-relaxed">
                  The provided data must include the <span className="text-slate-800 font-medium">LeetCode</span> and{" "}
                  <span className="text-slate-800 font-medium">GitHub profile URLs</span> of each student for platform engagement analysis.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-5 rounded-xl border border-slate-100 bg-slate-50 hover:border-slate-200 transition-colors">
              <div className="w-8 h-8 rounded-full bg-classy-gradient text-white flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">
                2
              </div>
              <div>
                <p className="text-slate-900 font-semibold mb-1">Technical Subject Marks</p>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Marks for <span className="text-slate-800 font-medium">technical subjects</span> must be present in the uploaded data to compute accurate ROI and market alignment scores.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── CTA row ── */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-100">
          {/* Load mock data */}
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-sm text-slate-500 hover:text-teal-600 border border-slate-200 hover:border-teal-300 rounded-xl px-5 py-3 transition-all group cursor-pointer"
          >
            <Database className="w-4 h-4 group-hover:text-teal-600 transition-colors" />
            <span>Load mock data</span>
            <span className="text-xs text-slate-400 ml-1">(skip upload)</span>
          </button>

          {/* Analyse Data */}
          <button
            onClick={handleAnalyse}
            disabled={!canProceed || uploadPhase === "uploading" || uploadPhase === "processing"}
            className={[
              "flex items-center gap-2 px-7 py-3 rounded-xl text-sm font-semibold transition-all duration-150 cursor-pointer",
              canProceed && uploadPhase === "idle"
                ? "bg-classy-gradient hover-bg-classy-gradient text-white shadow-md hover:shadow-lg"
                : "bg-slate-100 text-slate-400 cursor-not-allowed",
            ].join(" ")}
          >
            {uploadPhase === "uploading" ? "Uploading..." : uploadPhase === "processing" ? "Processing..." : "Analyse Data"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </main>

      {/* Upload overlay */}
      {(uploadPhase === "uploading" || uploadPhase === "processing") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-classy-gradient flex items-center justify-center mx-auto mb-5">
              <CloudUpload className="w-7 h-7 text-white" />
            </div>
            <p className="text-lg font-semibold text-slate-900 mb-2">
              {uploadPhase === "uploading" ? "Uploading Files…" : "Processing Data…"}
            </p>
            <p className="text-sm text-slate-500 mb-6">
              {uploadPhase === "uploading"
                ? "Sending your data to the server for analysis."
                : "Running pipeline — scraping profiles, computing ROI, generating insights."}
            </p>
            <div className="w-full bg-slate-100 rounded-full h-2 mb-2 overflow-hidden">
              <div
                className="h-full bg-classy-gradient rounded-full transition-all duration-700 ease-out"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-xs text-slate-400">{uploadProgress}%</p>
            {uploadPhase === "processing" && (
              <div className="flex items-center justify-center gap-2 mt-4 text-xs text-slate-400">
                <Loader2 className="w-3 h-3 animate-spin" />
                This may take a few minutes
              </div>
            )}
          </div>
        </div>
      )}

      {/* Error overlay */}
      {uploadPhase === "error" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-red-50 border border-red-100 flex items-center justify-center mx-auto mb-5">
              <AlertCircle className="w-7 h-7 text-red-500" />
            </div>
            <p className="text-lg font-semibold text-slate-900 mb-2">Upload Failed</p>
            <p className="text-sm text-slate-500 mb-6">{uploadError || "Something went wrong. Please try again."}</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setUploadPhase("idle")}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Dismiss
              </button>
              <button
                onClick={handleAnalyse}
                className="px-5 py-2.5 rounded-xl bg-classy-gradient text-white text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Done overlay */}
      {uploadPhase === "done" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-green-50 border border-green-100 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-7 h-7 text-green-500" />
            </div>
            <p className="text-lg font-semibold text-slate-900 mb-2">Analysis Complete!</p>
            <p className="text-sm text-slate-500 mb-2">Redirecting to dashboard…</p>
          </div>
        </div>
      )}

      {/* Footer note */}
      <footer className="border-t border-slate-100">
        <div className="max-w-5xl mx-auto px-8 py-4">
          <p className="text-xs text-slate-400 text-center">
            Uploaded files are sent to the backend server for processing.
          </p>
        </div>
      </footer>
    </div>
  );
}

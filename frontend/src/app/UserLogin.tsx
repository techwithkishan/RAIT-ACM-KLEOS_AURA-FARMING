import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { GraduationCap, ShieldCheck, ArrowRight, AlertCircle, Eye, EyeOff } from "lucide-react";
import { studentProfiles } from "./data/mockData";

type Tab = "student" | "admin";

const ADMIN_ID = "admin";
const ADMIN_PASS = "insightx2026";

export default function UserLogin() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("student");

  // Student state
  const [enrollment, setEnrollment] = useState("");
  const [studentError, setStudentError] = useState("");

  // Admin state
  const [adminId, setAdminId] = useState("");
  const [adminPass, setAdminPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [adminError, setAdminError] = useState("");

  const handleStudentLogin = () => {
    const trimmed = enrollment.trim();
    if (!trimmed) { setStudentError("Please enter your enrollment number."); return; }
    const found = studentProfiles.find(s => s.enrollmentNo === trimmed);
    if (!found) { setStudentError(`No student found with enrollment number "${trimmed}". Try: 231001, 221001, 241001, 231101, 231201`); return; }
    navigate("/student-dashboard", { state: { enrollmentNo: trimmed } });
  };

  const handleAdminLogin = () => {
    if (!adminId.trim() || !adminPass) { setAdminError("Both fields are required."); return; }
    if (adminId.trim() !== ADMIN_ID || adminPass !== ADMIN_PASS) { setAdminError("Invalid credentials. Check your ID and password."); return; }
    navigate("/upload");
  };

  return (
    <div className="min-h-screen bg-white flex flex-col" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Top bar */}
      <header className="border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-8 py-5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
            <div className="w-7 h-7 bg-classy-gradient rounded flex items-center justify-center text-white text-xs font-bold">IX</div>
            <span className="text-slate-900 font-semibold text-sm tracking-wide">InsightX</span>
          </Link>
          <span className="text-xs text-slate-400 tracking-widest uppercase">User Access</span>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center px-6 py-20">
        <div className="w-full max-w-md">
          {/* Heading */}
          <div className="text-center mb-10">
            <p className="text-xs uppercase tracking-widest text-slate-400 mb-3">Dashboard Access</p>
            <h1 className="text-4xl text-slate-900 mb-3" style={{ fontFamily: "'Instrument Serif', serif" }}>
              Welcome back.
            </h1>
            <p className="text-sm text-slate-500">Choose your access type to continue.</p>
          </div>

          {/* Tab selector */}
          <div className="grid grid-cols-2 gap-3 mb-8">
            <button
              onClick={() => { setTab("student"); setStudentError(""); setAdminError(""); }}
              className={`flex flex-col items-center gap-2 p-5 rounded-xl border-2 transition-all ${
                tab === "student"
                  ? "border-teal-500 bg-classy-gradient text-white shadow-md"
                  : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
              }`}
            >
              <GraduationCap className="w-6 h-6" />
              <span className="text-sm font-semibold">Student</span>
              <span className={`text-xs ${tab === "student" ? "text-slate-200" : "text-slate-400"}`}>Enrollment number</span>
            </button>
            <button
              onClick={() => { setTab("admin"); setStudentError(""); setAdminError(""); }}
              className={`flex flex-col items-center gap-2 p-5 rounded-xl border-2 transition-all ${
                tab === "admin"
                  ? "border-teal-500 bg-classy-gradient text-white shadow-md"
                  : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
              }`}
            >
              <ShieldCheck className="w-6 h-6" />
              <span className="text-sm font-semibold">Admin / HoD</span>
              <span className={`text-xs ${tab === "admin" ? "text-slate-200" : "text-slate-400"}`}>ID &amp; password</span>
            </button>
          </div>

          {/* Forms */}
          <div className="bg-slate-50 rounded-2xl border border-slate-100 p-7">
            {tab === "student" ? (
              <div className="space-y-5">
                <div>
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide block mb-2">
                    Enrollment Number
                  </label>
                  <input
                    type="text"
                    value={enrollment}
                    onChange={e => { setEnrollment(e.target.value); setStudentError(""); }}
                    onKeyDown={e => e.key === "Enter" && handleStudentLogin()}
                    placeholder="e.g. 231001"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all placeholder:text-slate-300"
                  />
                </div>

                {studentError && (
                  <div className="flex items-start gap-2 text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span className="text-xs leading-relaxed">{studentError}</span>
                  </div>
                )}

                <button
                  onClick={handleStudentLogin}
                  className="w-full flex items-center justify-center gap-2 bg-classy-gradient hover-bg-classy-gradient text-white rounded-xl py-3.5 text-sm font-semibold transition-all shadow-md hover:shadow-lg"
                >
                  Access My Dashboard
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="pt-2 border-t border-slate-200">
                  <p className="text-xs text-slate-400 text-center mb-3">Demo enrollment numbers</p>
                  <div className="grid grid-cols-5 gap-2">
                    {["231001","221001","241001","231101","231201"].map(n => (
                      <button
                        key={n}
                        onClick={() => { setEnrollment(n); setStudentError(""); }}
                        className="text-xs bg-white border border-slate-200 hover:border-slate-400 rounded-lg py-1.5 text-slate-600 transition-colors font-mono"
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div>
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide block mb-2">Admin ID</label>
                  <input
                    type="text"
                    value={adminId}
                    onChange={e => { setAdminId(e.target.value); setAdminError(""); }}
                    placeholder="Enter admin ID"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all placeholder:text-slate-300"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide block mb-2">Password</label>
                  <div className="relative">
                    <input
                      type={showPass ? "text" : "password"}
                      value={adminPass}
                      onChange={e => { setAdminPass(e.target.value); setAdminError(""); }}
                      onKeyDown={e => e.key === "Enter" && handleAdminLogin()}
                      placeholder="Enter password"
                      className="w-full px-4 py-3 pr-11 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all placeholder:text-slate-300"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {adminError && (
                  <div className="flex items-start gap-2 text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span className="text-xs">{adminError}</span>
                  </div>
                )}

                <button
                  onClick={handleAdminLogin}
                  className="w-full flex items-center justify-center gap-2 bg-classy-gradient hover-bg-classy-gradient text-white rounded-xl py-3.5 text-sm font-semibold transition-all shadow-md hover:shadow-lg"
                >
                  Login as Admin
                  <ShieldCheck className="w-4 h-4" />
                </button>

                <p className="text-xs text-slate-400 text-center">
                  Demo: ID <code className="bg-slate-200 px-1.5 py-0.5 rounded text-slate-700">admin</code> &nbsp;/&nbsp; Password <code className="bg-slate-200 px-1.5 py-0.5 rounded text-slate-700">insightx2026</code>
                </p>
              </div>
            )}
          </div>

          <p className="text-xs text-slate-400 text-center mt-6">
            <Link to="/" className="hover:text-slate-700 underline underline-offset-2">← Back to InsightX home</Link>
          </p>
        </div>
      </main>
    </div>
  );
}

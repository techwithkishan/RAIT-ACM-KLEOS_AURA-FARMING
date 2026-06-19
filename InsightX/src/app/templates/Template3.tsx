import { Link } from "react-router";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from "recharts";
import { ArrowLeft, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { roiDataCSE, roiDataAIML, roiDataDS, roiDataIoT, insights, branchData, dsaTopicCompletionByBranch, dsaLevelDistribution, technicalSubjectsByBranch } from "../data/mockData";
import { useState } from "react";

export default function Template3() {
  const [selectedBranch, setSelectedBranch] = useState<string>("CSE Core");

  const branchDataMap: Record<string, typeof roiDataCSE> = {
    "CSE Core": roiDataCSE,
    "CSE-AIML": roiDataAIML,
    "CSE-DS": roiDataDS,
    "CSE-IoT": roiDataIoT,
  };

  const currentROIData = branchDataMap[selectedBranch] || roiDataCSE;
  const currentInsights = insights.find(i => i.branch === selectedBranch) || insights[0];
  const currentBranch = branchData.find(b => b.branch === selectedBranch) || branchData[0];

  const sortedROIData = [...currentROIData].sort((a, b) => a.roiScore - b.roiScore);

  const getPerformanceIndicator = (market: number, student: number) => {
    const diff = student - market;
    if (diff >= 0) return { icon: TrendingUp, color: "text-green-600", label: "On Track" };
    if (diff >= -10) return { icon: Minus, color: "text-yellow-600", label: "Needs Attention" };
    return { icon: TrendingDown, color: "text-red-600", label: "Critical Gap" };
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Minimalist Header */}
      <div className="border-b">
        <div className="max-w-6xl mx-auto px-8 py-8">
          <Link to="/upload">
            <Button variant="ghost" size="sm" className="mb-4 -ml-2">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>

          <div className="flex items-end justify-between">
            <div>
              <h1 className="text-4xl text-slate-900 mb-2">InsightX</h1>
              <p className="text-slate-600">An ROI dashboard designed for institutional analytics</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-8 py-12">
        {/* Branch Selector */}
        <div className="mb-12">
          <Select value={selectedBranch} onValueChange={setSelectedBranch}>
            <SelectTrigger className="w-full max-w-xs border-slate-300">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="CSE Core">CSE Core</SelectItem>
              <SelectItem value="CSE-AIML">CSE - AIML</SelectItem>
              <SelectItem value="CSE-DS">CSE - Data Science</SelectItem>
              <SelectItem value="CSE-IoT">CSE - IoT</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Key Stats - Minimalist */}
        <div className="grid grid-cols-4 gap-8 mb-16">
          <div>
            <p className="text-sm text-slate-500 mb-2">Students</p>
            <p className="text-4xl text-slate-900">{currentBranch.students}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500 mb-2">Market Fit</p>
            <p className="text-4xl text-slate-900">{currentBranch.marketAlignment}%</p>
          </div>
          <div>
            <p className="text-sm text-slate-500 mb-2">GitHub</p>
            <p className="text-4xl text-slate-900">{currentBranch.avgGitHubScore}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500 mb-2">LeetCode</p>
            <p className="text-4xl text-slate-900">{currentBranch.avgLeetCodeScore}</p>
          </div>
        </div>

        {/* ROI Visualization */}
        <div className="mb-16">
          <h2 className="text-2xl mb-8 text-slate-900">Subject Return on Investment</h2>
          
          <ResponsiveContainer width="100%" height={450}>
            <BarChart data={sortedROIData} margin={{ top: 5, right: 30, left: 10, bottom: 90 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={true} vertical={false} />
              <XAxis
                dataKey="subject"
                stroke="#94a3b8"
                axisLine={false}
                tickLine={false}
                angle={-45}
                textAnchor="end"
                interval={0}
                tick={{ fontSize: 11 }}
              />
              <YAxis type="number" domain={[0, 100]} stroke="#94a3b8" axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '4px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
                cursor={{ fill: '#f8fafc' }}
              />
              <Bar dataKey="roiScore" fill="#0f172a" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* DSA Section */}
        <div className="mb-16">
          <h2 className="text-2xl mb-2 text-slate-900">DSA Proficiency Analysis</h2>
          <p className="text-sm text-slate-400 mb-4">Topic coverage against master DSA question list · {selectedBranch}</p>
          {(() => {
            const topics = dsaTopicCompletionByBranch[selectedBranch] ?? [];
            const avg = Math.round(topics.reduce((sum, t) => sum + t.completion, 0) / (topics.length || 1));
            return (
              <div className="mb-10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-slate-400 tracking-wide uppercase">Average DSA Coverage across all topics</span>
                  <span className="text-sm text-slate-900">{avg}%</span>
                </div>
                <div className="w-full h-5 rounded-sm bg-slate-100 overflow-hidden">
                  <div className="h-full bg-slate-900 transition-all duration-500" style={{ width: `${avg}%` }} />
                </div>
                <div className="flex justify-between text-xs text-slate-300 mt-1">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
            );
          })()}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <p className="text-xs uppercase tracking-widest text-slate-400 mb-6">Topic Completion Rate</p>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dsaTopicCompletionByBranch[selectedBranch]} margin={{ top: 5, right: 10, left: 10, bottom: 70 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={true} vertical={false} />
                  <XAxis dataKey="topic" stroke="#94a3b8" axisLine={false} tickLine={false} angle={-45} textAnchor="end" interval={0} tick={{ fontSize: 10 }} />
                  <YAxis type="number" domain={[0, 100]} stroke="#94a3b8" axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                  <Tooltip formatter={(v: number) => [`${v}%`, "Completion"]} contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '4px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} cursor={{ fill: '#f8fafc' }} />
                  <Bar dataKey="completion" radius={[2, 2, 0, 0]}>
                    {dsaTopicCompletionByBranch[selectedBranch].map((entry, i) => (
                      <Cell key={i} fill={entry.completion >= 75 ? "#0f172a" : entry.completion >= 55 ? "#475569" : "#94a3b8"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-slate-400 mb-6">Student Level Distribution</p>
              {(() => {
                const levelData = dsaLevelDistribution.find(d => d.branch === selectedBranch);
                const chartData = levelData ? [
                  { level: "Beginner", percentage: levelData.Beginner },
                  { level: "Intermediate", percentage: levelData.Intermediate },
                  { level: "Advanced", percentage: levelData.Advanced },
                ] : [];
                const fills = ["#0f172a", "#475569", "#94a3b8"];
                return (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={true} vertical={false} />
                      <XAxis dataKey="level" stroke="#94a3b8" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                      <YAxis type="number" domain={[0, 100]} stroke="#94a3b8" axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                      <Tooltip formatter={(v: number) => [`${v}%`, "Students completed"]} contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '4px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} cursor={{ fill: '#f8fafc' }} />
                      <Bar dataKey="percentage" radius={[2, 2, 0, 0]}>
                        {chartData.map((_, i) => <Cell key={i} fill={fills[i]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                );
              })()}
            </div>
          </div>
        </div>

        {/* Technical Subjects Section */}
        <div className="mb-16">
          <h2 className="text-2xl mb-2 text-slate-900">Technical Subjects</h2>
          <p className="text-sm text-slate-400 mb-4">Average student marks across branch-specific technical subjects · {selectedBranch}</p>
          {(() => {
            const subjects = technicalSubjectsByBranch[selectedBranch] ?? [];
            const avg = Math.round(subjects.reduce((sum, s) => sum + s.avgMarks, 0) / (subjects.length || 1));
            return (
              <div className="mb-10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-slate-400 tracking-wide uppercase">Average marks across all technical subjects</span>
                  <span className="text-sm text-slate-900">{avg}%</span>
                </div>
                <div className="w-full h-5 rounded-sm bg-slate-100 overflow-hidden">
                  <div className="h-full bg-slate-900 transition-all duration-500" style={{ width: `${avg}%` }} />
                </div>
                <div className="flex justify-between text-xs text-slate-300 mt-1">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
            );
          })()}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <p className="text-xs uppercase tracking-widest text-slate-400 mb-6">Average Marks by Subject</p>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={technicalSubjectsByBranch[selectedBranch]} margin={{ top: 5, right: 10, left: 10, bottom: 80 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={true} vertical={false} />
                  <XAxis dataKey="subject" stroke="#94a3b8" axisLine={false} tickLine={false} angle={-45} textAnchor="end" interval={0} tick={{ fontSize: 10 }} />
                  <YAxis type="number" domain={[0, 100]} stroke="#94a3b8" axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                  <Tooltip formatter={(v: number) => [`${v}%`, "Avg Marks"]} contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '4px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} cursor={{ fill: '#f8fafc' }} />
                  <Bar dataKey="avgMarks" radius={[2, 2, 0, 0]}>
                    {technicalSubjectsByBranch[selectedBranch].map((entry, i) => (
                      <Cell key={i} fill={entry.avgMarks >= 75 ? "#0f172a" : entry.avgMarks >= 60 ? "#475569" : "#94a3b8"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-slate-400 mb-6">Marks vs Market Demand</p>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={technicalSubjectsByBranch[selectedBranch]} margin={{ top: 5, right: 10, left: 10, bottom: 80 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={true} vertical={false} />
                  <XAxis dataKey="subject" stroke="#94a3b8" axisLine={false} tickLine={false} angle={-45} textAnchor="end" interval={0} tick={{ fontSize: 10 }} />
                  <YAxis type="number" domain={[0, 100]} stroke="#94a3b8" axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                  <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '4px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} cursor={{ fill: '#f8fafc' }} formatter={(v: number) => [`${v}%`]} />
                  <Legend verticalAlign="top" align="right" wrapperStyle={{ fontSize: '11px', paddingBottom: '12px' }} />
                  <Bar dataKey="avgMarks" name="Avg Marks" fill="#0f172a" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="marketDemand" name="Market Demand" fill="#cbd5e1" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Performance Analysis - Minimalist Table */}
        <div className="mb-16">
          <h2 className="text-2xl mb-8 text-slate-900">Performance Analysis</h2>
          
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-slate-50">
                  <th className="text-left p-4 text-sm text-slate-600">Subject</th>
                  <th className="text-right p-4 text-sm text-slate-600">Market Demand</th>
                  <th className="text-right p-4 text-sm text-slate-600">Student Level</th>
                  <th className="text-right p-4 text-sm text-slate-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {currentROIData.slice(0, 8).map((item, idx) => {
                  const indicator = getPerformanceIndicator(item.marketDemand, item.studentProficiency);
                  const Icon = indicator.icon;
                  
                  return (
                    <tr key={idx} className="border-b last:border-b-0">
                      <td className="p-4 text-slate-900">{item.subject}</td>
                      <td className="p-4 text-right text-slate-700">{item.marketDemand}%</td>
                      <td className="p-4 text-right text-slate-700">{item.studentProficiency}%</td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Icon className={`w-4 h-4 ${indicator.color}`} />
                          <span className={`text-sm ${indicator.color}`}>{indicator.label}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Insights - Minimalist Layout */}
        <div className="grid grid-cols-2 gap-12">
          <div>
            <h2 className="text-2xl mb-6 text-slate-900">Critical Gaps</h2>
            <div className="space-y-4">
              {currentInsights.gaps.map((gap, idx) => (
                <div key={idx} className="border-l-2 border-red-500 pl-4 py-2">
                  <p className="text-slate-700">{gap}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-2xl mb-6 text-slate-900">Recommendations</h2>
            <div className="space-y-4">
              {currentInsights.recommendations.map((rec, idx) => (
                <div key={idx} className="border-l-2 border-slate-900 pl-4 py-2">
                  <p className="text-slate-700">{rec}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Market Roles */}
        <div className="mt-16 pt-12 border-t">
          <h2 className="text-2xl mb-6 text-slate-900">Target Market Roles</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {currentInsights.marketRoles.map((role, idx) => (
              <div key={idx} className="p-4 border rounded-lg text-center">
                <p className="text-slate-900">{role}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

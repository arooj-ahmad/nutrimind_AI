import { useState, useEffect } from 'react';
import { FileText, Upload, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface LabReport {
  id: string;
  report_name: string;
  analysis_results: {
    summary: string;
    findings: Array<{
      test: string;
      value: string;
      status: 'normal' | 'warning' | 'abnormal';
      recommendation: string;
    }>;
    dietary_recommendations: string[];
    health_focus: string[];
  };
  uploaded_at: string;
}

export default function LabReports() {
  const { user } = useAuth();
  const [reports, setReports] = useState<LabReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<LabReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  useEffect(() => {
    loadReports();
  }, [user]);

  const loadReports = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('lab_reports')
      .select('*')
      .eq('user_id', user.id)
      .order('uploaded_at', { ascending: false });

    if (data) setReports(data);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadFile(e.target.files[0]);
    }
  };

  const analyzeReport = async () => {
    if (!uploadFile) return;

    setLoading(true);

    const mockAnalysis = {
      summary: 'Your lab results show generally healthy markers with a few areas that need attention.',
      findings: [
        {
          test: 'Blood Glucose',
          value: '105 mg/dL',
          status: 'warning' as const,
          recommendation: 'Slightly elevated. Monitor carbohydrate intake and consider reducing sugar consumption.',
        },
        {
          test: 'Total Cholesterol',
          value: '190 mg/dL',
          status: 'normal' as const,
          recommendation: 'Within normal range. Continue maintaining a balanced diet.',
        },
        {
          test: 'HDL Cholesterol',
          value: '55 mg/dL',
          status: 'normal' as const,
          recommendation: 'Good level. Keep up regular physical activity.',
        },
        {
          test: 'LDL Cholesterol',
          value: '120 mg/dL',
          status: 'warning' as const,
          recommendation: 'Slightly elevated. Reduce saturated fat intake and increase fiber.',
        },
        {
          test: 'Vitamin D',
          value: '28 ng/mL',
          status: 'warning' as const,
          recommendation: 'Below optimal. Consider vitamin D supplementation and more sun exposure.',
        },
        {
          test: 'Hemoglobin A1C',
          value: '5.4%',
          status: 'normal' as const,
          recommendation: 'Excellent glucose control. Maintain current lifestyle habits.',
        },
      ],
      dietary_recommendations: [
        'Increase intake of fiber-rich foods like whole grains, vegetables, and legumes',
        'Add fatty fish (salmon, mackerel) to your diet 2-3 times per week for omega-3',
        'Reduce processed foods and added sugars',
        'Include more leafy greens and colorful vegetables',
        'Consider adding nuts and seeds as healthy snacks',
      ],
      health_focus: [
        'Cardiovascular Health',
        'Blood Sugar Management',
        'Vitamin D Optimization',
        'Weight Management',
      ],
    };

    const { data, error } = await supabase
      .from('lab_reports')
      .insert({
        user_id: user?.id,
        report_name: uploadFile.name,
        analysis_results: mockAnalysis,
      })
      .select()
      .single();

    if (data) {
      setReports([data, ...reports]);
      setSelectedReport(data);
      setUploadFile(null);
    }

    setLoading(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'normal':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-amber-600" />;
      case 'abnormal':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      default:
        return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'warning':
        return 'bg-amber-50 border-amber-200 text-amber-800';
      case 'abnormal':
        return 'bg-red-50 border-red-200 text-red-800';
      default:
        return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="bg-gradient-to-br from-indigo-500 to-blue-600 p-3 rounded-2xl">
          <FileText className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Lab Report Analysis</h1>
          <p className="text-gray-600">Upload and analyze your medical lab reports</p>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Upload New Report</h3>

        <div className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-indigo-500 transition-colors">
            <input
              type="file"
              onChange={handleFileChange}
              accept=".pdf,.txt,.doc,.docx"
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-700 font-medium mb-1">
                {uploadFile ? uploadFile.name : 'Click to upload lab report'}
              </p>
              <p className="text-sm text-gray-500">PDF, TXT, DOC up to 10MB</p>
            </label>
          </div>

          {uploadFile && (
            <button
              onClick={analyzeReport}
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-500 to-blue-600 text-white py-3 rounded-xl font-semibold hover:shadow-lg disabled:opacity-50 transition-all"
            >
              {loading ? 'Analyzing...' : 'Analyze Report'}
            </button>
          )}
        </div>
      </div>

      {selectedReport && (
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold text-gray-800">{selectedReport.report_name}</h3>
              <p className="text-sm text-gray-600">
                Uploaded {new Date(selectedReport.uploaded_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <p className="text-gray-800">{selectedReport.analysis_results.summary}</p>
          </div>

          <div className="mb-6">
            <h4 className="text-xl font-bold text-gray-800 mb-4">Test Results</h4>
            <div className="space-y-3">
              {selectedReport.analysis_results.findings.map((finding, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-xl border ${getStatusColor(finding.status)}`}
                >
                  <div className="flex items-start gap-3">
                    {getStatusIcon(finding.status)}
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-semibold">{finding.test}</h5>
                        <span className="font-bold">{finding.value}</span>
                      </div>
                      <p className="text-sm">{finding.recommendation}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <h4 className="text-xl font-bold text-gray-800 mb-4">Dietary Recommendations</h4>
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <ul className="space-y-2">
                {selectedReport.analysis_results.dietary_recommendations.map((rec, index) => (
                  <li key={index} className="text-emerald-900 flex items-start gap-2">
                    <span className="text-emerald-600 mt-1">•</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <h4 className="text-xl font-bold text-gray-800 mb-4">Health Focus Areas</h4>
            <div className="flex flex-wrap gap-3">
              {selectedReport.analysis_results.health_focus.map((focus, index) => (
                <div
                  key={index}
                  className="px-4 py-2 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-xl font-medium"
                >
                  {focus}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {reports.length > 0 && !selectedReport && (
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Previous Reports</h3>

          <div className="space-y-3">
            {reports.map((report) => (
              <button
                key={report.id}
                onClick={() => setSelectedReport(report)}
                className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="bg-indigo-100 p-2 rounded-lg">
                    <FileText className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{report.report_name}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(report.uploaded_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <Info className="w-5 h-5 text-gray-400" />
              </button>
            ))}
          </div>
        </div>
      )}

      {reports.length === 0 && !uploadFile && (
        <div className="text-center py-12">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No reports uploaded yet. Upload your first lab report!</p>
        </div>
      )}
    </div>
  );
}

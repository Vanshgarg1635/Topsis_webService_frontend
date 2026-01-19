import React, { useState } from 'react';
import { AlertCircle, CheckCircle, Upload, Mail, Loader } from 'lucide-react';

export default function TopsisWebService() {
  const [file, setFile] = useState(null);
  const [weights, setWeights] = useState('');
  const [impacts, setImpacts] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', message: '' });

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const validateInputs = () => {
    const newErrors = {};
    if (!file) newErrors.file = 'Please select a CSV file';
    if (!weights.trim()) newErrors.weights = 'Weights are required (e.g., 1,1,1)';
    if (!impacts.trim()) newErrors.impacts = 'Impacts are required (e.g., +,+,-)';
    if (!email.trim() || !validateEmail(email))
      newErrors.email = 'Valid email is required';

    if (weights && impacts) {
      const wCount = weights.split(',').filter(x => x.trim()).length;
      const iCount = impacts.split(',').filter(x => x.trim()).length;
      if (wCount !== iCount)
        newErrors.match = `Weights (${wCount}) must match Impacts (${iCount})`;
    }
    return newErrors;
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setErrors({});
      setStatusMessage({ type: '', message: '' });
    }
  };

  const handleSubmit = async () => {
    setStatusMessage({ type: '', message: '' });
    const validationErrors = validateInputs();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('weights', weights);
    formData.append('impacts', impacts);
    formData.append('email', email);

    try {
      const response = await fetch(
        'https://topsis-webservice-backend.onrender.com/api/topsis/full-process',
        {
          method: 'POST',
          body: formData,
        }
      );

      const result = await response.json();

      if (response.ok) {
        setStatusMessage({
          type: 'success',
          message: `Analysis Complete! Results have been emailed to ${email}.`,
        });
        setFile(null);
        setWeights('');
        setImpacts('');
        setEmail('');
      } else {
        setStatusMessage({
          type: 'error',
          message: result.error || 'The server rejected the request.',
        });
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        message: 'Could not connect to backend. Please try again later.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 text-left">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              TOPSIS Web Service
            </h1>
            <p className="text-gray-600 font-medium">
              Multi-Criteria Decision Making Analysis
            </p>
          </div>

          <div className="space-y-6">
            {/* File Upload */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                File Name
              </label>
              <div className="relative">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="flex items-center justify-between w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-indigo-500 transition-colors"
                >
                  <span className="text-gray-600">
                    {file ? file.name : 'Browse File....'}
                  </span>
                  <Upload className="w-5 h-5 text-gray-400" />
                </label>
              </div>
              {errors.file && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" /> {errors.file}
                </p>
              )}
            </div>

            {/* Weights */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Weights
              </label>
              <input
                type="text"
                value={weights}
                onChange={(e) => setWeights(e.target.value)}
                placeholder="1,1,1,1"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-500 outline-none"
              />
              <p className="mt-1 text-xs text-gray-500">
                Separate by comma (e.g., 1,2,1,3)
              </p>
            </div>

            {/* Impacts */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Impacts
              </label>
              <input
                type="text"
                value={impacts}
                onChange={(e) => setImpacts(e.target.value)}
                placeholder="+,+,-,+"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-500 outline-none"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email Id
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="w-full px-4 py-3 pl-10 border-2 border-gray-300 rounded-lg focus:border-indigo-500 outline-none"
                />
                <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-3.5" />
              </div>
            </div>

            {errors.match && (
              <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> {errors.match}
              </div>
            )}

            {statusMessage.message && (
              <div
                className={`p-4 border rounded-lg flex items-start gap-2 text-sm ${
                  statusMessage.type === 'success'
                    ? 'bg-green-50 border-green-200 text-green-700'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {statusMessage.type === 'success' ? (
                  <CheckCircle className="w-5 h-5 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 mt-0.5" />
                )}
                <span>{statusMessage.message}</span>
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" /> Processing...
                </>
              ) : (
                'Submit'
              )}
            </button>
          </div>

          {/* ✅ INSTRUCTIONS SECTION (UNCHANGED) */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="text-md font-bold text-gray-800 mb-3">
              Requirements:
            </h3>
            <ul className="space-y-2 text-sm text-gray-600 list-disc pl-5">
              <li>Upload a CSV file with numerical data</li>
              <li>Number of weights must equal number of impacts</li>
              <li>Impacts must be either +ve or -ve (+ or -)</li>
              <li>Results will be sent to your email address</li>
            </ul>
          </div>

        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { Briefcase, FileText } from 'lucide-react';
import FileUpload from './FileUpload';
import UrlInput from './UrlInput';

export default function InputSection({ resume, setResume, jobDescription, setJobDescription, apiKey }) {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Briefcase className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xl font-semibold text-gray-900">Job Description</h2>
        </div>

        {/* URL Input Component */}
        <div className="mb-4">
          <UrlInput
            onTextExtracted={setJobDescription}
            apiKey={apiKey}
          />
        </div>

        {/* OR divider */}
        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">or paste text</span>
          </div>
        </div>

        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the job description here..."
          className="w-full h-96 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
        />
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xl font-semibold text-gray-900">Your Resume</h2>
        </div>

        {/* File Upload Component */}
        <div className="mb-4">
          <FileUpload
            onTextExtracted={setResume}
            label="Upload Resume (PDF/DOCX/TXT)"
          />
        </div>

        {/* OR divider */}
        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">or paste text</span>
          </div>
        </div>

        <textarea
          value={resume}
          onChange={(e) => setResume(e.target.value)}
          placeholder="Paste your resume content here..."
          className="w-full h-96 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
        />
      </div>
    </div>
  );
}
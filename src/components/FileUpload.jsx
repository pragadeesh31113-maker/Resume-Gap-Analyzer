import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, AlertCircle, CheckCircle } from 'lucide-react';
import { extractTextFromFile } from '../utils/fileParser';

/**
 * FileUpload Component
 * Handles drag & drop and click-to-upload for resume files
 * 
 * @param {Function} onTextExtracted - Callback with extracted text
 * @param {string} label - Label for the upload area
 */
export default function FileUpload({ onTextExtracted, label = "Upload Resume" }) {
    const [uploading, setUploading] = useState(false);
    const [uploadedFile, setUploadedFile] = useState(null);
    const [error, setError] = useState(null);

    /**
     * Handle file drop/selection
     * useCallback prevents recreation on every render (performance optimization)
     */
    const onDrop = useCallback(async (acceptedFiles) => {
        // Reset states
        setError(null);
        setUploadedFile(null);

        // Check if any files were dropped
        if (acceptedFiles.length === 0) {
            setError('No valid file selected');
            return;
        }

        // Get the first file (we only accept one at a time)
        const file = acceptedFiles[0];
        setUploadedFile(file);
        setUploading(true);

        try {
            // Extract text from the file
            const text = await extractTextFromFile(file);

            // Check if we got any text
            if (!text || text.trim().length === 0) {
                throw new Error('No text found in file. Please make sure the file contains text.');
            }

            // Send extracted text to parent component
            onTextExtracted(text);

        } catch (err) {
            console.error('File upload error:', err);
            setError(err.message || 'Failed to process file');
            setUploadedFile(null);
        } finally {
            setUploading(false);
        }
    }, [onTextExtracted]);

    /**
     * Configure react-dropzone
     * Defines what files are accepted and behavior
     */
    const {
        getRootProps,
        getInputProps,
        isDragActive,
        isDragReject
    } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
            'text/plain': ['.txt']
        },
        maxFiles: 1,
        multiple: false
    });

    return (
        <div className="w-full">
            {/* Dropzone Area */}
            <div
                {...getRootProps()}
                className={`
          border-2 border-dashed rounded-lg p-6 text-center cursor-pointer
          transition-all duration-200
          ${isDragActive && !isDragReject ? 'border-indigo-500 bg-indigo-50' : ''}
          ${isDragReject ? 'border-red-500 bg-red-50' : ''}
          ${!isDragActive && !isDragReject ? 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50' : ''}
          ${uploading ? 'opacity-50 cursor-not-allowed' : ''}
        `}
            >
                <input {...getInputProps()} disabled={uploading} />

                <div className="flex flex-col items-center gap-2">
                    {uploading ? (
                        <>
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                            <p className="text-sm text-gray-600">Processing file...</p>
                        </>
                    ) : uploadedFile && !error ? (
                        <>
                            <CheckCircle className="w-10 h-10 text-green-600" />
                            <p className="text-sm font-medium text-gray-700">{uploadedFile.name}</p>
                            <p className="text-xs text-gray-500">Click or drag to replace</p>
                        </>
                    ) : (
                        <>
                            <Upload className="w-10 h-10 text-gray-400" />
                            <p className="text-sm font-medium text-gray-700">{label}</p>
                            <p className="text-xs text-gray-500">
                                {isDragActive
                                    ? 'Drop file here...'
                                    : 'Drag & drop or click to browse'}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                                Supports PDF, DOCX, TXT
                            </p>
                        </>
                    )}
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-700">{error}</p>
                </div>
            )}

            {/* Supported Formats */}
            <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                <File className="w-4 h-4" />
                <span>Accepted formats: PDF, DOCX, TXT (max 10MB)</span>
            </div>
        </div>
    );
}
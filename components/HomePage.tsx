import React, { useState } from 'react';
import { UploadedFile } from '../types';
import Spinner from './Spinner';
import FileIcon from './FileIcon';

const { Document, Packer, Paragraph, HeadingLevel } = window.docx;

interface HomePageProps {
  files: UploadedFile[];
}

// Helper to convert base64 to ArrayBuffer
function base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary_string = window.atob(base64);
    const len = binary_string.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binary_string.charCodeAt(i);
    }
    return bytes.buffer;
}

const HomePage: React.FC<HomePageProps> = ({ files }) => {
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCheckboxChange = (fileId: string) => {
    setSelectedFileIds(prev => {
      if (prev.includes(fileId)) {
        return prev.filter(id => id !== fileId); // Uncheck: remove from array
      } else {
        return [...prev, fileId]; // Check: add to end of array
      }
    });
  };

  const handleDownload = async () => {
    if (selectedFileIds.length === 0) {
      setError('Vennligst velg minst én fil.');
      return;
    }

    if (!window.mammoth || !window.docx) {
        setError('Bibliotekene for filbehandling er ikke klare. Vent et øyeblikk og prøv igjen.');
        return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const children: any[] = [];
      const selectedFiles = selectedFileIds.map(id => files.find(f => f.id === id)).filter((f): f is UploadedFile => !!f);

      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];

        const base64Data = file.data.split(',')[1];
        if (!base64Data) {
          console.warn(`Kunne ikke behandle fildata for ${file.name}`);
          continue; // Skip this file
        }
        const arrayBuffer = base64ToArrayBuffer(base64Data);

        const result = await window.mammoth.extractRawText({ arrayBuffer });
        const documentText = result.value;
        const textLines = documentText.split('\n');
        
        const heading = new Paragraph({
            text: file.name,
            heading: HeadingLevel.HEADING_1,
            pageBreakBefore: i > 0 ? true : false,
        });
        children.push(heading);

        textLines.forEach(line => {
            children.push(new Paragraph({ text: line }));
        });
      }
      
      const doc = new Document({
          sections: [{
              children: children,
          }],
      });

      const blob = await Packer.toBlob(doc);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');

      const today = new Date().toLocaleDateString('no-NO', { year: 'numeric', month: '2-digit', day: '2-digit' });
      const filename = `Anbudshjelp-${today}.docx`;
      
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();

    } catch (err: any) {
      console.error(err);
      setError(`En feil oppstod under sammenslåing: ${err.message || 'Ukjent feil'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredFiles = files.filter(file =>
    file.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Slå sammen dokumenter</h2>
            <button
              onClick={handleDownload}
              disabled={isLoading || selectedFileIds.length === 0}
              className="mt-4 sm:mt-0 inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
              {isLoading && <Spinner />}
              {isLoading ? 'Sammenslår...' : `Slå sammen og last ned (${selectedFileIds.length})`}
            </button>
        </div>
        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">{error}</div>}

        {files.length === 0 ? (
          <div className="text-center py-8 px-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
              <p className="text-gray-500 dark:text-gray-400">Du har ikke lastet opp noen filer enda.</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Gå til Innstillinger for å legge til Word-dokumenter.</p>
          </div>
        ) : (
          <>
            <div className="mb-4">
                <label htmlFor="search-files" className="sr-only">Søk i filer</label>
                <input
                    type="text"
                    id="search-files"
                    placeholder="Søk i dokumenter..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="block w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
            </div>
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg">
                <ul className="divide-y divide-gray-200 dark:divide-gray-700 max-h-[60vh] overflow-y-auto">
                    {filteredFiles.map((file, index) => (
                        <li key={file.id} className="p-4 flex items-center space-x-4">
                            <input
                                id={`checkbox-${file.id}`}
                                type="checkbox"
                                checked={selectedFileIds.includes(file.id)}
                                onChange={() => handleCheckboxChange(file.id)}
                                className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <label htmlFor={`checkbox-${file.id}`} className="flex-grow flex items-center space-x-3 cursor-pointer">
                                {selectedFileIds.includes(file.id) && (
                                  <span className="flex-shrink-0 text-xs font-bold text-white bg-blue-600 rounded-full h-5 w-5 flex items-center justify-center">
                                    {selectedFileIds.indexOf(file.id) + 1}
                                  </span>
                                )}
                                {!selectedFileIds.includes(file.id) && (
                                  <span className="flex-shrink-0 h-5 w-5"></span> // Placeholder for alignment
                                )}
                                <FileIcon mimeType={file.mimeType} />
                                <span className="font-medium text-gray-900 dark:text-gray-100">{file.name}</span>
                            </label>
                        </li>
                    ))}
                    {filteredFiles.length === 0 && (
                        <li className="p-4 text-center text-gray-500">
                            Ingen dokumenter samsvarer med søket ditt.
                        </li>
                    )}
                </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default HomePage;
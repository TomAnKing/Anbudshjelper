import React, { useState } from 'react';
import Header from './components/Header';
import HomePage from './components/HomePage';
import SettingsPage from './components/SettingsPage';
import useLocalStorage from './hooks/useLocalStorage';
import { Page, UploadedFile } from './types';
import PasswordModal from './components/PasswordModal';

const App: React.FC = () => {
  const [page, setPage] = useState<Page>(Page.Home);
  const [files, setFiles] = useLocalStorage<UploadedFile[]>('uploadedFiles', []);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const correctPassword = "1234";

  const handleNavigateToSettings = () => {
    if (isAuthenticated) {
      setPage(Page.Settings);
    } else {
      setPasswordError(null);
      setIsPasswordModalOpen(true);
    }
  };

  const handlePasswordSubmit = (password: string) => {
    if (password === correctPassword) {
      setIsAuthenticated(true);
      setIsPasswordModalOpen(false);
      setPage(Page.Settings);
      setPasswordError(null);
    } else {
      setPasswordError("Feil passord. Vennligst prøv igjen.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
      <Header 
        currentPage={page} 
        setPage={setPage} 
        onNavigateToSettings={handleNavigateToSettings}
      />
      <main className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto">
        {page === Page.Home && <HomePage files={files} />}
        {page === Page.Settings && isAuthenticated && <SettingsPage files={files} setFiles={setFiles} />}
      </main>
      <footer className="text-center p-4 text-gray-500 text-sm">
      </footer>
      <PasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        onSubmit={handlePasswordSubmit}
        error={passwordError}
      />
    </div>
  );
};

export default App;
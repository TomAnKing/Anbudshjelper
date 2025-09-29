
import React from 'react';
import { Page } from '../types';

interface HeaderProps {
  currentPage: Page;
  setPage: (page: Page) => void;
  onNavigateToSettings: () => void;
}

const DocumentIcon: React.FC<{ className: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M4 2a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V8.414a1 1 0 00-.293-.707l-4.414-4.414A1 1 0 0011.586 2H4zm6 6a1 1 0 01-1-1V3.414L14.586 8H11a1 1 0 01-1-1z" clipRule="evenodd" />
  </svg>
);


const NavItem: React.FC<{ page: Page; label: string; isActive: boolean; onClick: () => void; }> = ({ page, label, isActive, onClick }) => {
    return (
      <button
        onClick={onClick}
        className={`px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-blue-500 ${
          isActive
            ? 'bg-blue-600 text-white'
            : 'text-gray-500 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700'
        }`}
      >
        {label}
      </button>
    );
  };

const Header: React.FC<HeaderProps> = ({ currentPage, setPage, onNavigateToSettings }) => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <DocumentIcon className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100">Anbudshjelp</h1>
          </div>
          <div className="flex items-center space-x-2">
            <NavItem page={Page.Home} label="Hjem" isActive={currentPage === Page.Home} onClick={() => setPage(Page.Home)} />
            <NavItem page={Page.Settings} label="Innstillinger" isActive={currentPage === Page.Settings} onClick={onNavigateToSettings} />
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;

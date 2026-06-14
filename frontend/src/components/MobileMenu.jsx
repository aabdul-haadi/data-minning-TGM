import React, { useEffect } from 'react';
import Sidebar from './Sidebar';
import { X } from 'lucide-react';

export default function MobileMenu({ isOpen, onClose }) {
  // lock body scroll while open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`
          fixed inset-0 z-50 bg-black/40 backdrop-blur-sm lg:hidden
          transition-opacity duration-300
          ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}
        `}
        onClick={onClose}
      />

      {/* Drawer */}
      <div className={`
        fixed top-0 left-0 h-full z-50 lg:hidden
        transition-transform duration-300 ease-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* close button floating above */}
        <button
          onClick={onClose}
          aria-label="Close menu"
          className="absolute top-4 right-[-44px] z-50 w-9 h-9 bg-white rounded-full shadow-lg flex items-center justify-center text-slate-600 hover:text-rose-500 transition-colors"
        >
          <X size={16} />
        </button>
        <Sidebar />
      </div>
    </>
  );
}

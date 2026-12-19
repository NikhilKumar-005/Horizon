import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="relative z-10 border-t border-[rgba(243,238,230,0.14)] bg-[rgba(7,9,15,0.72)] py-10">
      <div className="mx-auto flex max-w-[1380px] flex-col gap-6 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-baseline gap-4">
          <span className="text-sm font-semibold tracking-[0.2em] text-[#F3EEE6]">
            HORIZON
          </span>
          <span className="text-xs text-[#A8B1BE]">
            HORIZON · Concept in development · Non-dating university compatibility
          </span>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-6 text-xs text-[#A8B1BE]">
          <Link to="/demo" className="text-[#6BE5D7] hover:text-[#F3EEE6] transition-colors py-1 no-underline">
            Demo
          </Link>
          <a href="#how-it-works" className="hover:text-[#F3EEE6] transition-colors py-1">
            How it works
          </a>
          <Link to="/demo/intro?replay=1" className="hover:text-[#F3EEE6] transition-colors py-1 no-underline">
            How the demo works
          </Link>
          <a href="#privacy" className="hover:text-[#F3EEE6] transition-colors py-1">
            Privacy
          </a>
          <a href="#early-access" className="hover:text-[#F3EEE6] transition-colors py-1">
            Early access
          </a>
          <a href="#faq" className="hover:text-[#F3EEE6] transition-colors py-1">
            FAQ
          </a>
        </nav>
      </div>
    </footer>
  );
};

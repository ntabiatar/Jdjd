import React from 'react';
export default function Footer() {
  return (
    <footer className="w-full py-4 text-center text-xs text-slate-500 bg-[#0B0E14] border-t border-slate-800 mt-auto shrink-0">
      <p>© {new Date().getFullYear()} heydaylea. All rights reserved.</p>
    </footer>
  );
}

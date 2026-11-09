import React, { createContext, useContext, useState } from 'react';

const DropdownMenuContext = createContext();

export function DropdownMenu({ children }) {
  const [open, setOpen] = useState(false);

  return (
    <DropdownMenuContext.Provider value={{ open, setOpen }}>
      <div className="relative inline-block text-left">
        {children}
      </div>
    </DropdownMenuContext.Provider>
  );
}

export function DropdownMenuTrigger({ children, asChild = false }) {
  const { open, setOpen } = useContext(DropdownMenuContext);

  if (asChild) {
    return React.cloneElement(children, {
      onClick: () => setOpen(!open)
    });
  }

  return (
    <button type="button" className="cursor-pointer" onClick={() => setOpen(!open)}>
      {children}
    </button>
  );
}

export function DropdownMenuContent({ children, className = '', align = 'start' }) {
  const { open, setOpen } = useContext(DropdownMenuContext);

  if (!open) return null;

  const alignmentClasses = {
    start: 'left-0',
    end: 'right-0',
    center: 'left-1/2 transform -translate-x-1/2'
  };

  return (
    <div className={`absolute ${alignmentClasses[align]} z-50 mt-2 w-56 rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none ${className}`}>
      <div className="py-1">
        {children}
      </div>
    </div>
  );
}

export function DropdownMenuItem({ 
  children, 
  onClick, 
  className = '', 
  disabled = false,
  ...props 
}) {
  const { setOpen } = useContext(DropdownMenuContext);

  const handleClick = (e) => {
    if (disabled) return;
    if (onClick) onClick(e);
    setOpen(false);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      className={`w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 flex items-center gap-2 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function DropdownMenuSeparator({ className = '' }) {
  return (
    <div className={`border-t border-gray-100 my-1 ${className}`} />
  );
}

export default DropdownMenu;

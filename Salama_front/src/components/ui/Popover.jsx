import React, { createContext, useContext } from 'react';

const PopoverContext = createContext();

export function Popover({ children, open, onOpenChange }) {
  return (
    <PopoverContext.Provider value={{ open, onOpenChange }}>
      {children}
    </PopoverContext.Provider>
  );
}

export function PopoverTrigger({ children, asChild = false }) {
  const { onOpenChange } = useContext(PopoverContext);
  
  if (asChild) {
    return React.cloneElement(children, {
      onClick: () => onOpenChange(!open)
    });
  }

  return (
    <button onClick={() => onOpenChange(true)}>
      {children}
    </button>
  );
}

export function PopoverContent({ 
  children, 
  className = '', 
  align = 'start',
  ...props 
}) {
  const { open, onOpenChange } = useContext(PopoverContext);

  if (!open) return null;

  const alignmentClasses = {
    start: 'left-0',
    end: 'right-0',
    center: 'left-1/2 transform -translate-x-1/2'
  };

  return (
    <div className="relative">
      <div 
        className={`absolute ${alignmentClasses[align]} z-50 mt-2 w-64 rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none ${className}`}
        {...props}
      >
        <div className="p-4">
          {children}
        </div>
      </div>
      <div 
        className="fixed inset-0" 
        onClick={() => onOpenChange(false)}
      />
    </div>
  );
}

export default Popover;

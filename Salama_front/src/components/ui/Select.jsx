import React, { createContext, useContext, useState, useEffect } from 'react';
import { cn } from '../../lib/utils';
import { ChevronDown } from 'lucide-react';

const SelectContext = createContext();

export function Select({ children, value, onValueChange, defaultValue = '' }) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [selectedLabel, setSelectedLabel] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const currentValue = value !== undefined ? value : internalValue;
  
  const handleValueChange = (newValue, label) => {
    if (onValueChange) {
      onValueChange(newValue);
    } else {
      setInternalValue(newValue);
    }
    if (label !== undefined) setSelectedLabel(label);
    setIsOpen(false);
  };

  const toggleOpen = () => setIsOpen(!isOpen);
  const close = () => setIsOpen(false);

  return (
    <div className="relative">
      <SelectContext.Provider value={{ 
        value: currentValue,
        selectedLabel,
        setSelectedLabel,
        onValueChange: handleValueChange, 
        isOpen, 
        toggleOpen, 
        close 
      }}>
        {children}
      </SelectContext.Provider>
    </div>
  );
}

export function SelectTrigger({ className, children, ...props }) {
  const { toggleOpen } = useContext(SelectContext);

  return (
    <button
      type="button"
      className={cn(
        'flex h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-slate-400/20 focus:border-slate-400 focus:ring-offset-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      onClick={toggleOpen}
      {...props}
    >
      {children}
      <ChevronDown className="h-4 w-4 opacity-50" />
    </button>
  );
}

export function SelectValue({ placeholder, className, options = [], ...props }) {
  const { value, selectedLabel } = useContext(SelectContext);

  const getDisplayValue = () => {
    if (!value) return <span className="text-gray-400">{placeholder}</span>;
    if (selectedLabel) return selectedLabel;
    if (options.length) {
      const option = options.find(opt => opt.value === value);
      if (option) return option.label;
    }
    return value;
  };

  return (
    <span className={cn('block truncate', className)} {...props}>
      {getDisplayValue()}
    </span>
  );
}

export function SelectContent({ children, className, ...props }) {
  const { isOpen, close } = useContext(SelectContext);
  const contentRef = React.useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutside = (e) => {
      if (contentRef.current && !contentRef.current.contains(e.target)) {
        close();
      }
    };

    document.addEventListener('mousedown', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [isOpen, close]);

  if (!isOpen) return null;

  return (
    <div
      ref={contentRef}
      data-select-content
      className={cn(
        'absolute top-full left-0 mt-1 w-full rounded-md border border-gray-200 bg-white shadow-lg z-50',
        className
      )}
      {...props}
    >
      <div className="max-h-60 overflow-auto p-1">
        {children}
      </div>
    </div>
  );
}

export function SelectItem({ value, children, className, ...props }) {
  const { value: currentValue, onValueChange, setSelectedLabel } = useContext(SelectContext);
  const isSelected = currentValue === value;

  const getLabel = (node) => {
    if (typeof node === 'string') return node;
    if (Array.isArray(node)) return node.map(getLabel).join('');
    if (React.isValidElement(node) && node.props?.children) return getLabel(node.props.children);
    return '';
  };

  // Initialise le label affiché si cet item correspond à la valeur par défaut/courante
  React.useEffect(() => {
    if (isSelected) setSelectedLabel(getLabel(children));
  }, [isSelected]);

  const handleClick = () => {
    onValueChange(value, getLabel(children));
  };

  return (
    <button
      type="button"
      className={cn(
        'relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 px-2 text-sm outline-none hover:bg-gray-100 focus:bg-gray-100 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
        isSelected && 'bg-teal-50 text-teal-600',
        className
      )}
      onClick={handleClick}
      {...props}
    >
      {children}
    </button>
  );
}

export function SelectGroup({ children, className, ...props }) {
  return (
    <div className={cn('py-1', className)} {...props}>
      {children}
    </div>
  );
}

export function SelectLabel({ children, className, ...props }) {
  return (
    <label className={cn('text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70', className)} {...props}>
      {children}
    </label>
  );
}

export function SelectSeparator({ className, ...props }) {
  return (
    <div className={cn('-mx-1 my-1 h-px bg-gray-100', className)} {...props} />
  );
}

export function SelectOption({ value, children, className, ...props }) {
  const { value: currentValue, onValueChange } = useContext(SelectContext);
  const isSelected = currentValue === value;

  const handleClick = () => {
    onValueChange(value);
  };

  return (
    <button
      type="button"
      className={cn(
        'relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 px-2 text-sm outline-none hover:bg-gray-100 focus:bg-gray-100 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
        isSelected && 'bg-teal-50 text-teal-600',
        className
      )}
      onClick={handleClick}
      {...props}
    >
      {children}
    </button>
  );
}
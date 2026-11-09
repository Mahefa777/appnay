import React from 'react';
import { cn } from '../../lib/utils';

export function Textarea({ 
  className = '', 
  value, 
  onChange, 
  placeholder, 
  rows = 3,
  id,
  name,
  ...props 
}) {
  return (
    <textarea
      id={id}
      name={name}
      className={cn(
        'flex min-h-[80px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/20 focus-visible:border-slate-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      {...props}
    />
  );
}

export default Textarea;

import React from 'react';
import { cn } from '../../lib/utils';

const sanitizeDate = (val) => {
  if (typeof val !== 'string' || !val) return val;
  if (val.includes('T')) return val.split('T')[0];
  if (val.includes(' ')) return val.split(' ')[0];
  return val;
};

const sanitizeTime = (val) => {
  if (typeof val !== 'string' || !val) return val;
  if (val.includes('T')) {
    const timePart = val.split('T')[1];
    if (timePart) return timePart.slice(0, 5);
  }
  if (val.includes(':') && val.length > 5) {
    return val.slice(0, 5);
  }
  return val;
};

const sanitizeDateTime = (val) => {
  if (typeof val !== 'string' || !val) return val;
  if (val.includes('T') || val.includes(' ')) {
    return val.replace(' ', 'T').slice(0, 16);
  }
  return val;
};

// Composant Input
const Input = React.forwardRef(({ className, type, ...props }, ref) => {
  const sanitizedProps = { ...props };

  if (type === 'date') {
    if (typeof sanitizedProps.value === 'string') {
      sanitizedProps.value = sanitizeDate(sanitizedProps.value);
    }
    if (typeof sanitizedProps.defaultValue === 'string') {
      sanitizedProps.defaultValue = sanitizeDate(sanitizedProps.defaultValue);
    }
    if (typeof sanitizedProps.min === 'string') {
      sanitizedProps.min = sanitizeDate(sanitizedProps.min);
    }
    if (typeof sanitizedProps.max === 'string') {
      sanitizedProps.max = sanitizeDate(sanitizedProps.max);
    }
  } else if (type === 'time') {
    if (typeof sanitizedProps.value === 'string') {
      sanitizedProps.value = sanitizeTime(sanitizedProps.value);
    }
    if (typeof sanitizedProps.defaultValue === 'string') {
      sanitizedProps.defaultValue = sanitizeTime(sanitizedProps.defaultValue);
    }
  } else if (type === 'datetime-local') {
    if (typeof sanitizedProps.value === 'string') {
      sanitizedProps.value = sanitizeDateTime(sanitizedProps.value);
    }
    if (typeof sanitizedProps.defaultValue === 'string') {
      sanitizedProps.defaultValue = sanitizeDateTime(sanitizedProps.defaultValue);
    }
  }

  return (
    <input
      type={type}
      className={cn(
        'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/20 focus-visible:border-slate-400 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      ref={ref}
      {...sanitizedProps}
    />
  );
});

Input.displayName = 'Input';

export { Input };
export default Input;

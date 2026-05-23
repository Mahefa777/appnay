import React from 'react';

export function Avatar({ 
  children, 
  className = '', 
  src, 
  alt, 
  fallback,
  ...props 
}) {
  const [imageError, setImageError] = React.useState(false);

  const baseClasses = 'relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full';
  const classes = `${baseClasses} ${className}`;

  if (src && !imageError) {
    return (
      <div className={classes} {...props}>
        <img
          src={src}
          alt={alt || 'Avatar'}
          onError={() => setImageError(true)}
          className="aspect-square h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className={classes} {...props}>
      <div className="flex h-full w-full items-center justify-center rounded-full bg-gray-100">
        <span className="text-sm font-medium text-gray-600">
          {fallback || children || 'U'}
        </span>
      </div>
    </div>
  );
}

export function AvatarFallback({ children, className = '', ...props }) {
  const baseClasses = 'flex h-full w-full items-center justify-center rounded-full bg-gray-100';
  const classes = `${baseClasses} ${className}`;

  return (
    <div className={classes} {...props}>
      <span className="text-sm font-medium text-gray-600">
        {children}
      </span>
    </div>
  );
}

export function AvatarImage({ src, alt, className = '', ...props }) {
  return (
    <img
      src={src}
      alt={alt}
      className={`aspect-square h-full w-full object-cover ${className}`}
      {...props}
    />
  );
}

export default Avatar;

import * as React from "react"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button.jsx"
import { cn } from "@/lib/utils.js"

function CustomDialog({ open, onOpenChange, children }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="fixed inset-0 bg-black/50" 
        onClick={() => onOpenChange(false)}
      />
      <div className="relative z-50 bg-white rounded-xl shadow-lg">
        {children}
      </div>
    </div>
  );
}

function CustomDialogContent({ 
  children, 
  className = "", 
  fullWidth = false, 
  fullHeight = false,
  style = {} 
}) {
  const dialogStyle = {
    ...(fullWidth && { width: 'calc(100vw - 226px)', maxWidth: 'calc(100vw - 226px)' }),
    ...(fullHeight && { height: 'calc(100vh - 76px)', maxHeight: 'calc(100vh - 76px)' }),
    ...style,
  };

  return (
    <div 
      className={cn(
        "overflow-y-auto",
        className
      )}
      style={dialogStyle}
    >
      {children}
    </div>
  );
}

function CustomDialogHeader({ children, className = "" }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {children}
    </div>
  );
}

function CustomDialogTitle({ children, className = "" }) {
  return (
    <h2 className={cn("text-lg font-semibold leading-none tracking-tight", className)}>
      {children}
    </h2>
  );
}

function CustomDialogClose({ onClick }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className="absolute top-2 right-2"
      onClick={onClick}
    >
      <X className="h-4 w-4" />
      <span className="sr-only">Fermer</span>
    </Button>
  );
}

export {
  CustomDialog,
  CustomDialogContent,
  CustomDialogHeader,
  CustomDialogTitle,
  CustomDialogClose,
}

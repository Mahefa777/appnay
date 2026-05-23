import { Toaster as Sonner } from "sonner"

function Toaster() {
  return (
    <Sonner
      theme="system"
      className="toaster group"
      toastOptions={{
        classNameFunction(context) {
          return context.type === "error"
            ? "group toast group-[.toaster]:rounded-lg group-[.toaster]:bg-destructive group-[.toaster]:text-destructive-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg"
            : "group toast group-[.toaster]:rounded-lg group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg"
        },
      }}
      position="bottom-right"
    />
  )
}

export { Toaster }

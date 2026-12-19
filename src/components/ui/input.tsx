import * as React from "react"

import { cn } from "~/utils/utils"

// export interface InputProps
//   extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-quaternary/30 bg-tertiary px-3 py-2 text-sm text-secondary ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-secondary placeholder:text-quaternary/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-palette-blue focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }

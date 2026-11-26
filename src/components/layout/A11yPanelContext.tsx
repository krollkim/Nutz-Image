'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'

/** id of the a11y settings panel, for aria-controls on its toggles. */
export const A11Y_PANEL_ID = 'a11y-panel'

interface A11yPanelState {
  open: boolean
  setOpen: (open: boolean) => void
}

const A11yPanelContext = createContext<A11yPanelState | null>(null)

/**
 * Open state of the a11y panel, shared by its two toggles (the round button in the bottom bar
 * from md up, the icon in the header below md) and by Header, which closes its mobile menu
 * whenever the panel opens.
 */
export function A11yPanelProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return <A11yPanelContext.Provider value={{ open, setOpen }}>{children}</A11yPanelContext.Provider>
}

export function useA11yPanel() {
  const ctx = useContext(A11yPanelContext)
  if (!ctx) throw new Error('useA11yPanel must be used inside A11yPanelProvider')
  return ctx
}

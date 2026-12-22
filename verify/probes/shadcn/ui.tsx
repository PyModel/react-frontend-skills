// The registry components of both bases, reduced to the primitives they compose
// (apps/v4/registry/bases/{base,radix}/ui at shadcn 4.24.1). Classes are left out.
import type { ReactElement, ReactNode } from 'react'
import { AlertDialog as BaseAlertDialog } from '@base-ui/react/alert-dialog'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { AlertDialog as RadixAlertDialog, Dialog as RadixDialog } from 'radix-ui'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeAll, vi } from 'vitest'

afterEach(cleanup)

beforeAll(() => {
  // jsdom lacks these; the primitives call them.
  Element.prototype.scrollIntoView = () => {}
  Element.prototype.hasPointerCapture = () => false
  Element.prototype.releasePointerCapture = () => {}
  Element.prototype.getAnimations ??= () => []
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
})

/** Text of the focused element, or null when nothing has the focus: <body> also contains the text of the page. */
export const focused = () => (document.activeElement === document.body ? null : document.activeElement?.textContent)

interface RootProps { open?: boolean; onOpenChange?: (open: boolean) => void; children?: ReactNode }
interface PartProps { children?: ReactNode }
interface ContentProps extends PartProps { onCloseAutoFocus?: (event: Event) => void }

export interface Kit {
  Root: (props: RootProps) => ReactElement
  Trigger: (props: PartProps) => ReactElement
  /** onCloseAutoFocus exists in Radix only */
  Content: (props: ContentProps) => ReactElement
  Title: (props: PartProps) => ReactElement
  Close: (props: PartProps) => ReactElement
}

export const dialogs: Record<'radix' | 'base', { dialog: Kit; alert: Kit }> = {
  radix: {
    dialog: {
      Root: (props) => <RadixDialog.Root {...props} />,
      Trigger: (props) => <RadixDialog.Trigger {...props} />,
      Content: (props) => <RadixDialog.Portal><RadixDialog.Overlay /><RadixDialog.Content aria-describedby={undefined} {...props} /></RadixDialog.Portal>,
      Title: (props) => <RadixDialog.Title {...props} />,
      Close: (props) => <RadixDialog.Close {...props} />,
    },
    alert: {
      Root: (props) => <RadixAlertDialog.Root {...props} />,
      Trigger: (props) => <RadixAlertDialog.Trigger {...props} />,
      Content: (props) => <RadixAlertDialog.Portal><RadixAlertDialog.Overlay /><RadixAlertDialog.Content aria-describedby={undefined} {...props} /></RadixAlertDialog.Portal>,
      Title: (props) => <RadixAlertDialog.Title {...props} />,
      Close: (props) => <RadixAlertDialog.Cancel {...props} />,
    },
  },
  base: {
    dialog: {
      Root: ({ onOpenChange, ...props }) => <BaseDialog.Root onOpenChange={(open) => onOpenChange?.(open)} {...props} />,
      Trigger: (props) => <BaseDialog.Trigger {...props} />,
      Content: (props) => <BaseDialog.Portal><BaseDialog.Backdrop /><BaseDialog.Popup {...props} /></BaseDialog.Portal>,
      Title: (props) => <BaseDialog.Title {...props} />,
      Close: (props) => <BaseDialog.Close {...props} />,
    },
    alert: {
      Root: ({ onOpenChange, ...props }) => <BaseAlertDialog.Root onOpenChange={(open) => onOpenChange?.(open)} {...props} />,
      Trigger: (props) => <BaseAlertDialog.Trigger {...props} />,
      Content: (props) => <BaseAlertDialog.Portal><BaseAlertDialog.Backdrop /><BaseAlertDialog.Popup {...props} /></BaseAlertDialog.Portal>,
      Title: (props) => <BaseAlertDialog.Title {...props} />,
      Close: (props) => <BaseAlertDialog.Close {...props} />,
    },
  },
}

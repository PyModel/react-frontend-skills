// Typed stand-ins for the reader's own code in the shadcn skill: the components that the CLI copies
// into components/ui, and the app around them. No library names here.
//
// A component that differs between the bases accepts the props of both registry versions (Base UI
// or Radix), because the rules show both. `Ui` fails on a prop that neither of them has.
import type { ComponentProps, ReactNode, RefObject } from 'react'
import type { Accordion as BaseAccordion } from '@base-ui/react/accordion'
import type { AlertDialog as BaseAlertDialog } from '@base-ui/react/alert-dialog'
import type { Avatar as BaseAvatar } from '@base-ui/react/avatar'
import type { Button as BaseButton } from '@base-ui/react/button'
import type { Combobox as BaseCombobox } from '@base-ui/react/combobox'
import type { Dialog as BaseDialog } from '@base-ui/react/dialog'
import type { Drawer as BaseDrawer } from '@base-ui/react/drawer'
import type { Menu as BaseMenu } from '@base-ui/react/menu'
import type { Select as BaseSelect } from '@base-ui/react/select'
import type { Switch as BaseSwitch } from '@base-ui/react/switch'
import type { Tabs as BaseTabs } from '@base-ui/react/tabs'
import type { Accordion as RadixAccordion, AlertDialog as RadixAlertDialog, Dialog as RadixDialog, DropdownMenu as RadixMenu, Select as RadixSelect, Tabs as RadixTabs } from 'radix-ui'
import type { ClassValue } from 'clsx'

type Ui<Props> = (props: Props) => ReactNode
// Both libraries call it with the new state first; Base UI adds a second argument.
type WithBaseCallback<Props> = Omit<Props, 'onOpenChange'> & Pick<BaseDialog.Root.Props, 'onOpenChange'>
type AsChild<Tag extends 'button' | 'span'> = ComponentProps<Tag> & { asChild?: boolean }

// lib/utils.ts
export declare function cn(...inputs: ClassValue[]): string

// components/ui
interface ButtonStyle {
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'destructive' | 'link' | null
  size?: 'default' | 'xs' | 'sm' | 'lg' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg' | null
}
export declare const Button: Ui<(BaseButton.Props | AsChild<'button'>) & ButtonStyle>
export declare function buttonVariants(props?: ButtonStyle & { className?: string }): string
export declare const Badge: Ui<ComponentProps<'span'> & { variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'ghost' | 'link' | null }>
export declare const Input: Ui<ComponentProps<'input'>>
export declare const Spinner: Ui<ComponentProps<'svg'>>
export declare const Skeleton: Ui<ComponentProps<'div'>>
export declare const Switch: Ui<BaseSwitch.Root.Props>
export declare const Avatar: Ui<BaseAvatar.Root.Props & { size?: 'default' | 'sm' | 'lg' }>
export declare const AvatarFallback: Ui<BaseAvatar.Fallback.Props>

export declare const Card: Ui<ComponentProps<'div'> & { size?: 'default' | 'sm' }>
export declare const CardHeader: Ui<ComponentProps<'div'>>
export declare const CardTitle: Ui<ComponentProps<'div'>>
export declare const CardDescription: Ui<ComponentProps<'div'>>
export declare const CardAction: Ui<ComponentProps<'div'>>
export declare const CardContent: Ui<ComponentProps<'div'>>
export declare const CardFooter: Ui<ComponentProps<'div'>>

export declare const Table: Ui<ComponentProps<'table'>>
export declare const TableHeader: Ui<ComponentProps<'thead'>>
export declare const TableBody: Ui<ComponentProps<'tbody'>>
export declare const TableRow: Ui<ComponentProps<'tr'>>
export declare const TableHead: Ui<ComponentProps<'th'>>
export declare const TableCell: Ui<ComponentProps<'td'>>

export declare const Field: Ui<ComponentProps<'div'> & { orientation?: 'vertical' | 'horizontal' | 'responsive' | null }>
export declare const FieldGroup: Ui<ComponentProps<'div'>>
export declare const FieldLabel: Ui<ComponentProps<'label'>>
export declare const FieldError: Ui<ComponentProps<'div'> & { errors?: ({ message?: string } | undefined)[] }>
export declare const InputGroup: Ui<ComponentProps<'div'>>
export declare const InputGroupInput: Ui<ComponentProps<'input'>>
export declare const InputGroupAddon: Ui<ComponentProps<'div'> & { align?: 'inline-start' | 'inline-end' | 'block-start' | 'block-end' | null }>

export declare const Dialog: Ui<BaseDialog.Root.Props | WithBaseCallback<RadixDialog.DialogProps>>
export declare const DialogTrigger: Ui<BaseDialog.Trigger.Props | RadixDialog.DialogTriggerProps>
export declare const DialogContent: Ui<(BaseDialog.Popup.Props | RadixDialog.DialogContentProps) & { showCloseButton?: boolean }>
export declare const DialogHeader: Ui<ComponentProps<'div'>>
export declare const DialogTitle: Ui<BaseDialog.Title.Props>
export declare const AlertDialog: Ui<BaseAlertDialog.Root.Props | WithBaseCallback<RadixAlertDialog.AlertDialogProps>>
export declare const AlertDialogTrigger: Ui<BaseAlertDialog.Trigger.Props | RadixAlertDialog.AlertDialogTriggerProps>
export declare const AlertDialogContent: Ui<BaseAlertDialog.Popup.Props | RadixAlertDialog.AlertDialogContentProps>
export declare const AlertDialogHeader: Ui<ComponentProps<'div'>>
export declare const AlertDialogFooter: Ui<ComponentProps<'div'>>
export declare const AlertDialogTitle: Ui<BaseAlertDialog.Title.Props>
export declare const AlertDialogDescription: Ui<BaseAlertDialog.Description.Props>
export declare const AlertDialogCancel: Ui<BaseAlertDialog.Close.Props | RadixAlertDialog.AlertDialogCancelProps>
export declare const AlertDialogAction: Ui<ComponentProps<'button'>>
export declare const Drawer: Ui<BaseDrawer.Root.Props>
export declare const DrawerTrigger: Ui<BaseDrawer.Trigger.Props>
export declare const DrawerContent: Ui<BaseDrawer.Popup.Props>
export declare const DrawerHeader: Ui<ComponentProps<'div'>>
export declare const DrawerTitle: Ui<BaseDrawer.Title.Props>

export declare const DropdownMenu: Ui<BaseMenu.Root.Props | RadixMenu.DropdownMenuProps>
export declare const DropdownMenuTrigger: Ui<BaseMenu.Trigger.Props | RadixMenu.DropdownMenuTriggerProps>
export declare const DropdownMenuContent: Ui<BaseMenu.Popup.Props | RadixMenu.DropdownMenuContentProps>
export declare const DropdownMenuItem: Ui<BaseMenu.Item.Props | RadixMenu.DropdownMenuItemProps>

export declare const Accordion: Ui<BaseAccordion.Root.Props<string> | RadixAccordion.AccordionSingleProps | RadixAccordion.AccordionMultipleProps>
export declare const AccordionItem: Ui<BaseAccordion.Item.Props | RadixAccordion.AccordionItemProps>
export declare const AccordionTrigger: Ui<BaseAccordion.Trigger.Props>
export declare const AccordionContent: Ui<BaseAccordion.Panel.Props>
export declare const Tabs: Ui<BaseTabs.Root.Props | RadixTabs.TabsProps>
export declare const TabsList: Ui<BaseTabs.List.Props | RadixTabs.TabsListProps>
export declare const TabsTrigger: Ui<BaseTabs.Tab.Props | RadixTabs.TabsTriggerProps>
export declare const TabsContent: Ui<BaseTabs.Panel.Props | RadixTabs.TabsContentProps>

export declare const Select: <Value extends string = string>(props: BaseSelect.Root.Props<Value> | RadixSelect.SelectProps) => ReactNode
export declare const SelectTrigger: Ui<BaseSelect.Trigger.Props | RadixSelect.SelectTriggerProps>
export declare const SelectValue: Ui<BaseSelect.Value.Props | RadixSelect.SelectValueProps>
export declare const SelectContent: Ui<BaseSelect.Popup.Props | RadixSelect.SelectContentProps>
export declare const SelectGroup: Ui<BaseSelect.Group.Props | RadixSelect.SelectGroupProps>
export declare const SelectItem: Ui<BaseSelect.Item.Props | RadixSelect.SelectItemProps>

export declare const Combobox: typeof BaseCombobox.Root
export declare const ComboboxInput: Ui<BaseCombobox.Input.Props & { showTrigger?: boolean; showClear?: boolean }>
export declare const ComboboxContent: Ui<BaseCombobox.Popup.Props>
export declare const ComboboxEmpty: Ui<BaseCombobox.Empty.Props>
export declare const ComboboxList: Ui<BaseCombobox.List.Props>
export declare const ComboboxItem: Ui<BaseCombobox.Item.Props>

// hooks/use-mobile.ts
export declare function useIsMobile(): boolean

// The app
export interface User { id: string; name: string; email: string }
export interface Task { id: string; title: string }
export interface Product { id: string; name: string }
export interface Order { id: string; customer: string; status: string; email: string; amount: string }
export interface Plan { name: string; summary: string; expired: boolean }
export interface LogEntry { id: string; message: string }
export interface Country { code: string; name: string }
export interface ProductImage { id: string; thumbnail: string; alt: string }
export interface FaqEntry { id: string; question: string; answer: string }
export interface TabEntry { id: string; label: string; content: ReactNode }
export interface FormValues { username: string }
export interface ContactValues { name: string; email: string; message: string }
export interface ProfileValues { name: string; email: string }
export interface UserValues { firstName: string; lastName: string; role: string }
export interface CheckoutValues { name: string; coupon: string; items: { price: number; quantity: number }[] }

export declare const countries: Country[]
export declare const roleOptions: { value: string; label: string }[]
export declare const defaultValues: CheckoutValues
export declare function onSubmit(values: unknown): Promise<void>
export declare function onClose(): void
export declare function handleSearch(query: string): void
export declare function isUsernameAvailable(username: string): Promise<boolean>
export declare function createAccount(values: FormValues): Promise<void>
export declare function submitContact(values: ContactValues): Promise<void>
export declare function registerUser(values: { email: string; age: number; website: string }): Promise<void>
export declare function deleteAccount(): void
export declare function fetchUser(id: string): Promise<User>
export declare function fetchAllProducts(): Promise<Product[]>
export declare function fetchProductPage(page: { pageIndex: number; pageSize: number }): Promise<{ rows: Product[]; rowCount: number }>
export declare function searchUsers(query: string, options?: { signal: AbortSignal }): Promise<User[]>
export declare function calculateTotal(items: CheckoutValues['items'], coupon: string): string
export interface AppStore { openNavSections: string[]; setOpenNavSections: (sections: string[]) => void }
export declare function useAppStore(): AppStore
export declare const renameOpen: boolean
export declare function setRenameOpen(open: boolean): void
export declare const confirmOpen: boolean
export declare function setConfirmOpen(open: boolean): void
export declare const openerRef: RefObject<HTMLButtonElement | null>

export declare const TaskItems: Ui<{ tasks: Task[] }>
export declare const ProductRows: Ui<{ rows: Product[] }>
export declare const LogRow: Ui<{ log: LogEntry }>
export declare const UserCard: Ui<{ user: User }>
export declare const UserRow: Ui<{ user: User; isSelected: boolean; onSelect: () => void }>
export declare const UserList: Ui<{ users: User[] }>
export declare const NavSections: Ui<object>
export declare const Thumbnails: Ui<{ images: ProductImage[]; selectedId: string | undefined; onSelect: (id: string) => void }>
export declare const ImageDetails: Ui<{ image: ProductImage | undefined }>
export declare const ProfileForm: Ui<{ onSaved?: () => void }>
export declare const EditUserForm: Ui<{ user: User; onSaved?: () => void }>
export declare const RenameDialog: Ui<{ open: boolean; onOpenChange: (open: boolean) => void }>
export declare const TextField: Ui<{ control: unknown; name: string; label: string }>

export declare const schema: Parameters<typeof import('@hookform/resolvers/zod').zodResolver<FormValues, unknown, FormValues>>[0]
export declare const contactSchema: Parameters<typeof import('@hookform/resolvers/zod').zodResolver<ContactValues, unknown, ContactValues>>[0]
export declare const profileSchema: Parameters<typeof import('@hookform/resolvers/zod').zodResolver<ProfileValues, unknown, ProfileValues>>[0]
export declare const userSchema: Parameters<typeof import('@hookform/resolvers/zod').zodResolver<UserValues, unknown, UserValues>>[0]

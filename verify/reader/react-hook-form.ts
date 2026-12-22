// Typed stand-ins for the reader's own code that the react-hook-form snippets call.
import type { ReactNode } from 'react'
import type { ControllerRenderProps, Resolver, UseFormRegister } from 'react-hook-form'

export interface Task { title: string; priority: 'low' | 'medium' | 'high'; dueDate: string | null }
export interface Item { name: string }
export interface InventoryValues { items: { sku: string }[] }
export interface EmailValues { email: string }

export declare function onSubmit(values: unknown): Promise<void>
export declare function EmailForm(props: { onSave: (values: EmailValues) => void }): ReactNode
export declare function EmailField(): ReactNode
export declare function AddressSection(): ReactNode

export interface User { email: string; name: string }
export declare function fetchUser(id: string): Promise<User>
export declare function Spinner(): ReactNode
export interface ProfileValues { firstName: string; lastName: string }
export interface AccountValues { type: 'personal' | 'business'; company?: string }
export declare const checkUsernameOnServer: Resolver<{ username: string }>
export interface SettingsValues { newsletter: boolean }
export interface BookingValues { startDate: string; endDate: string }
export declare function DatePicker(props: { label: string; value: string; onChange: (value: string) => void; error?: string }): ReactNode
export interface PaymentValues { amount: string; currency: string }
export declare function CurrencyInput(props: ControllerRenderProps<PaymentValues, 'amount'>): ReactNode
export declare function CurrencySelect(props: ControllerRenderProps<PaymentValues, 'currency'>): ReactNode
export declare function formatPhone(digits: string): string
export interface SignupValues { email: string; password: string; name: string }
export interface AddressValues { country: string }
export interface PriceValues { price: number | null; discount: number | null }
export declare function track(event: string, properties: { type: string }): void
export declare const router: { push(path: string): void }
export interface SignupState { fieldErrors: { email?: string } }
export declare function signUp(previous: SignupState, input: unknown): Promise<SignupState>
export declare function isEmailTaken(email: string): Promise<boolean>
export declare function createUser(values: Partial<SignupValues>): Promise<{ id: string; email: string }>
export interface DraftValues { title: string; body: string }
export declare function saveDraft(values: DraftValues): Promise<void>
export declare function sendCode(email: string): Promise<void>
export interface CheckoutValues { paymentMethod: 'card' | 'paypal'; shippingMethod: 'standard' | 'express' }
export declare function ShippingSection(props: { register: UseFormRegister<CheckoutValues> }): ReactNode
export declare function BillingSection(props: { register: UseFormRegister<CheckoutValues> }): ReactNode
export declare function CardFields(props: { register: UseFormRegister<CheckoutValues> }): ReactNode
export declare function PaymentFields(props: { register: UseFormRegister<CheckoutValues> }): ReactNode
export declare function ShippingCost(props: { method: string }): ReactNode
export interface ContactFormValues { name: string }
export interface OrderValues { customer: string; quantity: number; price: number }
export interface CartValues { items: { price: number; quantity: number }[] }
export declare function setStep(step: number): void
export declare function NameSection(): ReactNode
export interface AddressForm { address: { street: string; city: string } }
export interface PasswordValues { password: string; confirm: string }
export interface DateRangeValues { start: string; end: string }

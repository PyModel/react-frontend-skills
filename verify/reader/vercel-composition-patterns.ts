// Typed stand-ins for the reader's own composer code. No library names here.
import type { Context, RefObject } from 'react'

export interface Attachment { id: string; name: string }
export interface ComposerState { input: string; attachments: Attachment[]; isSubmitting: boolean }
export interface ComposerActions {
  update: (updater: (state: ComposerState) => ComposerState) => void
  submit: () => void
}
export interface ComposerMeta { inputRef: RefObject<HTMLInputElement | null> }
export interface ComposerContextValue { state: ComposerState; actions: ComposerActions; meta: ComposerMeta }

export declare const ComposerContext: Context<ComposerContextValue | null>
export declare function useComposer(): ComposerContextValue
export declare const initialState: ComposerState
export declare function useForwardMessage(): (message: ComposerState) => void
export declare function useGlobalChannel(channelId: string): { state: ComposerState } & ComposerActions

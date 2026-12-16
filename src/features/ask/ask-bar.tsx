import { useNavigate } from '@tanstack/react-router'
import { type SubmitEvent, useEffect, useId, useState } from 'react'

import { ASK_MAX_LENGTH } from './ask-prompt'
import { askBeachesFn } from './ask-server'

export const AskExamples = [
  'Cala tranquila con perro',
  'Familiar con chiringuito en el Mar Menor',
  'Arena fina y acceso fácil en Águilas',
  'Salvaje y aislada cerca de Cartagena',
] as const

const TYPE_MS = 45
const ERASE_MS = 18
const HOLD_MS = 2400

/**
 * Types the examples into the placeholder, one after another. The first
 * example is the server-rendered text, and stays put under reduced motion or
 * while `paused`.
 */
function useTypedPlaceholder(
  examples: readonly string[],
  paused: boolean,
): string {
  const [text, setText] = useState(examples[0] ?? '')

  useEffect(() => {
    if (paused || examples.length < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let index = 0
    let length = examples[0]?.length ?? 0
    let isErasing = true
    let timer: ReturnType<typeof setTimeout>

    const step = () => {
      const example = examples[index] ?? ''
      if (isErasing && length === 0) {
        isErasing = false
        index = (index + 1) % examples.length
      } else if (!isErasing && length === example.length) {
        isErasing = true
        timer = setTimeout(step, HOLD_MS)
        return
      } else {
        length += isErasing ? -1 : 1
      }
      setText((examples[index] ?? '').slice(0, length))
      timer = setTimeout(step, isErasing ? ERASE_MS : TYPE_MS)
    }
    timer = setTimeout(step, HOLD_MS)

    return () => {
      clearTimeout(timer)
      // The next run starts from the first example, so the text must match it
      setText(examples[0] ?? '')
    }
  }, [examples, paused])

  return text
}

type AskState = { status: 'idle' } | { status: 'pending' } | { status: 'error' }

/**
 * Free-text search for a hero: the visitor describes a beach and lands on the
 * explorer with the matching filters applied, where each one can be removed.
 */
export function AskBar() {
  const inputId = useId()
  const statusId = useId()
  const navigate = useNavigate()
  const [question, setQuestion] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [state, setState] = useState<AskState>({ status: 'idle' })
  const isPending = state.status === 'pending'
  const placeholder = useTypedPlaceholder(
    AskExamples,
    isFocused || question.length > 0,
  )

  async function ask(text: string) {
    const asked = text.trim()
    if (isPending) return
    if (!asked) {
      void navigate({ to: '/explorar' })
      return
    }
    setState({ status: 'pending' })
    try {
      const answer = await askBeachesFn({ data: { question: asked } })
      await navigate({
        to: '/explorar',
        search: { ...answer.search, ask: asked },
      })
    } catch {
      setState({ status: 'error' })
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    void ask(question)
  }

  return (
    <form className="max-w-2xl" role="search" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor={inputId}>
        Describe la playa que buscas
      </label>
      <div className="relative">
        <input
          aria-describedby={statusId}
          autoComplete="off"
          className="w-full rounded-full border border-white/30 bg-white py-3.5 pr-32 pl-5 text-base text-gray-900 placeholder-gray-600 shadow-lg transition-shadow focus:shadow-xl focus-visible:ring-2 focus-visible:ring-ocean-400 focus-visible:outline-none sm:pr-36 sm:pl-6"
          enterKeyHint="search"
          id={inputId}
          maxLength={ASK_MAX_LENGTH}
          placeholder={`${placeholder}…`}
          readOnly={isPending}
          type="text"
          value={question}
          onBlur={() => {
            setIsFocused(false)
          }}
          onChange={(event) => {
            setQuestion(event.target.value)
            if (state.status === 'error') setState({ status: 'idle' })
          }}
          onFocus={() => {
            setIsFocused(true)
          }}
        />
        <button
          aria-disabled={isPending}
          className="btn-primary absolute inset-y-1.5 right-1.5 inline-flex min-w-24 items-center justify-center gap-2 rounded-full bg-ocean-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:ring-offset-2 focus-visible:outline-none sm:min-w-28 sm:px-5"
          type="submit"
        >
          {isPending ? (
            <>
              <span aria-hidden="true" className="ask-dots">
                <span />
                <span />
                <span />
              </span>
              <span className="sr-only">Buscando</span>
            </>
          ) : (
            <>
              Buscar
              <svg
                aria-hidden="true"
                className="arrow-nudge h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </>
          )}
        </button>
      </div>
      <p
        aria-live="polite"
        className="mt-2 text-sm text-white empty:hidden"
        id={statusId}
        role="status"
      >
        {state.status === 'pending' && 'Leyendo tu búsqueda…'}
        {state.status === 'error' &&
          'No hemos podido leer tu búsqueda. Inténtalo de nuevo o usa los filtros de Todas las playas.'}
      </p>
    </form>
  )
}

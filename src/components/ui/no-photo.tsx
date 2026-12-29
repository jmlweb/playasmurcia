type NoPhotoProps = {
  /** Icon size, in proportion to the surface that holds it */
  iconClassName?: string
}

/** Stands in for a missing photo, so a sparse record reads as intentional. */
export function NoPhoto({ iconClassName = 'h-12 w-12' }: NoPhotoProps) {
  return (
    <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-ocean-700 to-ocean-900">
      <svg
        aria-hidden="true"
        className={`${iconClassName} text-ocean-200`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          d="M3 11c2.483 0 4.345-3 4.345-3s1.862 3 4.345 3c2.483 0 4.345-3 4.345-3s1.862 3 4.345 3"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
        />
        <path
          d="M3 15c2.483 0 4.345-3 4.345-3s1.862 3 4.345 3c2.483 0 4.345-3 4.345-3s1.862 3 4.345 3"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
        />
      </svg>
    </div>
  )
}

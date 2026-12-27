import * as React from "react"

export type Scene = {
  dispose(): void
  /** Stops at a moment, for scripts that look at one. */
  show?(moment?: number): void
}

/**
 * Makes a scene in an element once it is within a screen of being seen. `make`
 * loads the scene's code, so none of it is in the page's first load.
 */
export function useScene<T extends Scene>(
  name: string,
  make: (host: HTMLElement) => Promise<T | null>
) {
  const host = React.useRef<HTMLDivElement>(null)
  const scene = React.useRef<T>(null)
  React.useEffect(() => {
    let gone = false
    const near = new IntersectionObserver(
      (changes) => {
        if (!changes.some((change) => change.isIntersecting)) return
        near.disconnect()
        void make(host.current!).then((made) => {
          if (gone) return made?.dispose()
          scene.current = made
          // Lets a script look at one moment: factoryScenes.studio.show(2).
          const all = ((window as { factoryScenes?: object }).factoryScenes ??=
            {})
          Object.assign(all, { [name]: made })
        })
      },
      { rootMargin: "100% 0px" }
    )
    near.observe(host.current!)
    return () => {
      gone = true
      near.disconnect()
      scene.current?.dispose()
      scene.current = null
    }
  }, [name, make])
  return [host, scene] as const
}

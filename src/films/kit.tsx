// The film stage tools (Scene, T, Draw, enter, glide, spring, camera…) are jim-learn/kit's; each film imports them as "../../kit".
import type { FilmDef } from "jim-learn/kit/films"
import type { Locale } from "@/i18n/locale"

export * from "jim-learn/kit/films"

/** Swap a film's title, captions and transcript lines to Japanese when rendered on a /ja page, keeping the original audio timing. */
export function localizeFilm(
  film: FilmDef,
  locale: Locale,
  titleJa: string,
  captionsJa: string[],
  linesJa: Record<string, string>,
): FilmDef {
  if (locale !== "ja") return film
  return {
    ...film,
    title: titleJa,
    timing: {
      ...film.timing,
      captions: film.timing.captions.map((c, i) => ({ ...c, text: captionsJa[i] ?? c.text })),
      lines: film.timing.lines.map((l) => ({ ...l, text: linesJa[l.id] ?? l.text })),
    },
  }
}

type Nullable<T> = T | null | undefined

export type EqualityArgs<T> = [first: Nullable<T>, second: Nullable<T>, ...others: Nullable<T>[]]

// As in DayOfWeek.equal and ZoneId.equal, null and undefined are distinct values.
export function equalBy<T>([first, ...others]: EqualityArgs<T>, equals: (a: T, b: T) => boolean): boolean {
  return others.every(other => first === other || (first != null && other != null && equals(first, other)))
}

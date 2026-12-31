import {TimeZone} from './TimeZone.js'
import {equalBy, EqualityArgs} from './util/equalBy.js'

export class ZoneOffset extends TimeZone {
  /**
   * @deprecated Use {@link .of} instead.
   */
  constructor(
    private readonly nrOfSeconds: number
  ) {
    super()
  }

  /** Compares offsets by their total number of seconds. */
  public static equal(...values: EqualityArgs<ZoneOffset>): boolean {
    return equalBy(values, (a, b) => a.nrOfSeconds === b.nrOfSeconds)
  }

  public static of({hours, minutes, seconds}: { hours?: number, minutes?: number, seconds?: number }): ZoneOffset {
    return new ZoneOffset(
      (hours ?? 0) * 3600 + (minutes ?? 0) * 60 + (seconds ?? 0)
    )
  }
}
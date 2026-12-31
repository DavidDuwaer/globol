import {ZonedDateTime} from './ZonedDateTime.js'
import {Duration} from './Duration.js'
import {ZoneId, ZoneIdString} from './ZoneId.js'
import {requireValidDate} from './util/requireValidDate.js'
import {requireInt} from './util/requireInt.js'
import {toZoneId} from './util/toZoneId.js'
import {DurationSpec} from './DurationSpec.js'
import {defaults} from './defaults.js'
import {ISOSerializationOptions} from './util/ISOSerializationOptions.js'
import {handleParseEdgeCases} from './handleParseEdgeCases'
import {DayOfMonthNumber, LocalDate, MonthNumber} from './LocalDate'
import {HourNumber, LocalTime, midnight, MinuteNumber} from './LocalTime'
import {LIB_ID} from './util/LIB_ID'
import {equalBy, EqualityArgs} from './util/equalBy.js'

const BRAND = Symbol.for(`${LIB_ID}_Instant`)

export class Instant {
  public static readonly EPOCH = new Instant(0, 0)
  private readonly secondsSinceEpoch: number
  private readonly microsInSecond: number
  private [BRAND] = true

  private constructor(secondsSinceEpoch: number, microsInSecond: number) {
    this.secondsSinceEpoch = requireInt(
      secondsSinceEpoch,
      `Only a whole number allowed for the number of seconds since the epoch; got ${secondsSinceEpoch}`
    )
    this.microsInSecond = requireInt(
      microsInSecond,
      `Only a whole number allowed for the number of microseconds in the current second; got ${microsInSecond}`
    )
  }

  public static of(year: number, month: MonthNumber | number, dayOfMonth: DayOfMonthNumber | number, timeZone: ZoneId | ZoneIdString | string, hour?: HourNumber | number, minute?: MinuteNumber | number): Instant
  public static of(date: LocalDate, timeZone: ZoneId | ZoneIdString | string, time?: LocalTime): Instant
  public static of(jsDate: Date, timeZone: ZoneId | ZoneIdString | string): Instant
  public static of(arg1: Date | LocalDate | number, arg2?: ZoneId | string | number, arg3?: LocalTime | number, timeZone?: ZoneId | string, hour?: number, minute?: number): Instant {
    const zonedDateTime = (() => {
      if (arg1 instanceof Date) {
        return ZonedDateTime.of(arg1, toZoneId(arg2 as ZoneId | string))
      } else if (LocalDate.isInstance(arg1)) {
        return ZonedDateTime.of(arg1, arg2 as ZoneId | string, (arg3 as LocalTime | undefined) ?? midnight)
      } else {
        return ZonedDateTime.of(arg1, arg2 as MonthNumber, arg3 as DayOfMonthNumber, toZoneId(timeZone!), hour ?? 0, minute ?? 0)
      }
    })()
    return zonedDateTime.toInstant()
  }

  public static now() {
    return Instant.ofEpochMilli(Date.now())
  }

  public static parse<PreParseResult extends null | undefined>(string: PreParseResult): PreParseResult
  public static parse(string: string, failSilently?: false): Instant
  public static parse<PreParseResult extends null | undefined>(string: string | PreParseResult, failSilently?: false): Instant | PreParseResult
  public static parse(string: string, failSilently?: boolean): Instant | undefined
  public static parse<PreParseResult extends null | undefined>(string: string | PreParseResult, failSilently?: boolean): Instant | PreParseResult | undefined
  public static parse<PreParseResult extends null | undefined>(string: string | PreParseResult, failSilently = false): Instant | PreParseResult | undefined {
    return handleParseEdgeCases(string, failSilently, 'Instant', string => {
      const date = requireValidDate(
        new Date(string)
      )
      return Instant.ofEpochMilli(date.getTime())
    })
  }

  public static from(date: Date) {
    return Instant.ofEpochMilli(
      requireValidDate(date).getTime()
    )
  }

  public static ofEpochMilli(epochMilli: number) {
    const secondsSinceEpoch = Math.floor(epochMilli / 1000)
    const microsInSecond = (epochMilli % 1000) * 1000
    return new Instant(secondsSinceEpoch, microsInSecond)
  }

  public static ofEpochSecond(epochSecond: number) {
    const validEpochSecond = requireInt(
      epochSecond,
      `Expected valid integer for epoch second, but got ${epochSecond}`
    )
    return new Instant(
      validEpochSecond,
      0
    )
  }

  /**
   * Alias for {@link .plus}
   */
  public add(duration: DurationSpec): Instant
  public add(duration: Duration): Instant
  public add(duration: Duration | DurationSpec): Instant {
    return this.plus(duration)
  }

  public atZone(zoneIdString: ZoneIdString | string): ZonedDateTime
  public atZone(zoneId: ZoneId): ZonedDateTime
  public atZone(timeZone: ZoneId | ZoneIdString | string): ZonedDateTime
  public atZone(arg: ZoneId | ZoneIdString | string): ZonedDateTime {
    return new ZonedDateTime(this.toJS(), toZoneId(arg))
  }

  public plus(duration: DurationSpec): Instant
  public plus(duration: Duration): Instant
  public plus(duration: Duration | DurationSpec): Instant {
    const asDuration = Duration.isInstance(duration)
      ? duration
      : Duration.of(duration)
    return Instant.ofEpochMilli(this.toEpochMilli() + asDuration.asMillis)
  }

  public plusSeconds(secondsToAdd: number) {
    return this.plus(Duration.ofSeconds(
      requireInt(
        secondsToAdd,
        `You must supply a whole number of seconds, got ${secondsToAdd}.`
      )
    ))
  }

  public plusMillis(secondsToAdd: number) {
    return this.plus(Duration.ofMilliseconds(
      requireInt(
        secondsToAdd,
        `You must supply a whole number of seconds, got ${secondsToAdd}.`
      )
    ))
  }

  /**
   * Alias for {@link .minus}
   */
  public subtract(instant: Instant): Duration
  public subtract(duration: DurationSpec): Instant
  public subtract(duration: Duration): Instant
  public subtract(duration: Duration | DurationSpec | Instant): Instant | Duration
  public subtract(other: Duration | DurationSpec | Instant): Instant | Duration {
    return this.minus(other)
  }

  public minus(instant: Instant): Duration
  public minus(duration: DurationSpec): Instant
  public minus(duration: Duration): Instant
  public minus(duration: Duration | DurationSpec | Instant): Instant | Duration
  public minus(other: Duration | DurationSpec | Instant): Instant | Duration {
    if (Instant.isInstance(other)) {
      return Duration.ofMilliseconds(
        this.toEpochMilli() - other.toEpochMilli()
      )
    } else {
      const asDuration = Duration.isInstance(other)
        ? other
        : Duration.of(other)
      return Instant.ofEpochMilli(this.toEpochMilli() - asDuration.asMillis)
    }
  }

  public minusSeconds(secondsToAdd: number) {
    return this.minus(Duration.ofSeconds(
      requireInt(
        secondsToAdd,
        `You must supply a whole number of seconds, got ${secondsToAdd}.`
      )
    ))
  }

  public minusMillis(secondsToAdd: number) {
    return this.minus(Duration.ofMilliseconds(
      requireInt(
        secondsToAdd,
        `You must supply a whole number of seconds, got ${secondsToAdd}.`
      )
    ))
  }

  /**
   * Will return a positive integer if this {@link Instant} is after the {@link Instant}
   * given as argument, negative if before, and 0 if both {@link Instant}s are at exactly the same time
   * (millisecond precision);
   */
  public compareTo(otherInstant: Instant): number {
    return this.toEpochMicro() - otherInstant.toEpochMicro()
  }

  public isAfter(otherInstant: Instant): boolean {
    return this.compareTo(otherInstant) > 0
  }

  public isOnOrAfter(otherInstant: Instant): boolean {
    return this.compareTo(otherInstant) >= 0
  }

  public isBefore(otherInstant: Instant): boolean {
    return this.compareTo(otherInstant) < 0
  }

  public isOnOrBefore(otherInstant: Instant): boolean {
    return this.compareTo(otherInstant) <= 0
  }

  /** Compares two or more nullable instants at full precision. */
  public static equal(...values: EqualityArgs<Instant>): boolean {
    return equalBy(values, (a, b) => a.equals(b))
  }

  /**
   * Returns true if this {@link Instant} occurs at the same time as the {@link Instant} supplied as argument.
   */
  public equals(otherInstant: Instant | null | undefined): boolean {
    if (this === otherInstant)
      return true
    return this.secondsSinceEpoch === otherInstant?.secondsSinceEpoch
      && this.microsInSecond === otherInstant?.microsInSecond
  }

  /**
   * Gets the number of seconds from the Java epoch of 1970-01-01T00:00:00Z, rounded down (the milliseconds in the
   * last second truncated). This returns an integer.
   */
  public toEpochSec(): number {
    return this.secondsSinceEpoch
  }

  /**
   * Gets the number of milliseconds from the Java epoch of 1970-01-01T00:00:00Z. Microseconds, if present, are
   * rounded down, so this method returns an integer.
   */
  public toEpochMilli(): number {
    return this.toEpochMicro() / 1000
  }

  /**
   * In most cases simply a thousandfold of {@link .toEpochMilli()}, this may return a different value than 1000times
   * {@link .toEpochMilli()} if this {@link Instant} was instantiated with a timestamp with sub-millisecond precision.
   */
  public toEpochMicro(): number {
    return this.secondsSinceEpoch * 1000_000 + this.microsInSecond
  }

  /**
   * A string representation of this {@link Instant} in ISO-8601 notation. E.g. "2021-05-16T11:21:32.329Z"
   */
  public toString(options?: ISOSerializationOptions): string {
    const {
      numberOfISO8601SecondDigits: digits
    } = {...defaults, ...options}
    const defaultISOString = this.toJS().toISOString()
    if (digits !== undefined) {
      return defaultISOString
        .replace(
          /\d{2}\.\d{3,}(?=Z$)/,
          num => Number(num)
            .toFixed(digits)
            .padStart(3 + digits, '0')
        )
    } else {
      return defaultISOString
    }
  }

  /**
   * Gets the number of seconds from the Java epoch of 1970-01-01T00:00:00Z, rounded down (the milliseconds in the
   * last second truncated). This returns an integer. Alias of {@link toEpochSec}.
   */
  public getEpochSecond(): number {
    return this.secondsSinceEpoch
  }

  public toJS(): Date {
    return requireValidDate(
      new Date(this.toEpochMilli())
    )
  }

  public static isInstance(value: any): value is Instant {
    return value?.[BRAND]
  }
}

export const now = Instant.now
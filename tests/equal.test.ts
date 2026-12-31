import {assert} from 'chai'
import {
  DayOfWeek, Duration, Instant, LocalDate, LocalDateTime, LocalTime, ZonedDateTime, ZoneId, ZoneOffset
} from '../dist/index.js'

type Nullable<T> = T | null | undefined

function checkEquality<T extends object>(
  type: {equal(first: Nullable<T>, second: Nullable<T>, ...others: Nullable<T>[]): boolean},
  value: T,
  same: T,
  different: T
) {
  describe(value.constructor.name + '.equal', () => {
    it('compares all values, including the last one', () => {
      assert.isTrue(type.equal(value, same))
      assert.isTrue(type.equal(value, same, value))
      assert.isFalse(type.equal(value, different))
      assert.isFalse(type.equal(value, same, different))
    })

    it('keeps null and undefined distinct', () => {
      assert.isTrue(type.equal(null, null, null))
      assert.isTrue(type.equal(undefined, undefined))
      assert.isFalse(type.equal(null, undefined))
      assert.isFalse(type.equal(undefined, undefined, null))
      assert.isFalse(type.equal(value, null))
      assert.isFalse(type.equal(undefined, value))
      assert.isFalse(type.equal(value, same, undefined))
    })
  })
}

checkEquality(DayOfWeek, DayOfWeek.MONDAY, DayOfWeek.parse('MONDAY'), DayOfWeek.TUESDAY)
checkEquality(Duration, Duration.ofHours(1), Duration.ofMinutes(60), Duration.ofMilliseconds(3600001))
checkEquality(Instant, Instant.ofEpochSecond(1), Instant.ofEpochMilli(1000), Instant.ofEpochMilli(1001))
checkEquality(LocalDate, LocalDate.of(2024, 2, 29), LocalDate.parse('2024-02-29'), LocalDate.of(2024, 3, 1))
checkEquality(LocalTime, LocalTime.of(12, 30), LocalTime.of(12, 30, 0), LocalTime.of(12, 30, 0, 1))
checkEquality(
  LocalDateTime,
  LocalDateTime.of(2025, 1, 1, 12, 30),
  LocalDateTime.of(LocalDate.of(2025, 1, 1), LocalTime.of(12, 30)),
  LocalDateTime.of(2025, 1, 2, 12, 30)
)
checkEquality(ZoneId, ZoneId.of('UTC'), ZoneId.of('UTC'), ZoneId.of('Europe/Amsterdam'))
checkEquality(ZoneOffset, ZoneOffset.of({hours: -1}), ZoneOffset.of({minutes: -60}), ZoneOffset.of({seconds: -3599}))
checkEquality(
  ZonedDateTime,
  ZonedDateTime.of(new Date(0), 'UTC'),
  ZonedDateTime.of(new Date(0), ZoneId.of('UTC')),
  ZonedDateTime.of(new Date(1), 'UTC')
)

it('compares the time as well as the date of a LocalDateTime', () => {
  const date = LocalDate.of(2025, 1, 1)
  assert.isFalse(LocalDateTime.equal(
    LocalDateTime.of(date, LocalTime.of(12, 30)),
    LocalDateTime.of(date, LocalTime.of(12, 30, 0, 1))
  ))
})

it('distinguishes the same instant in different zones with the same offset', () => {
  const date = new Date('2025-01-01T00:00:00Z')
  assert.isFalse(ZonedDateTime.equal(ZonedDateTime.of(date, 'UTC'), ZonedDateTime.of(date, 'Europe/London')))
})

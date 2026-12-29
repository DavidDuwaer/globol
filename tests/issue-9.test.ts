import {Duration, Instant, LocalDate} from "../dist/index.js";
import {assert} from "chai";

describe('issue #9', () => {
    describe('Instant.ofEpochMilli before 1970', () => {
        it('keeps a negative epoch millisecond value', () => {
            assert.equal(Instant.ofEpochMilli(-1).toEpochMilli(), -1);
        });

        it('keeps the milliseconds of a parsed pre-1970 timestamp', () => {
            assert.equal(Instant.parse('1969-07-20T20:17:40.500Z').toString(), '1969-07-20T20:17:40.500Z');
            assert.equal(Instant.from(new Date(-1500)).toEpochMilli(), -1500);
        });

        it('orders negative instants with milliseconds correctly', () => {
            assert.isFalse(Instant.ofEpochMilli(-1).isBefore(Instant.ofEpochMilli(-1000)));
            assert.isTrue(Instant.ofEpochMilli(-1000).isBefore(Instant.ofEpochMilli(-1)));
        });

        it('adds and subtracts across the epoch', () => {
            assert.equal(Instant.ofEpochMilli(500).minus({millis: 1000}).toEpochMilli(), -500);
            assert.equal(Instant.ofEpochMilli(-1500).plus({millis: 250}).toEpochMilli(), -1250);
            assert.equal(Instant.ofEpochMilli(-1500).plus(Duration.of({millis: 250})).toEpochMilli(), -1250);
        });

        it('still handles timestamps at and after the epoch', () => {
            assert.equal(Instant.ofEpochMilli(0).toEpochMilli(), 0);
            assert.equal(Instant.ofEpochMilli(1500).toEpochMilli(), 1500);
            assert.equal(Instant.ofEpochMilli(-1000).toEpochMilli(), -1000);
        });
    });

    describe('LocalDate.plus/minus for years 0-99', () => {
        it('does not map years 0-99 to 1900-1999', () => {
            assert.equal(LocalDate.of(50, 1, 1).plus({days: 1}).toString(), '0050-01-02');
            assert.equal(LocalDate.of(50, 1, 2).minus({days: 1}).toString(), '0050-01-01');
        });

        it('rolls over from year 99 into year 100', () => {
            assert.equal(LocalDate.of(99, 12, 31).plus({days: 1}).toString(), '0100-01-01');
            assert.equal(LocalDate.of(100, 1, 1).minus({days: 1}).toString(), '0099-12-31');
        });

        it('rolls over months and leap days in early years', () => {
            assert.equal(LocalDate.of(4, 2, 28).plus({days: 1}).toString(), '0004-02-29');
            assert.equal(LocalDate.of(50, 1, 31).plus({days: 1}).toString(), '0050-02-01');
            assert.equal(LocalDate.of(0, 3, 1).minus({days: 1}).toString(), '0000-02-29');
        });

        it('still handles years of 100 and later', () => {
            assert.equal(LocalDate.of(2021, 1, 31).plus({days: 1}).toString(), '2021-02-01');
            assert.equal(LocalDate.of(1900, 3, 1).minus({days: 1}).toString(), '1900-02-28');
        });
    });
});

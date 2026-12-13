import { describe, expect, it, test } from 'vitest';
import { parseTicketInput, seatsLeftLabel, stepTickets } from './ticketCount';

describe('ticketCount', () => {
  describe('parseTicketInput', () => {
    it('parses "2", " 2 ", and "007" when within seatsAvailable', () => {
      expect(parseTicketInput('2', 18)).toEqual({ ok: true, value: 2 });
      expect(parseTicketInput(' 2 ', 18)).toEqual({ ok: true, value: 2 });
      expect(parseTicketInput('007', 18)).toEqual({ ok: true, value: 7 });
    });

    it('accepts exact seatsAvailable and rejects one more with plural message', () => {
      expect(parseTicketInput('18', 18)).toEqual({ ok: true, value: 18 });
      expect(parseTicketInput('19', 18)).toEqual({
        ok: false,
        message: 'Only 18 seats left',
      });
    });

    it('uses singular "Only 1 seat left" when 1 seat remains', () => {
      expect(parseTicketInput('2', 1)).toEqual({
        ok: false,
        message: 'Only 1 seat left',
      });
    });

    test.each(['', '0', '-1', '1.5', 'abc', '1e2', '+2', '2 3'])(
      'returns "Enter a whole number of at least 1" for invalid input %p',
      (raw) => {
        expect(parseTicketInput(raw, 18)).toEqual({
          ok: false,
          message: 'Enter a whole number of at least 1',
        });
      }
    );

    it('returns "Only N seats left" for a very long digit string', () => {
      expect(parseTicketInput('99999999999999999999999', 12)).toEqual({
        ok: false,
        message: 'Only 12 seats left',
      });
    });
  });

  describe('stepTickets', () => {
    it('increments and decrements within [1, seatsAvailable] bounds', () => {
      expect(stepTickets('2', 1, 18)).toBe(3);
      expect(stepTickets('2', -1, 18)).toBe(1);
      expect(stepTickets('1', -1, 18)).toBe(1);
      expect(stepTickets('18', 1, 18)).toBe(18);
    });

    it('returns 1 for unreadable or below-one input for either delta', () => {
      expect(stepTickets('', 1, 10)).toBe(1);
      expect(stepTickets('', -1, 10)).toBe(1);
      expect(stepTickets('abc', 1, 10)).toBe(1);
      expect(stepTickets('abc', -1, 10)).toBe(1);
      expect(stepTickets('0', 1, 10)).toBe(1);
      expect(stepTickets('0', -1, 10)).toBe(1);
    });

    it('clamps over-limit input to seatsAvailable for either delta', () => {
      expect(stepTickets('99', 1, 5)).toBe(5);
      expect(stepTickets('99', -1, 5)).toBe(5);
    });
  });

  describe('seatsLeftLabel', () => {
    it('formats plural and singular seat counts', () => {
      expect(seatsLeftLabel(18)).toBe('18 seats left');
      expect(seatsLeftLabel(1)).toBe('1 seat left');
      expect(seatsLeftLabel(0)).toBe('0 seats left');
    });
  });
});

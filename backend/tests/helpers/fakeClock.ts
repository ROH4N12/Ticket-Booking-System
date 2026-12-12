import { Clock } from '../../src/utils/clock';

export class FakeClock implements Clock {
  private currentTime: Date;

  constructor(initialTime: Date | string = '2026-12-12T10:00:00.000Z') {
    this.currentTime = new Date(initialTime);
  }

  now(): Date {
    return new Date(this.currentTime.getTime());
  }

  setTime(nextTime: Date | string): void {
    this.currentTime = new Date(nextTime);
  }

  advanceBy(ms: number): void {
    this.currentTime = new Date(this.currentTime.getTime() + ms);
  }
}

/**
 * נעילה: המערכת נפתחת נעולה, ננעלת בלחיצה ואחרי חוסר פעילות (ברירת מחדל 10 דקות, בהגדרות האבטחה).
 * הפעילות מגיעה מהמסך (עכבר ומקלדת). בזמן נעילה המסכים לא מקבלים נתונים.
 */
export class Session {
  private locked = true;
  private last = Date.now();
  private timer?: ReturnType<typeof setInterval>;

  constructor(
    private minutes: () => number,
    private onLock: () => void,
    private now: () => number = Date.now,
  ) {}

  start(): void {
    this.timer = setInterval(() => this.tick(), 15_000);
  }

  stop(): void {
    clearInterval(this.timer);
  }

  tick(): void {
    if (!this.locked && this.now() - this.last > this.minutes() * 60_000) this.lock();
  }

  isLocked(): boolean {
    return this.locked;
  }

  touch(): void {
    this.last = this.now();
  }

  unlock(): void {
    this.locked = false;
    this.touch();
  }

  lock(): void {
    if (this.locked) return;
    this.locked = true;
    this.onLock();
  }
}

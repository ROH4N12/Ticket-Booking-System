declare const process: { env: Record<string, string | undefined> };

export function setup(): void {
  process.env.TZ = 'Asia/Kolkata';
}

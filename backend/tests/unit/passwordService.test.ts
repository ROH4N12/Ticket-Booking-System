import { PasswordService } from '../../src/services/passwordService';

describe('PasswordService', () => {
  const passwordService = new PasswordService();

  it('returns a hash that differs from the plain password', async () => {
    const plain = 'Password123';
    const hash = await passwordService.hash(plain);

    expect(hash).not.toBe(plain);
  });

  it('produces different hashes when hashing the same password twice', async () => {
    const plain = 'Password123';
    const firstHash = await passwordService.hash(plain);
    const secondHash = await passwordService.hash(plain);

    expect(firstHash).not.toBe(secondHash);
  });

  it('returns true when verifying the matching plain password', async () => {
    const plain = 'Password123';
    const hash = await passwordService.hash(plain);

    await expect(passwordService.verify(plain, hash)).resolves.toBe(true);
  });

  it('returns false when verifying a wrong plain password', async () => {
    const hash = await passwordService.hash('Password123');

    await expect(passwordService.verify('WrongPassword', hash)).resolves.toBe(false);
  });
});

// Generates the password line for the content panel's config file.
// Usage:  npm run admin-password
// Then paste the printed value into password_hash in ftc-admin/config.php.
import { pbkdf2Sync, randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline';

const rl = createInterface({ input: process.stdin, output: process.stdout });
rl.question('New panel password (min. 12 characters): ', (pw) => {
  rl.close();
  if (pw.length < 12) {
    console.error('Too short: use at least 12 characters.');
    process.exit(1);
  }
  const iterations = 210000;
  const salt = randomBytes(16);
  const hash = pbkdf2Sync(pw, salt, iterations, 32, 'sha256');
  console.log(`\npassword_hash => 'pbkdf2$sha256$${iterations}$${salt.toString('base64')}$${hash.toString('base64')}',\n`);
});

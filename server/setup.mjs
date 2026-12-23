import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';

const file = '.env.local';
if (existsSync(file) && /^ADMIN_PASSWORD=/m.test(readFileSync(file, 'utf8'))) {
  console.log('An admin password is already configured in .env.local.');
} else {
  appendFileSync(
    file,
    '\nADMIN_PASSWORD=' + randomBytes(24).toString('base64url') + '\n',
    { mode: 0o600 },
  );
  console.log(
    'Generated ADMIN_PASSWORD in .env.local. Restart the server after setup.',
  );
}

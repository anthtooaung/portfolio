import { spawn } from 'node:child_process';

const children = ['server/index.mjs', 'frontend/index.mjs'].map((entry) =>
  spawn(process.execPath, ['--env-file-if-exists=.env.local', entry, ...process.argv.slice(2)], {
    stdio: 'inherit',
  }),
);
function stop() {
  for (const child of children) child.kill();
}
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
for (const child of children) {
  child.on('exit', (code) => {
    if (code) process.exitCode = code;
    if (child === children[1]) stop();
  });
}

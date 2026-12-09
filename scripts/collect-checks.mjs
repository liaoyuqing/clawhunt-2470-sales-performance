// 采集可复现验证日志：逐条执行命令并把输出写成 UTF-8 文本（绝对路径归一为 .）。
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const APP = process.cwd();
const RUNS = [
  { label: 'npm run test', file: 'docs/checks/test-run.log', cmd: 'npx vitest run --reporter=verbose' },
  { label: 'npx tsc --noEmit', file: 'docs/checks/tsc.log', cmd: 'npx tsc --noEmit' },
  { label: 'npm run build', file: 'docs/checks/build.log', cmd: 'npm run build' },
  {
    label: 'roleScope test',
    file: 'evidence/ac4-test-output.txt',
    cmd: 'npx vitest run src/sales/performance/__tests__/roleScope.test.tsx --reporter=verbose',
  },
];

function normalize(text) {
  const windows = APP;
  const posix = APP.split('\\').join('/');
  return text.split(windows).join('.').split(posix).join('.');
}

let failed = false;
for (const run of RUNS) {
  const result = spawnSync(run.cmd, { shell: true, encoding: 'utf8', cwd: APP, maxBuffer: 64 * 1024 * 1024 });
  const body = normalize((result.stdout ?? '') + (result.stderr ?? ''));
  const exitCode = result.status ?? 1;
  writeFileSync(run.file, body + '\nEXIT_CODE=' + exitCode + '\n', 'utf8');
  console.log(run.label + ' -> ' + run.file + ' EXIT_CODE=' + exitCode);
  if (exitCode !== 0) failed = true;
}
process.exit(failed ? 1 : 0);

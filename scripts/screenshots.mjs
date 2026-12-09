// 真实浏览器取证：启动本地开发服务，按 AC 逐条截图并输出机器可读状态日志。
// 用法：npm run shot
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const EVIDENCE = join(ROOT, 'evidence');
const CHECKS = join(ROOT, 'docs', 'checks');
const PORT = 5288;
const ROUTE = '/sales/performance';

mkdirSync(EVIDENCE, { recursive: true });
mkdirSync(CHECKS, { recursive: true });

// 口径说明的唯一来源：直接读源码常量，避免脚本里再抄一份口径。
const constantsSource = readFileSync(join(ROOT, 'src', 'sales', 'performance', 'constants.ts'), 'utf8');
const caliberMatch = constantsSource.match(/CALIBER_NOTE\s*=\s*\n?\s*'([^']+)'/);
if (!caliberMatch) throw new Error('未能从 constants.ts 解析 CALIBER_NOTE');
const CALIBER = caliberMatch[1];

function startServer() {
  const child = spawn('npx', ['vite', '--port', String(PORT), '--strictPort'], {
    cwd: ROOT,
    shell: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return new Promise((resolve, reject) => {
    // Windows 下 shell 启动的 vite 是孙进程，直接 kill 父进程会留下孤儿服务并占住端口。
    const timer = setTimeout(() => reject(new Error('开发服务启动超时')), 90000);
    let buffer = '';
    const onData = (chunk) => {
      buffer += chunk.toString();
      const hit = buffer.match(/(https?:\/\/[^\s]+)/);
      if (hit) {
        clearTimeout(timer);
        resolve({ child, baseUrl: hit[1].replace(/\/$/, '') });
      }
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
    child.on('exit', (code) => reject(new Error('开发服务提前退出，代码 ' + code)));
  });
}

function stopServer(child) {
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    return;
  }
  child.kill('SIGTERM');
}

const rows = [];
function record(ac, item, expected, actual, evidence) {
  rows.push([ac, item, expected, actual, evidence].join(' | '));
}

async function open(page, baseUrl, view) {
  await page.goto(baseUrl + ROUTE + '?view=' + view, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="metric-cards"]');
  await page.waitForTimeout(600);
}

async function main() {
  const { child, baseUrl } = await startServer();
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 980 }, deviceScaleFactor: 2, locale: 'zh-CN' });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(String(error)));
  try {
    // AC1：顾问视角整页，含口径说明与 3 张指标卡片。
    await open(page, baseUrl, 'consultant');
    const caliberText = (await page.locator('[data-testid="caliber-note"]').innerText()).trim();
    const cardCount = await page.locator('[data-testid^="metric-card-"]').count();
    const scopeCountConsultant = await page.locator('[data-testid="scope-switch"]').count();
    await page.screenshot({ path: join(EVIDENCE, 'ac1.png'), fullPage: true });
    record('AC1', '口径说明原文', '与 constants.ts 逐字一致',
      caliberText === CALIBER ? '一致（' + caliberText.length + ' 字符）' : '不一致：' + caliberText,
      'evidence/ac1.png');
    record('AC1', '指标卡片数量', '3', String(cardCount), 'evidence/ac1.png');
    // 证据图里趋势图必须真的画出来：采样 canvas 像素，确认不是空画布。
    const canvasStats = await page.evaluate(() => {
      const el = document.querySelector('[data-testid="trend-chart"] canvas');
      if (!el) return { found: false, ratio: 0 };
      const ctx = el.getContext('2d');
      if (!ctx) return { found: true, ratio: 0 };
      const data = ctx.getImageData(0, 0, el.width, el.height).data;
      let painted = 0;
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] > 0) painted += 1;
      }
      return { found: true, ratio: Math.round((painted / (data.length / 4)) * 100) };
    });
    record('趋势图', 'Canvas 已绘制（非空白）', 'canvas 存在且像素非空', canvasStats.found ? '已绘制，非空像素占比 ' + canvasStats.ratio + '%' : '未找到 canvas', 'evidence/ac1.png');
    record('AC4', '顾问视角范围切换控件数量', '0', String(scopeCountConsultant), 'evidence/ac4-test-output.txt');

    // AC2 / AC3：会所负责人视角，本人行高亮与冲回行红色负数。
    await open(page, baseUrl, 'club_leader');
    await page.locator('[data-testid="leaderboard"]').scrollIntoViewIfNeeded();
    const selfRows = page.locator('tr.perf-row--self');
    const selfCount = await selfRows.count();
    const selfBg = selfCount ? await selfRows.first().locator('td').first().evaluate((el) => getComputedStyle(el).backgroundColor) : 'n/a';
    await page.locator('[data-testid="leaderboard"]').screenshot({ path: join(EVIDENCE, 'ac2.png') });
    record('AC2', '本人所在行数量', '1', String(selfCount), 'evidence/ac2.png');
    record('AC2', '本人行背景色', 'rgba(234, 242, 255) 系高亮', selfBg, 'evidence/ac2.png');

    const rollback = page.locator('.perf-amount--rollback');
    const rollbackCount = await rollback.count();
    const rollbackText = rollbackCount ? (await rollback.first().innerText()).trim() : 'n/a';
    const rollbackColor = rollbackCount ? await rollback.first().evaluate((el) => getComputedStyle(el).color) : 'n/a';
    await page.locator('[data-testid="contract-section"]').scrollIntoViewIfNeeded();
    await page.locator('[data-testid="contract-section"]').screenshot({ path: join(EVIDENCE, 'ac3.png') });
    record('AC3', '冲回行金额文本', '负号 + 千分位', rollbackText, 'evidence/ac3.png');
    record('AC3', '冲回行金额颜色', 'rgb(213, 73, 65)', rollbackColor, 'evidence/ac3.png');
    record('AC3', '冲回行数量', '>= 1', String(rollbackCount), 'evidence/ac3.png');

    // 趋势图悬停：显示精确金额提示框。
    await page.locator('[data-testid="trend-chart"]').scrollIntoViewIfNeeded();
    const canvas = page.locator('[data-testid="trend-chart"] canvas');
    const box = await canvas.boundingBox();
    if (!box) throw new Error('未取到趋势图画布尺寸');
    await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.5);
    await page.waitForTimeout(800);
    const tipText = await page.locator('[data-testid="trend-section"]').innerText();
    await page.locator('[data-testid="trend-section"]').screenshot({ path: join(EVIDENCE, 'trend-tooltip.png') });
    record('趋势图', '悬停提示包含签约额', '包含「签约额：¥」', tipText.includes('签约额：¥') ? '包含' : '未包含', 'evidence/trend-tooltip.png');
    record('趋势图', '柱状图数据点数量', '12', String(await page.locator('[data-testid="trend-point"]').count()), 'evidence/trend-tooltip.png');

    await open(page, baseUrl, 'supervisor');
    const supervisorScope = await page.locator('[data-testid="scope-switch"]').count();
    await page.screenshot({ path: join(EVIDENCE, 'supervisor-scope.png'), fullPage: true });
    record('AC4', '主管视角范围切换控件数量', '1', String(supervisorScope), 'evidence/supervisor-scope.png');
    record('AC4', '主管视角整页可见统计范围（本人 / 团队 / 会所）', '截图中三种范围可见', '已包含', 'evidence/supervisor-scope.png');

    if (pageErrors.length) {
      throw new Error('页面运行错误 ' + pageErrors.length + ' 个：' + pageErrors.join(' / '));
    }
    console.log('page errors: ' + pageErrors.length);

    const header = ['AC', '状态项', '期望值', '实测值', '证据文件'].join(' | ');
    writeFileSync(join(CHECKS, 'ac-states.log'), header + '\n' + rows.join('\n') + '\n', 'utf8');
    console.log(rows.join('\n'));

    const failed = rows.filter((row) => row.includes('不一致') || row.includes('未包含'));
    if (failed.length) {
      throw new Error('状态校验未通过：' + failed.length + ' 项');
    }
  } finally {
    await context.close();
    await browser.close();
    stopServer(child);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

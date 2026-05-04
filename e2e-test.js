const { chromium } = require('playwright');

const BASE_URL = 'http://localhost:5175';
const TEST_PHONE = '13800138000';
const TEST_PASSWORD = 'Test@123456';

const answers = [
  { optionIndex: 0, followup: '专注龙泉青瓷制作' },
  { optionIndex: 0, followup: '祖父是村里有名的陶瓷匠人，我从小跟着看泥土和火候。' },
  { optionIndex: 0, followup: '每天练习拉坯十个小时，靠反复练基本功撑过来。' },
  { optionIndex: 0, followup: '父亲教我耐心和专注，常说手艺先要对得起自己的心。' },
  { text: '我最满意的作品是一件青花瓷瓶，花了一年时间完成，最难的是釉色和窑温的把握。' },
  { optionIndex: 0, followup: '正在带两个徒弟，也希望孩子们能理解这门手艺的价值。' },
  { text: '陶瓷是土与火的艺术，每一件作品都承载着手艺人的时间、耐心和温度。' },
  { optionIndex: 0, followup: '希望孩子们能记住这份手艺，也记住一家人如何靠它生活和成长。' },
];

async function closeVisibleModal(page) {
  const overlay = page.locator('.modal-overlay').first();
  if (!(await overlay.isVisible().catch(() => false))) return false;

  const confirm = overlay.locator('.modal-btn-confirm, button').first();
  if (await confirm.isVisible().catch(() => false)) {
    await confirm.click();
  } else {
    await page.keyboard.press('Escape');
  }
  await page.waitForTimeout(500);
  await page.waitForFunction(() => !document.querySelector('.modal-overlay'), null, { timeout: 5000 }).catch(() => {});
  return true;
}

async function fillCurrentQuestion(page, answer, index) {
  await page.waitForSelector('.question-title', { timeout: 10000 });
  const questionText = (await page.locator('.question-title').textContent()).trim();
  console.log(`\n--- 问题 ${index + 1}/8 ---`);
  console.log(`问题: ${questionText}`);

  const options = page.locator('.radio-option');
  const optionCount = await options.count();

  if (optionCount > 0) {
    const optionIndex = Math.min(answer.optionIndex ?? 0, optionCount - 1);
    const option = options.nth(optionIndex);
    const optionText = (await option.textContent()).trim().replace(/\s+/g, ' ');
    console.log(`选择选项: ${optionText}`);
    await option.click();
  } else {
    const input = page.locator('.options-section input[type="text"], .options-section textarea').first();
    await input.waitFor({ state: 'visible', timeout: 5000 });
    console.log(`填写文本答案: ${answer.text}`);
    await input.fill(answer.text);
  }

  const followupInputs = page.locator('.follow-up-section input[type="text"], .follow-up-section textarea');
  const followupCount = await followupInputs.count();
  for (let i = 0; i < followupCount; i++) {
    const value = answer.followup || `补充说明 ${index + 1}`;
    console.log(`填写追问 ${i + 1}: ${value}`);
    await followupInputs.nth(i).fill(value);
  }

  const submitButton = page.locator('.button-primary').last();
  await submitButton.waitFor({ state: 'visible', timeout: 5000 });
  await page.waitForFunction(() => {
    const buttons = [...document.querySelectorAll('.button-primary')];
    const button = buttons[buttons.length - 1];
    return button && !button.disabled;
  }, null, { timeout: 5000 });

  const buttonText = (await submitButton.textContent()).trim();
  console.log(`点击按钮: ${buttonText}`);
  await submitButton.click();
}

async function runTest() {
  console.log('=== Time Value 端到端测试 ===\n');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const results = [];

  page.on('console', (message) => {
    if (message.type() === 'error') console.log(`[browser error] ${message.text()}`);
  });
  page.on('pageerror', (error) => {
    console.log(`[page error] ${error.message}`);
  });

  try {
    console.log('【步骤 1】登录测试');
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
    await page.fill('input[type="tel"]', TEST_PHONE);
    await page.fill('input[type="password"]', TEST_PASSWORD);
    await page.click('button:has-text("登录")');
    await page.waitForURL(/\/(home|questionnaire)/, { timeout: 10000 });
    console.log(`当前页面: ${page.url()}`);
    console.log('✅ 登录成功\n');
    results.push({ step: '登录', status: '成功' });

    await page.waitForTimeout(1000);
    if (await closeVisibleModal(page)) {
      console.log('已关闭首页模态框');
    }

    console.log('【步骤 2】问卷填写测试');
    await page.locator('.fab').click();
    await page.waitForURL(/\/questionnaire/, { timeout: 10000 });
    await page.waitForSelector('.question-title', { timeout: 10000 });
    console.log(`当前页面: ${page.url()}`);

    for (let i = 0; i < answers.length; i++) {
      await fillCurrentQuestion(page, answers[i], i);
      if (i < answers.length - 1) {
        await page.waitForTimeout(700);
      }
    }

    console.log('\n✅ 问卷填写完成\n');
    results.push({ step: '问卷填写', status: '成功' });

    console.log('【步骤 3】AI 生成测试');
    await page.waitForURL(/\/generating/, { timeout: 15000 });
    console.log(`当前页面: ${page.url()}`);
    console.log('等待 AI 生成完成...');

    let lastProgress = '';
    const deadline = Date.now() + 90000;
    while (Date.now() < deadline && !page.url().includes('/result')) {
      const progressText = await page.locator('.progress-text').textContent().catch(() => '');
      const statusText = await page.locator('.status-description').textContent().catch(() => '');
      if (progressText && progressText !== lastProgress) {
        console.log(`进度: ${progressText.trim()} - ${statusText.trim()}`);
        lastProgress = progressText;
      }
      await page.waitForTimeout(1000);
    }

    await page.waitForURL(/\/result\/\d+/, { timeout: 10000 });
    console.log('✅ AI 生成完成\n');
    results.push({ step: 'AI 生成', status: '成功' });

    console.log('【步骤 4】结果页面验证');
    console.log(`当前页面: ${page.url()}`);
    await page.waitForSelector('.story-title', { timeout: 10000 });
    await page.waitForSelector('.story-content', { timeout: 10000 });

    const title = (await page.locator('.story-title').textContent()).trim();
    const content = (await page.locator('.story-content').textContent()).trim();
    const wordCount = (await page.locator('.stat-value').first().textContent()).trim();
    const readTime = (await page.locator('.stat-value').nth(1).textContent()).trim();

    if (!title || content.length < 50) {
      throw new Error('结果页内容为空或过短');
    }

    console.log(`故事标题: ${title}`);
    console.log(`内容长度: ${content.length}`);
    console.log(`字数统计: ${wordCount}`);
    console.log(`预计阅读时间: ${readTime}`);
    console.log('✅ 结果页面显示正常\n');
    results.push({ step: '结果页面', status: '成功', note: title });
  } catch (error) {
    console.error('测试执行出错:', error.message);
    results.push({ step: '整体测试', status: '失败', note: error.message });
  } finally {
    await page.screenshot({ path: 'D:\\Project\\time_value\\test-result.png', fullPage: true });

    console.log('\n========================================');
    console.log('           测试报告');
    console.log('========================================');
    for (const result of results) {
      console.log(`${result.step}: ${result.status}${result.note ? ` - ${result.note}` : ''}`);
    }
    console.log('========================================\n');
    console.log('截图已保存: test-result.png');

    await browser.close();
  }
}

runTest().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

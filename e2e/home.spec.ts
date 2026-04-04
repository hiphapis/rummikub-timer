import { test, expect } from '@playwright/test'

test.describe('홈 화면', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('페이지 타이틀과 기본 레이아웃이 표시된다', async ({ page }) => {
    await expect(page.getByText('루미큐브 타이머')).toBeVisible()
    await expect(page.getByText('참가자 선택')).toBeVisible()
  })

  test('플레이어 목록이 표시된다', async ({ page }) => {
    // 플레이어 버튼이 1개 이상 렌더링됨
    const playerButtons = page.locator('button').filter({ hasNotText: /게임 시작|랜덤 배정/ })
    await expect(playerButtons.first()).toBeVisible({ timeout: 10000 })
  })

  test('플레이어 아바타 이미지가 로드된다', async ({ page }) => {
    await page.waitForSelector('img', { timeout: 10000 })
    const images = page.locator('img')
    const count = await images.count()
    expect(count).toBeGreaterThan(0)
  })

  test('1명만 선택 시 게임 시작 버튼이 비활성화된다', async ({ page }) => {
    await page.waitForSelector('button', { timeout: 10000 })
    const startBtn = page.getByText('게임 시작')
    await expect(startBtn).toBeDisabled()

    // 첫 번째 플레이어 선택
    const firstPlayer = page.locator('button').filter({ hasText: /^[가-힣]+$/ }).first()
    await firstPlayer.click()
    await expect(startBtn).toBeDisabled()
  })

  test('2명 선택 시 게임 시작 버튼이 활성화된다', async ({ page }) => {
    await page.waitForSelector('button', { timeout: 10000 })
    const playerBtns = page.locator('button').filter({ hasText: /^[가-힣]+$/ })

    await playerBtns.nth(0).click()
    await playerBtns.nth(1).click()

    const startBtn = page.getByText('게임 시작')
    await expect(startBtn).toBeEnabled()
  })

  test('2명 선택 시 게임 순서 UI가 표시된다', async ({ page }) => {
    await page.waitForSelector('button', { timeout: 10000 })
    const playerBtns = page.locator('button').filter({ hasText: /^[가-힣]+$/ })

    await playerBtns.nth(0).click()
    await playerBtns.nth(1).click()

    await expect(page.getByText('게임 순서')).toBeVisible()
    await expect(page.getByText('랜덤 배정')).toBeVisible()
  })

  test('최대 4명까지만 선택된다', async ({ page }) => {
    await page.waitForSelector('button', { timeout: 10000 })
    const playerBtns = page.locator('button').filter({ hasText: /^[가-힣]+$/ })

    // 미선택 버튼만 필터되므로 nth(0)을 4번 클릭 (선택 후 해당 버튼은 목록에서 빠짐)
    for (let i = 0; i < 4; i++) {
      await playerBtns.nth(0).click()
    }

    await expect(page.getByText(/최대/)).toBeVisible()
  })

  test('랜덤 배정 버튼이 동작한다', async ({ page }) => {
    await page.waitForSelector('button', { timeout: 10000 })
    const playerBtns = page.locator('button').filter({ hasText: /^[가-힣]+$/ })

    await playerBtns.nth(0).click()
    await playerBtns.nth(1).click()

    const shuffleBtn = page.getByText('랜덤 배정')
    await expect(shuffleBtn).toBeVisible()
    await shuffleBtn.click() // 클릭 후 에러 없이 동작
  })
})

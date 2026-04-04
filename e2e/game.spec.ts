import { test, expect } from '@playwright/test'

// 게임 시작까지의 공통 setup
async function startGame(page: any) {
  await page.goto('/')
  await page.waitForSelector('button', { timeout: 10000 })

  const playerBtns = page.locator('button').filter({ hasText: /^[가-힣]+$/ })
  await playerBtns.nth(0).click()
  await playerBtns.nth(1).click()

  await page.getByText('게임 시작').click()
  await page.waitForURL('**/game', { timeout: 10000 })
}

test.describe('게임 화면', () => {
  test('게임 화면으로 이동되고 기본 UI가 표시된다', async ({ page }) => {
    await startGame(page)

    // 타이머 숫자 표시
    await expect(page.locator('span').filter({ hasText: /^\d+$/ }).first()).toBeVisible()
    // 게임 종료 버튼
    await expect(page.getByText('게임 종료')).toBeVisible()
  })

  test('현재 플레이어 이름이 표시된다', async ({ page }) => {
    await startGame(page)
    // 현재 플레이어 이름이 상단 칩과 큰 텍스트로 표시됨
    const playerChip = page.locator('div[class*="rounded-full"]').filter({ hasText: /[가-힣]/ }).first()
    await expect(playerChip).toBeVisible({ timeout: 5000 })
  })

  test('타이머 화면에서 플레이어 아바타가 표시된다', async ({ page }) => {
    await startGame(page)
    const images = page.locator('img')
    await expect(images.first()).toBeVisible({ timeout: 10000 })
  })

  test('타이머 버튼 클릭 시 턴이 넘어간다', async ({ page }) => {
    await startGame(page)

    // 현재 플레이어 칩: bg-white (순수 흰색) = 현재 차례 / bg-white/10 = 대기 중
    const currentChip = page.locator('div[class~="bg-white"][class~="rounded-full"]').filter({ hasText: /[가-힣]/ }).first()
    const beforeText = await currentChip.textContent()

    // 타이머 버튼: 숫자(초)가 텍스트인 버튼
    const timerBtn = page.locator('button').filter({ hasText: /^\d+$/ })
    await timerBtn.click()

    // 다음 플레이어로 전환 확인
    await page.waitForTimeout(300)
    const afterText = await page.locator('div[class~="bg-white"][class~="rounded-full"]').filter({ hasText: /[가-힣]/ }).first().textContent()
    expect(afterText).not.toBe(beforeText)
  })

  test('되돌리기 버튼이 렌더링된다', async ({ page }) => {
    await startGame(page)
    await expect(page.getByText('되돌리기')).toBeVisible()
  })

  test('턴 넘긴 후 되돌리기가 활성화된다', async ({ page }) => {
    await startGame(page)

    const undoBtn = page.getByRole('button', { name: /되돌리기/ })

    // 초기에는 비활성화
    await expect(undoBtn).toBeDisabled()

    // 타이머 버튼으로 턴 넘기기
    const timerBtn = page.locator('button').filter({ hasText: /^\d+$/ })
    await timerBtn.click()
    await page.waitForTimeout(300)

    // 턴 넘긴 후 되돌리기 활성화
    await expect(undoBtn).toBeEnabled()
  })

  test('게임 종료 버튼 클릭 시 승자 모달이 표시된다', async ({ page }) => {
    await startGame(page)

    await page.getByText('게임 종료').click()
    // 승자 모달 표시 확인
    await expect(page.getByText(/승자|우승|winner/i).first()).toBeVisible({ timeout: 5000 })
  })

  test('직접 /game 접근 시 홈으로 리다이렉트된다', async ({ page }) => {
    await page.goto('/game')
    await expect(page).toHaveURL('/', { timeout: 10000 })
  })
})

test.describe('게임 종료 플로우', () => {
  test('승자 모달에서 취소 시 게임으로 돌아간다', async ({ page }) => {
    await startGame(page)

    await page.getByText('게임 종료').click()
    await page.waitForTimeout(500)

    // 취소 버튼 클릭
    const cancelBtn = page.getByText(/취소|돌아가기|계속/)
    if (await cancelBtn.isVisible()) {
      await cancelBtn.click()
      await expect(page).toHaveURL(/\/game/)
    }
  })
})

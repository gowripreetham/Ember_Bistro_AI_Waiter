import 'dotenv/config'
import Anthropic from '@anthropic-ai/sdk'
import { SYSTEM_PROMPT } from './backend/src/prompt.js'

// Change only this line when you want a different test file.
const TEST_FILE = './tests/final-tests.js'

// Budget-friendly Claude model to test first.
const MODEL = 'claude-haiku-4-5-20251001'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
})

const { tests } = await import(TEST_FILE)

console.log('Prompt length:', SYSTEM_PROMPT.length)
console.log('Prompt starts with:', SYSTEM_PROMPT.slice(0, 120))
console.log('Prompt contains CRITICAL RULE:', SYSTEM_PROMPT.includes('CRITICAL RULE'))

function normalizeText(value) {
  return String(value || '').toLowerCase()
}

function cleanJsonText(raw) {
  return raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim()
}

function checkExpectedAction(actualAction, expectedAction) {
  const errors = []

  if (expectedAction.action && actualAction.action !== expectedAction.action) {
    errors.push(`Expected action "${expectedAction.action}", got "${actualAction.action}"`)
  }

  if (expectedAction.id !== undefined && actualAction.id !== expectedAction.id) {
    errors.push(`Expected id "${expectedAction.id}", got "${actualAction.id}"`)
  }

  if (expectedAction.itemId && actualAction.itemId !== expectedAction.itemId) {
    errors.push(`Expected itemId "${expectedAction.itemId}", got "${actualAction.itemId}"`)
  }

  if (
    expectedAction.quantity !== undefined &&
    actualAction.quantity !== expectedAction.quantity
  ) {
    errors.push(`Expected quantity "${expectedAction.quantity}", got "${actualAction.quantity}"`)
  }

  if (
    expectedAction.option !== undefined &&
    actualAction.option !== expectedAction.option
  ) {
    errors.push(`Expected option "${expectedAction.option}", got "${actualAction.option}"`)
  }

  if (expectedAction.customizations) {
    const actualCustomizations = actualAction.customizations || []

    for (const expectedCustomization of expectedAction.customizations) {
      const found = actualCustomizations.some((actualCustomization) => {
        const typeMatches = actualCustomization.type === expectedCustomization.type
        const targetMatches = normalizeText(actualCustomization.target).includes(
          normalizeText(expectedCustomization.targetIncludes)
        )

        return typeMatches && targetMatches
      })

      if (!found) {
        errors.push(
          `Missing customization: ${expectedCustomization.type} containing "${expectedCustomization.targetIncludes}"`
        )
      }
    }
  }

  return errors
}

function validateBasicShape(parsed) {
  const errors = []

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    errors.push('Response must be an object, not an array or primitive value')
    return errors
  }

  if (!Array.isArray(parsed.actions)) {
    errors.push('Response.actions is not an array')
  }

  if (typeof parsed.response !== 'string') {
    errors.push('Response.response is not a string')
  }

  return errors
}

function extractTextFromClaudeMessage(message) {
  const textBlocks = message.content.filter((block) => block.type === 'text')
  return textBlocks.map((block) => block.text).join('\n').trim()
}

async function runSingleTest(test) {
  const finalPrompt = SYSTEM_PROMPT.replace('{{CART_STATE}}', test.cartState)

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 1200,
    temperature: 0,
    system: finalPrompt,
    messages: [
      {
        role: 'user',
        content: test.message
      }
    ]
  })

  const raw = extractTextFromClaudeMessage(message)
  const cleaned = cleanJsonText(raw)

  let parsed

  try {
    parsed = JSON.parse(cleaned)
  } catch (error) {
    return {
      passed: false,
      test,
      raw,
      cleaned,
      parsed: null,
      errors: [`Invalid JSON: ${error.message}`]
    }
  }

  const errors = validateBasicShape(parsed)

  if (errors.length === 0) {
    const expectedActions = test.expected.actions
    const actualActions = parsed.actions

    if (actualActions.length !== expectedActions.length) {
      errors.push(
        `Expected ${expectedActions.length} action(s), got ${actualActions.length}`
      )
    }

    const countToCheck = Math.min(actualActions.length, expectedActions.length)

    for (let i = 0; i < countToCheck; i++) {
      const actionErrors = checkExpectedAction(actualActions[i], expectedActions[i])
      errors.push(...actionErrors.map((message) => `Action ${i + 1}: ${message}`))
    }
  }

  return {
    passed: errors.length === 0,
    test,
    raw,
    cleaned,
    parsed,
    errors
  }
}

async function runAllTests() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('Missing ANTHROPIC_API_KEY in .env')
    process.exit(1)
  }

  console.log(`\nRunning ${tests.length} AI stress tests using ${MODEL}`)
  console.log(`Test file: ${TEST_FILE}\n`)

  const results = []

  for (let i = 0; i < tests.length; i++) {
    const test = tests[i]

    process.stdout.write(`Test ${i + 1}/${tests.length}: ${test.name}... `)

    try {
      const result = await runSingleTest(test)
      results.push(result)
      console.log(result.passed ? 'PASS' : 'FAIL')
    } catch (error) {
      results.push({
        passed: false,
        test,
        raw: '',
        cleaned: '',
        parsed: null,
        errors: [`Runtime error: ${error.message}`]
      })

      console.log('FAIL')
    }
  }

  const passedCount = results.filter((result) => result.passed).length
  const failedCount = results.length - passedCount
  const successRate = Math.round((passedCount / results.length) * 100)

  console.log('\n==============================')
  console.log('ANTHROPIC AI TEST REPORT')
  console.log('==============================')
  console.log(`Model: ${MODEL}`)
  console.log(`Test file: ${TEST_FILE}`)
  console.log(`Total tests: ${results.length}`)
  console.log(`Passed: ${passedCount}`)
  console.log(`Failed: ${failedCount}`)
  console.log(`Success rate: ${successRate}%`)

  for (const result of results) {
    console.log('\n------------------------------')
    console.log(`${result.passed ? 'PASS' : 'FAIL'}: ${result.test.name}`)
    console.log(`User message: ${result.test.message}`)

    if (result.passed) {
      console.log('What went right:')
      console.log('- Returned valid JSON after cleanup')
      console.log('- Matched expected cart action(s)')
    } else {
      console.log('\nWhat went wrong:')
      for (const error of result.errors) {
        console.log(`- ${error}`)
      }

      console.log('\nExpected:')
      console.log(JSON.stringify(result.test.expected, null, 2))

      console.log('\nRaw AI response:')
      console.log(result.raw)

      console.log('\nCleaned response:')
      console.log(result.cleaned)
    }
  }

  console.log('\nDone.\n')
}

runAllTests()
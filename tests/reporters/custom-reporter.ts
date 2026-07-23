import type { Reporter, FullConfig, Suite, TestCase, TestResult, FullResult } from '@playwright/test/reporter';

/**
 * Custom Reporter
 * Playwright Feature: Implementing the Reporter interface for custom test output
 */
class CustomReporter implements Reporter {
  private totalTests = 0;
  private passedTests = 0;
  private failedTests = 0;
  private skippedTests = 0;
  private startTime = 0;

  onBegin(config: FullConfig, suite: Suite) {
    this.totalTests = suite.allTests().length;
    this.startTime = Date.now();
    console.log(`\n🚀 TaskFlow Test Suite — ${this.totalTests} tests across ${config.projects.length} projects\n`);
  }

  onTestEnd(test: TestCase, result: TestResult) {
    const duration = `${(result.duration / 1000).toFixed(1)}s`;
    const status = result.status;

    if (status === 'passed') {
      this.passedTests++;
    } else if (status === 'failed' || status === 'timedOut') {
      this.failedTests++;
      console.log(`  ❌ FAIL: ${test.title} (${duration})`);
      if (result.errors.length > 0) {
        console.log(`     → ${result.errors[0].message?.split('\n')[0]}`);
      }
    } else if (status === 'skipped') {
      this.skippedTests++;
    }
  }

  onEnd(result: FullResult) {
    const elapsed = ((Date.now() - this.startTime) / 1000).toFixed(1);
    console.log(`\n${'═'.repeat(60)}`);
    console.log(`  📊 TaskFlow Test Results`);
    console.log(`${'═'.repeat(60)}`);
    console.log(`  ✅ Passed:  ${this.passedTests}`);
    if (this.failedTests > 0) console.log(`  ❌ Failed:  ${this.failedTests}`);
    if (this.skippedTests > 0) console.log(`  ⏭️  Skipped: ${this.skippedTests}`);
    console.log(`  ⏱️  Duration: ${elapsed}s`);
    console.log(`  📋 Status:  ${result.status.toUpperCase()}`);
    console.log(`${'═'.repeat(60)}\n`);
  }
}

export default CustomReporter;

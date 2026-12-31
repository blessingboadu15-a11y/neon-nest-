export interface SandboxRunResult {
  logs: string[];
  error: string | null;
  passedTest?: boolean;
  testResults?: { label: string; passed: boolean; actual: string; expected: string }[];
}

/**
 * Safely executes user JavaScript code inside a locked-down sandboxed iframe
 * (`sandbox="allow-scripts"` — no parent DOM access, no cookies, no storage).
 */
export function runJavaScriptInSandbox(
  code: string,
  options?: {
    testFnSource?: string;
    fnName?: string;
    testCases?: { label: string; args: unknown[]; expected: unknown }[];
  }
): Promise<SandboxRunResult> {
  return new Promise((resolve) => {
    const nonce = `nn_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.style.display = 'none';

    let settled = false;
    const finish = (result: SandboxRunResult) => {
      if (settled) return;
      settled = true;
      window.removeEventListener('message', onMessage);
      window.clearTimeout(timer);
      iframe.remove();
      resolve(result);
    };

    const timer = window.setTimeout(() => {
      finish({
        logs: [],
        error: 'Execution timed out (3s limit). Check for an infinite loop.',
      });
    }, 3000);

    const onMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || data.nonce !== nonce) return;
      finish({
        logs: Array.isArray(data.logs) ? data.logs : [],
        error: typeof data.error === 'string' ? data.error : null,
        passedTest: typeof data.passedTest === 'boolean' ? data.passedTest : undefined,
        testResults: Array.isArray(data.testResults) ? data.testResults : undefined,
      });
    };

    window.addEventListener('message', onMessage);

    const serializedTests = JSON.stringify(options?.testCases || []);
    const fnName = JSON.stringify(options?.fnName || '');
    const testFnSource = JSON.stringify(options?.testFnSource || '');
    const userCodeJson = JSON.stringify(code);

    const srcDoc = `<!doctype html><html><body><script>
      (function() {
        const nonce = ${JSON.stringify(nonce)};
        const logs = [];
        const format = (v) => {
          if (typeof v === 'string') return v;
          try { return JSON.stringify(v); } catch { return String(v); }
        };
        console.log = (...args) => logs.push(args.map(format).join(' '));
        console.warn = (...args) => logs.push('[warn] ' + args.map(format).join(' '));
        console.error = (...args) => logs.push('[error] ' + args.map(format).join(' '));

        let error = null;
        let passedTest = undefined;
        let testResults = undefined;

        try {
          const userCode = ${userCodeJson};
          const tests = ${serializedTests};
          const fnName = ${fnName};
          const testFnSource = ${testFnSource};

          if (tests.length > 0 && fnName) {
            const runner = new Function(userCode + "\\nreturn typeof " + fnName + " === 'function' ? " + fnName + " : null;");
            const targetFn = runner();
            if (!targetFn) {
              throw new Error("Function '" + fnName + "' was not found.");
            }
            testResults = tests.map((tc) => {
              try {
                const actualVal = targetFn.apply(null, tc.args);
                const passed = JSON.stringify(actualVal) === JSON.stringify(tc.expected);
                return { label: tc.label, passed, actual: format(actualVal), expected: format(tc.expected) };
              } catch (err) {
                return { label: tc.label, passed: false, actual: err && err.message ? err.message : String(err), expected: format(tc.expected) };
              }
            });
            passedTest = testResults.every((r) => r.passed);
          } else if (testFnSource) {
            const runner = new Function(userCode + "\\n" + testFnSource);
            passedTest = Boolean(runner());
          } else {
            const runner = new Function(userCode);
            runner();
          }
        } catch (err) {
          error = err && err.message ? err.message : String(err);
        }

        parent.postMessage({ nonce, logs, error, passedTest, testResults }, '*');
      })();
    <\/script></body></html>`;

    iframe.srcdoc = srcDoc;
    document.body.appendChild(iframe);
  });
}

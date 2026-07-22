/**
 * Safe Mathematical Expression Evaluator for Sondh GearMaster Pro
 * Evaluates formula strings with variable substitution without dangerous eval()
 */

export interface MathContext {
  [key: string]: number;
}

export function evaluateFormula(expression: string, context: MathContext): { value: number; error?: string } {
  try {
    // Clean up formula string
    let sanitized = expression
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/\s+/g, '');

    // Substitute variables from context (sort keys by length descending to avoid partial key replacement)
    const sortedKeys = Object.keys(context).sort((a, b) => b.length - a.length);

    for (const key of sortedKeys) {
      const val = context[key];
      if (val !== undefined && !isNaN(val)) {
        // Regex word boundary or token boundary substitution
        const regex = new RegExp(`\\b${key}\\b`, 'g');
        sanitized = sanitized.replace(regex, val.toString());
      }
    }

    // Handle functions: sin, cos, tan, sqrt
    sanitized = sanitized
      .replace(/sin\(([^)]+)\)/gi, (_, arg) => Math.sin((parseSimpleExpr(arg) * Math.PI) / 180).toString())
      .replace(/cos\(([^)]+)\)/gi, (_, arg) => Math.cos((parseSimpleExpr(arg) * Math.PI) / 180).toString())
      .replace(/tan\(([^)]+)\)/gi, (_, arg) => Math.tan((parseSimpleExpr(arg) * Math.PI) / 180).toString())
      .replace(/sqrt\(([^)]+)\)/gi, (_, arg) => Math.sqrt(parseSimpleExpr(arg)).toString());

    // Evaluate basic arithmetic
    const result = parseSimpleExpr(sanitized);

    if (isNaN(result) || !isFinite(result)) {
      return { value: 0, error: 'Division by zero or invalid result' };
    }

    return { value: result };
  } catch (err: any) {
    return { value: 0, error: err.message || 'Formula evaluation error' };
  }
}

/**
 * Parses simple infix mathematical expressions (numbers, +, -, *, /, ^, parens)
 */
function parseSimpleExpr(expr: string): number {
  // Tokenizer
  const tokens: string[] = [];
  let numberBuffer = '';

  for (let i = 0; i < expr.length; i++) {
    const char = expr[i];
    if (/[0-9.]/.test(char)) {
      numberBuffer += char;
    } else {
      if (numberBuffer) {
        tokens.push(numberBuffer);
        numberBuffer = '';
      }
      if ('+-*/^()'.includes(char)) {
        // Handle unary minus
        if (char === '-' && (tokens.length === 0 || '+(*/^'.includes(tokens[tokens.length - 1]))) {
          numberBuffer += '-';
        } else {
          tokens.push(char);
        }
      }
    }
  }
  if (numberBuffer) {
    tokens.push(numberBuffer);
  }

  // Shunting-yard algorithm for infix to postfix
  const outputQueue: string[] = [];
  const operatorStack: string[] = [];
  const precedence: Record<string, number> = {
    '+': 1,
    '-': 1,
    '*': 2,
    '/': 2,
    '^': 3,
  };

  for (const token of tokens) {
    if (!isNaN(parseFloat(token))) {
      outputQueue.push(token);
    } else if (token in precedence) {
      while (
        operatorStack.length > 0 &&
        operatorStack[operatorStack.length - 1] !== '(' &&
        precedence[operatorStack[operatorStack.length - 1]] >= precedence[token]
      ) {
        outputQueue.push(operatorStack.pop()!);
      }
      operatorStack.push(token);
    } else if (token === '(') {
      operatorStack.push(token);
    } else if (token === ')') {
      while (operatorStack.length > 0 && operatorStack[operatorStack.length - 1] !== '(') {
        outputQueue.push(operatorStack.pop()!);
      }
      operatorStack.pop(); // Pop '('
    }
  }

  while (operatorStack.length > 0) {
    outputQueue.push(operatorStack.pop()!);
  }

  // Evaluate postfix RPN
  const evalStack: number[] = [];
  for (const token of outputQueue) {
    if (!isNaN(parseFloat(token))) {
      evalStack.push(parseFloat(token));
    } else {
      const b = evalStack.pop() ?? 0;
      const a = evalStack.pop() ?? 0;
      switch (token) {
        case '+':
          evalStack.push(a + b);
          break;
        case '-':
          evalStack.push(a - b);
          break;
        case '*':
          evalStack.push(a * b);
          break;
        case '/':
          evalStack.push(b === 0 ? NaN : a / b);
          break;
        case '^':
          evalStack.push(Math.pow(a, b));
          break;
      }
    }
  }

  return evalStack.pop() ?? 0;
}

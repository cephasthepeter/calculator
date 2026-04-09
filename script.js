const previousOperandText = document.getElementById("previousOperand");
const currentOperandText = document.getElementById("currentOperand");
const buttons = document.querySelectorAll(".btn");

let expression = "0";
let overwrite = false;

function updateDisplay() {
  currentOperandText.textContent = expression || "0";
  previousOperandText.textContent = "Scientific";
}

function clearAll() {
  expression = "0";
  overwrite = false;
}

function deleteLast() {
  if (overwrite || expression === "Error") {
    clearAll();
    return;
  }
  if (expression.length <= 1) {
    clearAll();
    return;
  }
  expression = expression.slice(0, -1);
  if (expression === "" || expression === "-") {
    clearAll();
  }
}

function appendNumber(number) {
  if (overwrite) {
    expression = number === "." ? "0." : number;
    overwrite = false;
    return;
  }
  if (expression === "0" && number !== ".") {
    expression = number;
  } else {
    expression += number;
  }
}

function appendOperator(operator) {
  if (overwrite) overwrite = false;
  if (/[+\-*/^ ]$/.test(expression)) {
    expression = expression.trim().slice(0, -1);
  }
  expression += ` ${operator} `;
}

function appendParenthesis(value) {
  if (overwrite) overwrite = false;
  if (value === "(") {
    if (expression === "0") {
      expression = "(";
    } else if (/[0-9.)]$/.test(expression)) {
      expression += `*(`;
    } else {
      expression += "(";
    }
  } else {
    expression += ")";
  }
}

function appendFunction(fn) {
  if (overwrite) overwrite = false;
  if (expression === "0") {
    expression = `${fn}(`;
  } else if (/[0-9.)]$/.test(expression)) {
    expression += `*${fn}(`;
  } else {
    expression += `${fn}(`;
  }
}

function appendConstant(value) {
  const constant = value === "π" ? "π" : "e";
  if (overwrite) overwrite = false;
  if (expression === "0") {
    expression = constant;
  } else if (/[0-9.)]$/.test(expression)) {
    expression += `*${constant}`;
  } else {
    expression += constant;
  }
}

function applyPercent() {
  const numeric = parseFloat(expression);
  if (!isNaN(numeric) && /^-?\d+(\.\d+)?$/.test(expression)) {
    expression = formatResult(numeric / 100);
    overwrite = true;
  }
}

function formatResult(value) {
  const stringValue = value.toString();
  if (stringValue.length > 15) {
    return parseFloat(value.toPrecision(12)).toString();
  }
  return stringValue;
}

function evaluateExpression(expr) {
  const sanitized = expr
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/π/g, `(${Math.PI})`)
    .replace(/\be\b/g, `(${Math.E})`)
    .replace(/\blog\(/g, "Math.log10(")
    .replace(/\bln\(/g, "Math.log(")
    .replace(/\bsin\(/g, "Math.sin(")
    .replace(/\bcos\(/g, "Math.cos(")
    .replace(/\btan\(/g, "Math.tan(")
    .replace(/\bsqrt\(/g, "Math.sqrt(")
    .replace(/\^/g, "**");
  return Function(`"use strict"; return ${sanitized}`)();
}

function compute() {
  try {
    const result = evaluateExpression(expression);
    if (!isFinite(result)) throw new Error("Invalid result");
    expression = formatResult(result);
  } catch (error) {
    expression = "Error";
  }
  overwrite = true;
}

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;
    const value = button.dataset.value;
    switch (action) {
      case "number":
        appendNumber(value);
        break;
      case "operator":
        appendOperator(value);
        break;
      case "parenthesis":
        appendParenthesis(value);
        break;
      case "function":
        appendFunction(value);
        break;
      case "constant":
        appendConstant(value);
        break;
      case "equals":
        compute();
        break;
      case "clear":
        clearAll();
        break;
      case "delete":
        deleteLast();
        break;
      case "percent":
        applyPercent();
        break;
    }
    updateDisplay();
  });
});

window.addEventListener("keydown", (event) => {
  if (event.key >= "0" && event.key <= "9") {
    appendNumber(event.key);
  } else if (event.key === ".") {
    appendNumber(".");
  } else if (["+", "-", "*", "/", "^"].includes(event.key)) {
    appendOperator(event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    compute();
  } else if (event.key === "Backspace") {
    deleteLast();
  } else if (event.key === "Escape") {
    clearAll();
  } else if (event.key === "(" || event.key === ")") {
    appendParenthesis(event.key);
  }
  updateDisplay();
});

updateDisplay();

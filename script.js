
const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");
const historyList = document.getElementById("historyList");

let expression = "";
let angleMode = "DEG";

document.querySelectorAll("[data-value]").forEach(button => {
  button.addEventListener("click", () => {
    expression += button.dataset.value;
    updateDisplay();
  });
});

document.getElementById("clear").addEventListener("click", () => {
  expression = "";
  updateDisplay();
  resultDisplay.textContent = "0";
});

document.getElementById("delete").addEventListener("click", () => {
  expression = expression.slice(0, -1);
  updateDisplay();
});

document.getElementById("toggleMode").addEventListener("click", () => {
  angleMode = angleMode === "DEG" ? "RAD" : "DEG";
  document.getElementById("angleMode").textContent = angleMode;
  document.getElementById("toggleMode").textContent =
    angleMode === "DEG" ? "Switch to RAD" : "Switch to DEG";
});

function updateDisplay() {
  expressionDisplay.textContent = expression || "0";
}

function factorial(n) {
  if (!Number.isInteger(n) || n < 0 || n > 170) {
    throw new Error("Factorial requires an integer from 0 to 170");
  }

  let answer = 1;
  for (let i = 2; i <= n; i++) answer *= i;
  return answer;
}

// Converts calculator notation into safe JavaScript math syntax.
// Only approved numeric operators and mathematical functions are allowed.
function calculate(input) {
  let value = input.replace(/\s/g, "");

  value = value.replace(/(\d+(?:\.\d+)?|π|e|!|\))/g, (match, token, offset, full) => {
    const next = full[offset + match.length];

    if (next && /[0-9πe(]/.test(next)) return match + "*";
    return match;
  });

  value = value
    .replace(/π/g, "Math.PI")
    .replace(/\be\b/g, "Math.E")
    .replace(/\^/g, "**")
    .replace(/sqrt\(/g, "Math.sqrt(")
    .replace(/log\(/g, "Math.log10(")
    .replace(/ln\(/g, "Math.log(");

  if (angleMode === "DEG") {
    value = value
      .replace(/sin\(/g, "Math.sin(Math.PI/180*")
      .replace(/cos\(/g, "Math.cos(Math.PI/180*")
      .replace(/tan\(/g, "Math.tan(Math.PI/180*");
  } else {
    value = value
      .replace(/sin\(/g, "Math.sin(")
      .replace(/cos\(/g, "Math.cos(")
      .replace(/tan\(/g, "Math.tan(");
  }

  // Factorial: e.g. 5! becomes factorial(5)
  value = value.replace(/(\d+(?:\.\d+)?|Math\.PI|Math\.E)!/g,
    "factorial($1)");

  // Allow only generated mathematical expressions.
  if (!/^[0-9+\-*/().,%\sA-Za-z_]+$/.test(value)) {
    throw new Error("Invalid expression");
  }

  const allowedNames = [
    "Math.PI", "Math.E", "Math.sqrt", "Math.log10", "Math.log",
    "Math.sin", "Math.cos", "Math.tan", "factorial"
  ];

  const stripped = value.replace(
    /Math\.PI|Math\.E|Math\.sqrt|Math\.log10|Math\.log|Math\.sin|Math\.cos|Math\.tan|factorial/g,
    ""
  );

  if (/[A-Za-z_]/.test(stripped)) throw new Error("Invalid function");

  const answer = Function("factorial", `"use strict"; return (${value})`)(factorial);

  if (!Number.isFinite(answer)) throw new Error("Math error");

  return Number(answer.toFixed(10));
}

document.getElementById("calculate").addEventListener("click", () => {
  if (!expression) return;

  try {
    const answer = calculate(expression);

    resultDisplay.textContent = answer;
    const item = document.createElement("li");
    item.textContent = `${expression} = ${answer}`;
    historyList.prepend(item);

    expression = String(answer);
    updateDisplay();
  } catch (error) {
    resultDisplay.textContent = "Invalid expression";
  }
});

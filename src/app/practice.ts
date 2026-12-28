// Practice for each idea. The first ideas have exercises we wrote and tested ourselves.
// For every other idea, Sarvam writes them, and the browser runs the answer to be sure that it works.

import { runPython } from "./python";

export type Task = {
  title: string;
  task: string;
  starter: string;
  solution: string;
  hint: string;
  goal?: string; // what the finished code should print
};

export type Practice = { kind: "code"; tasks: Task[] } | { kind: "write"; tasks: Task[] };

const code = (...tasks: Task[]): Practice => ({ kind: "code", tasks });

export const OURS: Record<string, Practice> = {
  "Storing things in Python": code(
    {
      title: "Run it",
      task: "Your rover has a name and a battery. Press Run and see what Python prints.",
      starter: 'name = "Asha"\nbattery = 80\n\nprint(name)\nprint("Battery left:", battery)',
      solution: 'name = "Asha"\nbattery = 80\n\nprint(name)\nprint("Battery left:", battery)',
      hint: "You don't need to change anything. Just press Run.",
      goal: "Asha\nBattery left: 80",
    },
    {
      title: "Finish it",
      task: "The rover drove for an hour and used 15. Work out what is left, and store it in left.",
      starter: "battery = 80\nused = 15\n\nleft = ___\n\nprint(left)",
      solution: "battery = 80\nused = 15\n\nleft = battery - used\n\nprint(left)",
      hint: "Take used away from battery. Use the names, not the numbers.",
      goal: "65",
    },
    {
      title: "Your turn",
      task: "Make a list called distances with 4, 7 and 2 in it. Print the list, then print the last number in it.",
      starter: "# Write your code here\n",
      solution: "distances = [4, 7, 2]\nprint(distances)\nprint(distances[-1])",
      hint: "A list uses square brackets. distances[-1] is the last thing in it.",
      goal: "[4, 7, 2]\n2",
    },
  ),
  "Loops and functions": code(
    {
      title: "Run it",
      task: "A loop does the same thing for everything in a list. Press Run.",
      starter: "distances = [4, 7, 2]\n\nfor d in distances:\n    print(\"Drove\", d, \"metres\")",
      solution: "distances = [4, 7, 2]\n\nfor d in distances:\n    print(\"Drove\", d, \"metres\")",
      hint: "The lines that belong to the loop are pushed in by four spaces.",
      goal: "Drove 4 metres\nDrove 7 metres\nDrove 2 metres",
    },
    {
      title: "Finish it",
      task: "Add up all the distances. Each time round, total should grow by d.",
      starter: "distances = [4, 7, 2]\ntotal = 0\n\nfor d in distances:\n    total = ___\n\nprint(total)",
      solution: "distances = [4, 7, 2]\ntotal = 0\n\nfor d in distances:\n    total = total + d\n\nprint(total)",
      hint: "The new total is the old total plus d.",
      goal: "13",
    },
    {
      title: "Your turn",
      task: "Write a function called double that takes x and gives back 2 times x. Then print double(5) and double(12).",
      starter: "def double(x):\n    # Write one line here\n    pass\n\nprint(double(5))\nprint(double(12))",
      solution: "def double(x):\n    return 2 * x\n\nprint(double(5))\nprint(double(12))",
      hint: "Swap pass for a line that starts with return.",
      goal: "10\n24",
    },
  ),
  "Tables of numbers": code(
    {
      title: "Run it",
      task: "A tiny picture is a table of numbers. 0 is dark and 9 is bright. Press Run to see it.",
      starter:
        'picture = [\n    [0, 9, 0],\n    [9, 9, 9],\n    [0, 9, 0],\n]\n\nfor row in picture:\n    print(" ".join("#" if n > 5 else "." for n in row))',
      solution:
        'picture = [\n    [0, 9, 0],\n    [9, 9, 9],\n    [0, 9, 0],\n]\n\nfor row in picture:\n    print(" ".join("#" if n > 5 else "." for n in row))',
      hint: "Each # is a bright number.",
      goal: ". # .\n# # #\n. # .",
    },
    {
      title: "Finish it",
      task: "Get the number in the middle of the picture. Counting starts at 0.",
      starter: "picture = [\n    [1, 2, 3],\n    [4, 5, 6],\n    [7, 8, 9],\n]\n\nmiddle = picture[___][___]\nprint(middle)",
      solution: "picture = [\n    [1, 2, 3],\n    [4, 5, 6],\n    [7, 8, 9],\n]\n\nmiddle = picture[1][1]\nprint(middle)",
      hint: "The first row is row 0, so the middle row is row 1. Columns work the same way.",
      goal: "5",
    },
    {
      title: "Your turn",
      task: "Multiply each number in a by the number at the same place in b, and add up the results. This small sum is inside almost every AI model.",
      starter: "a = [1, 2, 3]\nb = [4, 5, 6]\n\n# Print 1*4 + 2*5 + 3*6 using a loop\n",
      solution: "a = [1, 2, 3]\nb = [4, 5, 6]\n\ntotal = 0\nfor i in range(3):\n    total = total + a[i] * b[i]\nprint(total)",
      hint: "Start with total = 0. Loop with for i in range(3), and use a[i] and b[i].",
      goal: "32",
    },
  ),
  "Learning from examples": code(
    {
      title: "Run it",
      task: "A model is a guess with a number inside it. Here the number is w. Press Run, then change w and run it again.",
      starter: "hours = [1, 2, 3]\nmarks = [10, 20, 30]\n\nw = 7\n\nfor h, m in zip(hours, marks):\n    guess = w * h\n    print(\"guess\", guess, \"real\", m)",
      solution: "hours = [1, 2, 3]\nmarks = [10, 20, 30]\n\nw = 7\n\nfor h, m in zip(hours, marks):\n    guess = w * h\n    print(\"guess\", guess, \"real\", m)",
      hint: "Which w makes every guess right? Try 10.",
    },
    {
      title: "Finish it",
      task: "Measure how wrong the model is. Square each miss, so that a miss above and a miss below both count.",
      starter: "hours = [1, 2, 3]\nmarks = [10, 20, 30]\nw = 7\n\nerror = 0\nfor h, m in zip(hours, marks):\n    miss = w * h - m\n    error = error + ___\n\nprint(error)",
      solution: "hours = [1, 2, 3]\nmarks = [10, 20, 30]\nw = 7\n\nerror = 0\nfor h, m in zip(hours, marks):\n    miss = w * h - m\n    error = error + miss * miss\n\nprint(error)",
      hint: "Squaring a number means multiplying it by itself.",
      goal: "126",
    },
    {
      title: "Your turn",
      task: "Let the computer search. Try every w from 0 to 20 and print the one with the smallest error.",
      starter: "hours = [1, 2, 3]\nmarks = [12, 24, 36]\n\ndef error(w):\n    return sum((w * h - m) ** 2 for h, m in zip(hours, marks))\n\nbest = 0\nfor w in range(21):\n    # If this w is better than best, keep it\n    pass\n\nprint(best)",
      solution: "hours = [1, 2, 3]\nmarks = [12, 24, 36]\n\ndef error(w):\n    return sum((w * h - m) ** 2 for h, m in zip(hours, marks))\n\nbest = 0\nfor w in range(21):\n    if error(w) < error(best):\n        best = w\n\nprint(best)",
      hint: "Compare error(w) with error(best). If it is smaller, set best = w.",
      goal: "12",
    },
  ),
  "Neural networks": code(
    {
      title: "Run it",
      task: "One neuron multiplies its inputs by weights, adds them up, and stays quiet if the answer is below zero. Press Run.",
      starter: "def neuron(inputs, weights, bias):\n    total = bias\n    for x, w in zip(inputs, weights):\n        total = total + x * w\n    return max(0, total)\n\nprint(neuron([1, 2], [3, 1], 0))\nprint(neuron([1, 2], [-3, 1], 0))",
      solution: "def neuron(inputs, weights, bias):\n    total = bias\n    for x, w in zip(inputs, weights):\n        total = total + x * w\n    return max(0, total)\n\nprint(neuron([1, 2], [3, 1], 0))\nprint(neuron([1, 2], [-3, 1], 0))",
      hint: "The second neuron gets a total of -1, so it gives 0.",
      goal: "5\n0",
    },
    {
      title: "Finish it",
      task: "Make this neuron say 1 only when both inputs are 1. Change the bias.",
      starter: "def neuron(a, b, bias):\n    return max(0, a + b + bias)\n\nbias = ___\n\nprint(neuron(0, 0, bias))\nprint(neuron(1, 0, bias))\nprint(neuron(1, 1, bias))",
      solution: "def neuron(a, b, bias):\n    return max(0, a + b + bias)\n\nbias = -1\n\nprint(neuron(0, 0, bias))\nprint(neuron(1, 0, bias))\nprint(neuron(1, 1, bias))",
      hint: "With both on, a + b is 2. You want 2 + bias to be 1.",
      goal: "0\n0\n1",
    },
    {
      title: "Your turn",
      task: "Join neurons into a layer. Give the same inputs to every set of weights, and print the list of answers.",
      starter: "def neuron(inputs, weights):\n    total = sum(x * w for x, w in zip(inputs, weights))\n    return max(0, total)\n\ninputs = [1, 2]\nlayer = [[1, 1], [2, 0], [0, -1]]\n\nanswers = []\n# Loop over layer and add each neuron's answer to the list\n\nprint(answers)",
      solution: "def neuron(inputs, weights):\n    total = sum(x * w for x, w in zip(inputs, weights))\n    return max(0, total)\n\ninputs = [1, 2]\nlayer = [[1, 1], [2, 0], [0, -1]]\n\nanswers = []\nfor weights in layer:\n    answers.append(neuron(inputs, weights))\n\nprint(answers)",
      hint: "for weights in layer: then use answers.append( ... )",
      goal: "[3, 2, 0]",
    },
  ),
  Backpropagation: code(
    {
      title: "Run it",
      task: "The model asks: if I make w a little bigger, does the error go up or down? Press Run.",
      starter: "def error(w):\n    return (w * 2 - 10) ** 2\n\nw = 3\nstep = 0.001\nslope = (error(w + step) - error(w)) / step\n\nprint(\"error\", error(w))\nprint(\"slope\", round(slope))",
      solution: "def error(w):\n    return (w * 2 - 10) ** 2\n\nw = 3\nstep = 0.001\nslope = (error(w + step) - error(w)) / step\n\nprint(\"error\", error(w))\nprint(\"slope\", round(slope))",
      hint: "The slope is below zero. So making w bigger makes the error smaller.",
      goal: "error 16\nslope -16",
    },
    {
      title: "Finish it",
      task: "Take 20 small steps against the slope, and watch w find the right answer.",
      starter: "def slope(w):\n    return 4 * (w * 2 - 10)\n\nw = 0\nfor turn in range(20):\n    w = w - 0.1 * ___\n\nprint(round(w, 2))",
      solution: "def slope(w):\n    return 4 * (w * 2 - 10)\n\nw = 0\nfor turn in range(20):\n    w = w - 0.1 * slope(w)\n\nprint(round(w, 2))",
      hint: "Use the slope at the w we have right now: slope(w).",
      goal: "5.0",
    },
    {
      title: "Your turn",
      task: "Two weights work in a chain: guess = b * (a * x). Work out the slope for a. It is 2 * miss, times b, times x.",
      starter: "x, a, b, real = 2, 3, 4, 20\n\nguess = b * (a * x)\nmiss = guess - real\n\nslope_b = 2 * miss * (a * x)\nslope_a = 0  # change this line\n\nprint(slope_b, slope_a)",
      solution: "x, a, b, real = 2, 3, 4, 20\n\nguess = b * (a * x)\nmiss = guess - real\n\nslope_b = 2 * miss * (a * x)\nslope_a = 2 * miss * b * x\n\nprint(slope_b, slope_a)",
      hint: "Going backwards through the chain, you first pass b, and then x.",
      goal: "48 64",
    },
  ),
  "Convolutional networks": code(
    {
      title: "Run it",
      task: "A small window slides along a row of pixels and looks for a jump from dark to bright. Press Run.",
      starter: "row = [0, 0, 0, 9, 9, 9]\nwindow = [-1, 1]\n\nfound = []\nfor i in range(len(row) - 1):\n    found.append(row[i] * window[0] + row[i + 1] * window[1])\n\nprint(found)",
      solution: "row = [0, 0, 0, 9, 9, 9]\nwindow = [-1, 1]\n\nfound = []\nfor i in range(len(row) - 1):\n    found.append(row[i] * window[0] + row[i + 1] * window[1])\n\nprint(found)",
      hint: "The 9 shows where the edge is.",
      goal: "[0, 0, 9, 0, 0]",
    },
    {
      title: "Finish it",
      task: "Now slide a 2 by 2 window over a picture. Add the four numbers under the window.",
      starter: "picture = [\n    [1, 1, 0],\n    [1, 1, 0],\n    [0, 0, 0],\n]\n\nfor r in range(2):\n    line = []\n    for c in range(2):\n        total = picture[r][c] + picture[r][c + 1] + ___ + ___\n        line.append(total)\n    print(line)",
      solution: "picture = [\n    [1, 1, 0],\n    [1, 1, 0],\n    [0, 0, 0],\n]\n\nfor r in range(2):\n    line = []\n    for c in range(2):\n        total = picture[r][c] + picture[r][c + 1] + picture[r + 1][c] + picture[r + 1][c + 1]\n        line.append(total)\n    print(line)",
      hint: "The two missing numbers are in the next row down, which is r + 1.",
      goal: "[4, 2]\n[2, 1]",
    },
    {
      title: "Your turn",
      task: "After the window has moved, keep only the strongest answer from each pair. This makes the picture smaller. Print the new list.",
      starter: "found = [3, 8, 1, 0, 5, 6]\n\nsmaller = []\n# Look at pairs: (3, 8), (1, 0), (5, 6)\n\nprint(smaller)",
      solution: "found = [3, 8, 1, 0, 5, 6]\n\nsmaller = []\nfor i in range(0, len(found), 2):\n    smaller.append(max(found[i], found[i + 1]))\n\nprint(smaller)",
      hint: "range(0, len(found), 2) jumps two at a time. max(a, b) keeps the bigger one.",
      goal: "[8, 1, 6]",
    },
  ),
};

const saved = new Map<string, Practice>();

// Gets the exercises for an idea.
export async function getPractice(
  idea: { title: string; line: string },
  topic: string,
  level: string,
): Promise<Practice> {
  if (OURS[idea.title]) return OURS[idea.title];
  const key = `${topic}|${idea.title}|${level}`;
  const old = saved.get(key);
  if (old) return old;
  const response = await fetch("/api/practice", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: idea.title, line: idea.line, topic, level }),
  });
  if (!response.ok) throw new Error(`/api/practice answered ${response.status}`);
  const practice = (await response.json()) as Practice;
  if (practice.kind === "code") {
    // Run every answer. If one doesn't work, leave that exercise out.
    const tasks: Task[] = [];
    for (const task of practice.tasks) {
      const { output, error } = await runPython(task.solution);
      if (!error && output.trim()) tasks.push({ ...task, goal: output });
    }
    if (!tasks.length) throw new Error("None of the exercises worked");
    practice.tasks = tasks;
  }
  saved.set(key, practice);
  return practice;
}

// Asks for help with an answer. For code, the browser has already checked it.
export async function askCoach(body: {
  kind: "code" | "write";
  task: string;
  answer: string;
  output?: string;
  goal?: string;
  language: string;
  level: string;
}): Promise<{ good: boolean; say: string }> {
  const response = await fetch("/api/coach", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`/api/coach answered ${response.status}`);
  return response.json();
}

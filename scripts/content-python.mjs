// Python track content. Each lesson: what (paragraphs), code, breakdown
// (line-by-line "what does what"), mistakes, challenge. Keep code short & runnable.
export const pythonTrack = {
  id: "python",
  title: "Python",
  tagline: "From first variable to clean, typed, async code.",
  accent: "amber",
  modules: [
    {
      slug: "variables-and-types",
      title: "Variables & Types",
      level: "Beginner", order: 1, minutes: 25,
      description: "Names that point at values, the built-in types, and how Python figures types out for you.",
      lessons: [
        {
          slug: "values-names-and-types", title: "Values, Names & Types", minutes: 12,
          what: [
            "A variable is not a box — it is a sticky label stuck onto a value. `name = \"Aisha\"` creates the string value \"Aisha\" and binds the name `name` to it. Rebinding the name just moves the label; the old value is left for Python's garbage collector.",
            "Every value has a type: `int`, `float`, `str`, `bool`, `NoneType`, and more. Types matter because they decide what you can do — you can add two ints, but adding an int to a string raises a `TypeError`. Use `type(x)` (or `isinstance(x, int)`) whenever you are unsure.",
          ],
          filename: "greeting.py",
          code: `name = "Aisha"          # str
age = 16             # int
height = 1.68        # float
is_student = True    # bool

print(name, "is", age, "years old")
print(type(age), type(height), type(is_student))

age = age + 1        # rebind: label now points at 17
print("Next year:", age)`,
          breakdown: [
            ["name = \"Aisha\"", "Creates a string value and binds the name `name` to it. No type is declared — Python infers `str`."],
            ["age = 16  /  height = 1.68", "`16` is an `int`, `1.68` is a `float`. The dot is what makes it floating-point, not the size of the number."],
            ["is_student = True", "Booleans are `True`/`False` with a capital first letter. They behave like 1/0 in arithmetic, but read them as yes/no."],
            ["print(type(age), …)", "`type()` shows the type of the bound value. Print it liberally while learning — guessing is slower than asking."],
            ["age = age + 1", "Reads the current value (16), builds a NEW int (17), rebinds `age` to it. The old 17… er, 16, is now unreferenced."],
          ],
          mistakes: [
            "Using `=` inside a condition (`if age = 18:`) — that is assignment; comparisons use `==`.",
            "Expecting `age + \" years\"` to work — Python never auto-converts types. Use an f-string: `f\"{age} years\"`.",
            "Naming with spaces or digits first (`my var`, `2fast`) — names must be valid identifiers; use snake_case.",
          ],
          challenge: "Create three variables about yourself (a name, a city, a number). Print a sentence like “Aisha lives in Tashkent and likes 7.” Then print each variable's type.",
        },
        {
          slug: "strings-numbers-booleans", title: "Strings, Numbers & Booleans", minutes: 13,
          what: [
            "Strings are sequences of characters: you can slice them (`text[0]`, `text[2:5]`), measure them (`len`), and transform them (`.upper()`, `.strip()`). Numbers come in `int` and `float` flavours, and Python's operators include `//` (floor division) and `%` (remainder) — both beginners constantly need.",
            "F-strings are the modern way to build display text: `f\"{name} scored {score:.1f}\"` embeds expressions and even formats them (`.1f` = one decimal place). Prefer them over `+` concatenation, which forces every piece to already be a string.",
          ],
          filename: "strings.py",
          code: `topic = "Python"
score = 87.456

print(topic.upper())        # PYTHON
print(topic[0], topic[-1])  # P  n
print(topic[2:4])           # th

print(f"{topic} score: {score:.1f}")  # Python score: 87.5
print(17 // 5, 17 % 5)                # 3 2
print(len(topic))                     # 6`,
          breakdown: [
            ["topic.upper()", "Strings are immutable: methods return NEW strings, they don't edit in place. You must use the return value."],
            ["topic[0]  /  topic[-1]", "Indexing starts at 0; `-1` means “last character”. Indices are positions, not counts."],
            ["topic[2:4]", "Slicing takes characters 2 and 3 — the end index is EXCLUSIVE. `2:4` never includes index 4."],
            ["f\"{score:.1f}\"", "Format spec `.1f`: f = fixed-point float, 1 = one digit after the point. Rounds, doesn't truncate."],
            ["17 // 5  and  17 % 5", "`//` discards the remainder (3); `%` keeps only the remainder (2). Together they recover dividend = q×divisor + r."],
          ],
          mistakes: [
            "Writing `topic.upper()` on its own line and expecting `topic` to change — assign it back: `topic = topic.upper()`.",
            "Off-by-one slicing: expecting `topic[0:6]` on a 6-char string to fail — it won't; slices are forgiving and clamp.",
            "Mixing `/` (always float) with `//` (floor): `17 / 5 == 3.4` but `17 // 5 == 3`.",
          ],
          challenge: "Ask for a word (hard-code one). Print it reversed using slicing, its length, and a sentence built with an f-string that includes a float formatted to 2 decimals.",
        },
      ],
    },
    {
      slug: "control-flow",
      title: "Control Flow",
      level: "Beginner", order: 2, minutes: 35,
      description: "Decide with if/elif/else, repeat with for and while, and steer loops with break and continue.",
      lessons: [
        {
          slug: "conditions-if-elif-else", title: "Conditions: if / elif / else", minutes: 11,
          what: [
            "Programs that only run top-to-bottom are scripts; programs that branch are software. An `if` block runs only when its condition is truthy. `elif` chains check alternatives in order, and `else` catches everything left. The moment one branch runs, Python skips the rest of that chain.",
            "Comparisons (`==`, `!=`, `<`, `>=`) produce booleans, and `and` / `or` / `not` combine them with short-circuit evaluation: `and` stops at the first falsy value, `or` at the first truthy one. Indentation (4 spaces) is the block structure — there are no braces.",
          ],
          filename: "grades.py",
          code: `score = 82

if score >= 90:
    grade = "A"
elif score >= 70:
    grade = "B"
elif score >= 50:
    grade = "C"
else:
    grade = "retry"

print("Grade:", grade)

if score >= 50 and score < 70:
    print("Passed, but keep practising.")`,
          breakdown: [
            ["if score >= 90:", "Tests the top condition. The colon opens a block; everything indented 4 spaces belongs to it."],
            ["elif score >= 70:", "Only reached if the `if` was falsy. Chains are checked top-to-bottom, first match wins."],
            ["else:", "No condition — runs when every test above failed. At most ONE branch of the chain ever runs."],
            ["grade = \"B\"", "Assignment inside a branch: whichever branch runs sets `grade`. All paths here set it, so the later print is safe."],
            ["and", "`and` requires BOTH sides truthy and short-circuits: if `score >= 50` is False, the right side is never evaluated."],
          ],
          mistakes: [
            "Trailing colon missing, or mixed tabs/spaces — Python raises `IndentationError`/`SyntaxError`. Be consistent: 4 spaces.",
            "Using `=` instead of `==` in a condition (SyntaxError) or `is` for value comparison (`is` checks identity — use for `None` only).",
            "Testing `x == True` — redundant; just write `if x:`.",
          ],
          challenge: "Write a pass/fail checker for three scores. For each, print “pass” only if score ≥ 60 AND attendance (a bool you set) is True — use a single `if` with `and`.",
        },
        {
          slug: "loops-for-and-while", title: "Loops: for & while", minutes: 14,
          what: [
            "A `for` loop iterates over a sequence — each iteration binds the loop variable to the next item. `range(n)` generates 0…n-1, and `enumerate()` gives you index + item together, which is the correct replacement for manual counters in most cases.",
            "A `while` loop repeats while a condition stays true — ideal when you don't know the count in advance (reading input until “quit”). Danger: if the condition never becomes false, the loop never ends. `break` exits immediately; `continue` skips to the next iteration.",
          ],
          filename: "loops.py",
          code: `for i in range(3):
    print("count", i)          # 0, 1, 2

words = ["sun", "moon", "star"]
for idx, w in enumerate(words):
    print(idx, w.upper())

n = 3
while n > 0:
    print("n =", n)
    n -= 1                     # <-- this line prevents forever`,
          breakdown: [
            ["for i in range(3):", "`range(3)` yields 0, 1, 2 — end excluded. `i` is rebound fresh each iteration."],
            ["enumerate(words)", "Yields `(0, \"sun\")`, `(1, \"moon\")`, … unpacked into `idx, w`. Prefer this over `range(len(words))`."],
            ["while n > 0:", "Condition checked BEFORE every iteration, including the first. False at the start = zero iterations."],
            ["n -= 1", "Shorthand for `n = n - 1`. Forgetting progress like this is the classic infinite-loop bug."],
            ["(no else/break shown)", "Add `break` to exit early (found the item!) and `continue` to skip one iteration (not this item)."],
          ],
          mistakes: [
            "Mutating a list while looping over it (`for x in lst: lst.remove(x)`) — skips items. Iterate a copy or build a new list.",
            "Off-by-one with `range(1, 11)` expecting 1…10 inclusive — that's correct here (stop excluded), but `range(10)` starts at 0, not 1.",
            "Infinite `while` loops: always ask “what changes so the condition becomes False?”",
          ],
          challenge: "Print a multiplication table 1×1 … 5×5 using nested loops, then rewrite the inner repetition as a `while` loop that counts down from 5 to 1.",
        },
      ],
    },
    {
      slug: "functions-and-scope",
      title: "Functions & Scope",
      level: "Beginner", order: 3, minutes: 35,
      description: "Name a block of logic, pass inputs, return outputs — and understand where names live.",
      lessons: [
        {
          slug: "functions-and-return", title: "Functions & return", minutes: 12,
          what: [
            "A function packages logic under a name so you can reuse it instead of copy-pasting. Parameters are inputs defined at `def` time; arguments are the actual values passed at call time. `return` hands a value back AND exits the function immediately — anything after it never runs.",
            "If you forget `return`, the function returns `None` implicitly. And `print` is not `return`: printing shows a human, returning feeds the next line of code. Functions that compute should return; functions that report may print.",
          ],
          filename: "functions.py",
          code: `def fahrenheit_to_celsius(f):
    return (f - 32) * 5 / 9

def announce(name):
    print(f"Hello, {name}!")   # prints, returns None

boiling = fahrenheit_to_celsius(212)
print(boiling)                       # 100.0
print(announce("Aisha"))             # Hello… then None

print(fahrenheit_to_celsius(32))     # 0.0`,
          breakdown: [
            ["def fahrenheit_to_celsius(f):", "`def` defines (but does not run) the function. `f` is a parameter — a local name to fill in per call."],
            ["return (f - 32) * 5 / 9", "Sends the computed value to the caller and exits. Parentheses make the order of operations explicit."],
            ["boiling = fahrenheit_to_celsius(212)", "Call with argument 212 → `f` is 212 inside → returns 100.0 → bound to `boiling`."],
            ["print(announce(\"Aisha\"))", "`announce` prints its greeting, returns None, then the outer print shows “None”. Classic beginner surprise."],
            ["(no return) → None", "A function with no `return` statement returns `None`. Check with `print(...)` when a result looks empty."],
          ],
          mistakes: [
            "Calling the function before defining it — Python executes top-to-bottom; `def` must come first (except inside other functions).",
            "Printing inside a compute-function and expecting a usable value back. Return the value; print at the call site.",
            "Forgetting parentheses: `f` vs `f()` — one is the function object, the other is a call.",
          ],
          challenge: "Write `area(w, h)` that returns `w * h`, and `describe(w, h)` that prints a sentence using `area`. Call both with different numbers and confirm only one prints.",
        },
        {
          slug: "scope-args-and-defaults", title: "Scope, Args & Defaults", minutes: 13,
          what: [
            "Scope answers “where can this name be seen?” Names defined inside a function are local — invisible outside. Reading a global is allowed, but assigning inside a function creates a local unless you declare `global`. The LEGB rule (Local → Enclosing → Global → Built-in) describes the lookup order.",
            "Default parameter values (`def greet(name=\"guest\")`) supply arguments when the caller omits them. `*args` collects extra positional arguments into a tuple; `**kwargs` collects keyword arguments into a dict. One trap: mutable defaults (`def f(items=[])`) are created ONCE and shared between calls — use `None` instead.",
          ],
          filename: "scope.py",
          code: `counter = 0

def add(a, b=10):
    counter_local = a + b      # local name
    return counter_local

def total(*numbers):
    return sum(numbers)

print(add(5))                  # 15 (b defaults to 10)
print(add(5, 1))               # 6
print(total(1, 2, 3, 4))       # 10
print(counter)                 # still 0 — untouched`,
          breakdown: [
            ["counter = 0  (module level)", "A global. Functions may READ it freely; the count never changed because nothing rebinds it."],
            ["def add(a, b=10):", "`b=10` is a default evaluated once at definition time. Required params must precede defaulted ones."],
            ["counter_local = a + b", "Local to this call. A second call gets a fresh `counter_local` — locals don't persist."],
            ["def total(*numbers):", "`*numbers` packs all extra positionals into a tuple `(1, 2, 3, 4)`. `sum()` then adds them."],
            ["print(counter)  →  0", "Proof of scope: assignments inside `add` never touched the global. Use `global counter` only when truly needed."],
          ],
          mistakes: [
            "Mutable default trap: `def f(x, seen=[])` accumulates across calls because the list is created once. Use `seen=None` then `seen = seen or []`.",
            "Reading a local before assignment in the same function (`UnboundLocalError`) — Python treats any assigned name as local throughout the function.",
            "Reaching for `global` often — a smell. Pass values in and return new ones instead.",
          ],
          challenge: "Write `join_words(first, *rest, sep=\"-\")` returning sep.join of all words. Call it with 1 word and with 5 words, once with a custom separator.",
        },
      ],
    },
    {
      slug: "data-structures",
      title: "Data Structures",
      level: "Intermediate", order: 4, minutes: 40,
      description: "Lists, tuples, dicts and sets — choosing the right container, plus comprehensions.",
      lessons: [
        {
          slug: "lists-and-tuples", title: "Lists & Tuples", minutes: 13,
          what: [
            "A list is an ordered, mutable sequence: you can append, insert, remove, sort and slice it. A tuple is the ordered, immutable sibling — fixed once created, which makes it safe for constants and hashable as a dict key. Methods like `.append()` mutate in place and return `None`.",
            "Pythonic iteration pairs items with `enumerate()`, and membership tests (`in`) are linear for lists. When you only need to know “is it there, yes/no, fast”, a set (next lesson) does the job in constant time.",
          ],
          filename: "lists.py",
          code: `scores = [88, 72, 95]
scores.append(60)          # in-place, returns None
scores.sort()
print(scores)              # [60, 72, 88, 95]
print(scores[1:3])         # [72, 88]

point = (3, 4)             # tuple: fixed
x, y = point               # unpacking
print(x, y, len(scores))   # 3 4 4`,
          breakdown: [
            ["scores.append(60)", "Mutates the list in place and returns `None`. `scores = scores.append(60)` would WIPE your list to None."],
            ["scores.sort()", "Sorts ascending in place. For a new sorted copy use `sorted(scores)`. Strings sort by Unicode code points."],
            ["scores[1:3]", "Slice = new list with items 1 and 2 (end exclusive). Slicing never modifies the original."],
            ["point = (3, 4)", "Tuple literal. Parentheses are optional (`point = 3, 4`) but explicit is clearer. Tuples reject item assignment."],
            ["x, y = point", "Unpacking binds both at once. Lengths must match or you get `ValueError`."],
          ],
          mistakes: [
            "Assigning the result of `.append()`/`.sort()` (both return None) and losing the list.",
            "Comparing a list to a tuple (`[1,2] == (1,2)` is False) — different types, never equal.",
            "Modifying a list during iteration over it — iterate over `list(lst)` or build a new list.",
          ],
          challenge: "Given `[5, 1, 9, 1, 7]`, remove duplicates WITHOUT a set (hint: loop + `not in`), sort descending with `reverse=True`, and print the middle element.",
        },
        {
          slug: "dicts-sets-comprehensions", title: "Dicts, Sets & Comprehensions", minutes: 15,
          what: [
            "A dict maps keys to values — `{\"name\": \"Aisha\", \"age\": 16}`. Keys must be hashable (strings, numbers, tuples). Since Python 3.7, dicts preserve insertion order. Use `.get(key, default)` to avoid `KeyError`, and direct indexing when absence should be an error.",
            "A set is an unordered bag of unique hashables with O(1) membership and fast union/intersection/difference. Comprehensions build lists/dicts/sets in one readable line: `[transform(x) for x in items if condition]` — the `for` reads left-to-right like English (“for each x in items, if…, give me transform(x)”).",
          ],
          filename: "dicts.py",
          code: `user = {"name": "Aisha", "city": "Tashkent"}
user["age"] = 16
print(user.get("country", "Uzbekistan"))

tags = {"python", "css", "python"}   # set: duplicate gone
print(len(tags))                     # 2

squares = [n * n for n in range(5) if n % 2 == 0]
print(squares)                       # [0, 4, 16]`,
          breakdown: [
            ["user[\"age\"] = 16", "Dict item assignment adds or replaces. Reading a missing key with `user[\"x\"]` raises `KeyError`."],
            [".get(\"country\", \"Uzbekistan\")", "Safe read: returns the default instead of raising. Use when absence is normal, not a bug."],
            ["{\"python\", \"css\", \"python\"}", "Set literal silently drops the duplicate. Sets are unordered — never rely on iteration order."],
            ["[n * n for n in range(5) if n % 2 == 0]", "One line = loop + filter + transform. Order: `for` first, `if` filters, expression builds each item."],
            ["len(tags) == 2", "Proof the second \"python\" was discarded — sets enforce uniqueness by construction."],
          ],
          mistakes: [
            "Using a list as a dict key — lists are unhashable (`TypeError`). Use a tuple instead.",
            "Expecting set/dict ordering for sets (dicts now preserve insertion order; sets do not). Sort when output order matters.",
            "Over-nesting comprehensions into unreadable one-liners — if it needs a comment to explain, write a loop.",
          ],
          challenge: "From `[\"an\", \"banana\", \"cat\", \"apple\"]`, build a dict mapping each word to its length using a comprehension, then a set of just the words longer than 3 letters.",
        },
      ],
    },
    {
      slug: "oop",
      title: "Object-Oriented Python",
      level: "Intermediate", order: 5, minutes: 45,
      description: "Classes, instances, inheritance and dunder methods — modelling behaviour with data.",
      lessons: [
        {
          slug: "classes-and-instances", title: "Classes & Instances", minutes: 14,
          what: [
            "A class is a blueprint; instances are the objects built from it. `__init__` runs on construction and `self` is the instance being built — every method receives it automatically. Attributes set on `self` belong to the instance; attributes set on the class are shared defaults.",
            "Methods are just functions defined in the class body. The first parameter is conventionally `self`, however you name it doesn't matter to Python — but everyone (and every linter) expects `self`. `@property` turns a method into an attribute-like getter, which we'll meet again in type-hinting.",
          ],
          filename: "student.py",
          code: `class Student:
    school = "CodePath"          # class attribute (shared)

    def __init__(self, name, score):
        self.name = name         # instance attribute
        self.score = score

    def passed(self):
        return self.score >= 50

    def __str__(self):
        return f"{self.name} ({self.score})"

s = Student("Aisha", 82)
print(s, s.passed(), s.school)   # Aisha (82) True CodePath`,
          breakdown: [
            ["school = \"CodePath\"", "Class attribute: one copy shared by all instances. `s.school` finds it via the class when the instance lacks it."],
            ["def __init__(self, name, score):", "Dunder (“double underscore”) constructor hook. Called automatically by `Student(\"Aisha\", 82)`."],
            ["self.name = name", "Instance attribute — each Student gets its own `name`. Left side is the attribute, right side the parameter."],
            ["def passed(self):", "Instance method. Call it as `s.passed()` — `s` fills in `self` automatically."],
            ["def __str__(self):", "Hook for `print(s)`/f-strings. Without it you'd see an ugly `<Student object at 0x…>`."],
          ],
          mistakes: [
            "Forgetting `self` in a method signature, or calling `s.passed` without `()` and printing a method object.",
            "Shadowing a class attribute unintentionally: `s.school = \"Other\"` creates an instance attribute that hides the class one for `s` only.",
            "Mutable class attributes (`tags = []` on the class) shared across instances — the #1 OOP bug. Initialise mutables in `__init__`.",
          ],
          challenge: "Add a `grade()` method returning \"A\"/\"B\"/\"C\" from score, and an `HonorStudent(Student)` subclass that lowers the pass mark to 80 for honours. Print both.",
        },
        {
          slug: "inheritance-and-dunders", title: "Inheritance & Dunder Methods", minutes: 15,
          what: [
            "Inheritance lets a subclass reuse and override a parent's behaviour: `class HonorStudent(Student)` starts with everything `Student` has, then replaces what differs. `super().__init__(...)` calls the parent constructor so you don't duplicate setup. Prefer composition (has-a) over inheritance (is-a) when the relationship isn't truly hierarchical.",
            "Dunder methods are Python's protocol hooks: `__len__`, `__iter__`, `__eq__`, `__repr__` teach your objects how built-ins should treat them. Implementing a handful makes your classes feel native — `len(x)`, `for x in obj`, `x == y` all “just work”.",
          ],
          filename: "inheritance.py",
          code: `class Team:
    def __init__(self, members):
        self.members = list(members)
    def __len__(self):
        return len(self.members)
    def __contains__(self, name):
        return name in self.members
    def __eq__(self, other):
        return set(self.members) == set(other.members)

a = Team(["Aisha", "Bob"])
b = Team(["Bob", "Aisha"])
print(len(a), "Bob" in a, a == b)   # 2 True True`,
          breakdown: [
            ["class Team:", "No parent class listed → implicitly inherits `object`, which Python gives every class."],
            ["def __len__(self):", "Teaches `len(a)`. Must return a non-negative int; empty/no `__len__` raises `TypeError` on `len()`."],
            ["def __contains__(self, name):", "Teaches the `in` operator. Without it, Python falls back to iterating via `__iter__`/`__getitem__`."],
            ["def __eq__(self, other):", "Teaches `==`. Note: overriding `__eq__` makes instances unhashable by default unless you also define `__hash__`."],
            ["set(self.members) == set(other.members)", "Order-insensitive equality — same members, any order, counts equal. A design choice, made explicit."],
          ],
          mistakes: [
            "Overriding `__init__` in a subclass and forgetting `super().__init__()` — parent attributes silently missing.",
            "Defining `__eq__` but expecting `a == b` chains or hashing to still work — define `__hash__` if you need dict/set use.",
            "Deep inheritance pyramids (5 levels). Composition and small classes beat long `is-a` chains.",
          ],
          challenge: "Give `Team` an `__iter__` yielding members one by one, and a `__repr__` like `Team(['Aisha', 'Bob'])`. Verify `list(a)` and `print(a)` in the REPL.",
        },
      ],
    },
    {
      slug: "file-io-and-errors",
      title: "File I/O & Errors",
      level: "Intermediate", order: 6, minutes: 40,
      description: "Read and write files safely with `with`, and handle failure with try/except/finally.",
      lessons: [
        {
          slug: "files-and-with", title: "Files & the with Statement", minutes: 13,
          what: [
            "Files are streams: `open(path, \"r\")` gives you a handle, and `with` guarantees the file is closed even when exceptions occur — it calls `__enter__`/`__exit__` for you. Modes matter: `\"r\"` read (must exist), `\"w\"` write (truncates!), `\"a\"` append, `\"x\"` create-new-only. Text mode decodes using an encoding — always pass `encoding=\"utf-8\"`.",
            "Reading whole files (`read()`) is fine for small files; for large ones iterate line by line, which uses constant memory. Writing with `writelines` or repeated `write` is fine, but buffering means data may not flush until close — another reason `with` is non-negotiable.",
          ],
          filename: "notes.py",
          code: `with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("line one\\n")
    f.write("line two\\n")

with open("notes.txt", encoding="utf-8") as f:
    for line in f:
        print(">", line.strip())`,
          breakdown: [
            ["with open(…, \"w\", …) as f:", "`\"w\"` truncates/creates the file. `with` ensures close at block exit — even if `write` raises."],
            ["f.write(\"line one\\n\")", "Writes exactly that text including the newline (no auto-newline, unlike `print`). Returns characters written."],
            ["encoding=\"utf-8\"", "Explicit decoding — without it, the platform default (often cp1252 on Windows) can corrupt non-ASCII text."],
            ["for line in f:", "Lazy line-by-line iteration: constant memory regardless of file size. Each line keeps its trailing `\\n`."],
            ["line.strip()", "Removes surrounding whitespace/newline for display. The file content itself is unchanged."],
          ],
          mistakes: [
            "Opening with `\"w\"` when you meant `\"a\"` — `w` deletes existing content instantly.",
            "Forgetting to close files (or relying on garbage collection) — always use `with`.",
            "Assuming `write` adds a newline — it doesn't. Include `\\n` yourself or use `print(…, file=f)`.",
          ],
          challenge: "Write your three favourite study topics to `topics.txt` with `with`, then read them back and print striker-numbered lines like `1. Python`.",
        },
        {
          slug: "exceptions-try-except", title: "Exceptions: try / except / finally", minutes: 14,
          what: [
            "An exception is Python's way of saying “this operation failed” — instead of returning error codes, it unwinds the call stack looking for a handler. `try` marks the risky block, `except SomeError` catches matching failures, `else` runs on success, and `finally` ALWAYS runs (cleanup, closing, unlocking).",
            "Catch specific exceptions, never bare `except:` — a blanket catch hides real bugs. Use EAFP (“easier to ask forgiveness than permission”): try the operation, handle failure. Raise your own with `raise ValueError(\"msg\")` when inputs break your function's contract.",
          ],
          filename: "safe_input.py",
          code: `def safe_int(text):
    try:
        return int(text)
    except ValueError:
        return None        # graceful fallback
    finally:
        print("attempt logged")

for raw in ["42", "oops", "7"]:
    print(raw, "->", safe_int(raw))`,
          breakdown: [
            ["try:", "Runs `int(text)`. Any `ValueError` jumps straight to the matching `except` — the rest of `try` is skipped."],
            ["except ValueError:", "Catches ONLY ValueError. A TypeError here would propagate up and crash loudly — by design."],
            ["return None  (in except)", "The handler can return a sentinel. Callers must check for None — document that contract."],
            ["finally:", "Runs on EVERY path: success, caught error, even `return` inside try. Perfect for cleanup/logging."],
            ["int(\"oops\")", "Raises `ValueError: invalid literal for int()`. The exception object carries the message — `except ValueError as e` captures it as `e`."],
          ],
          mistakes: [
            "Bare `except:` swallowing `KeyboardInterrupt` and real bugs. Always name the exception; order specific→general.",
            "Catching and silently `pass`-ing — failures become invisible. At minimum log or return a clear sentinel.",
            "Using exceptions for normal control flow (e.g. probing membership in a loop) — exceptions are for exceptional cases, and they're slow when raised constantly.",
          ],
          challenge: "Write `divide(a, b)` that returns `a / b`, catches `ZeroDivisionError` returning the string `\"cannot divide by zero\"`, and prints \"done\" in `finally`. Test division by zero.",
        },
      ],
    },
    {
      slug: "decorators-generators-asyncio",
      title: "Decorators, Generators & Asyncio",
      level: "Advanced", order: 7, minutes: 55,
      description: "Wrap functions, stream values lazily, and run concurrent I/O — the advanced Python toolkit.",
      lessons: [
        {
          slug: "decorators-and-generators", title: "Decorators & Generators", minutes: 16,
          what: [
            "A decorator is a function that takes a function and returns a replacement — `@decorator` above a `def` is sugar for `func = decorator(func)`. Wrappers must preserve metadata with `@functools.wraps`, forward `*args/**kwargs`, and decide whether to call the original. Frameworks use decorators for routes, auth, caching and logging everywhere.",
            "A generator function contains `yield` instead of `return`: calling it produces a generator object that computes values lazily, one per `next()`. Pipelines like `(x*x for x in range(10**9) if x % 2)` stream without building giant lists — memory stays O(1) while a list comprehension would be O(n).",
          ],
          filename: "advanced.py",
          code: `from functools import wraps

def logged(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        print("calling", fn.__name__)
        return fn(*args, **kwargs)
    return wrapper

@logged
def add(a, b):
    return a + b

def evens(n):
    for i in range(n):
        if i % 2 == 0:
            yield i          # pause & hand out one value

print(add(2, 3))             # calling add → 5
print(list(evens(6)))        # [0, 2, 4]`,
          breakdown: [
            ["def logged(fn):", "The decorator receives the original function as `fn`. It returns `wrapper`, which REPLACES `add`."],
            ["@wraps(fn)", "Copies `__name__`/docstring onto the wrapper — without it, debugging and `help()` show “wrapper”."],
            ["def wrapper(*args, **kwargs):", "Accepts anything the original accepted, passes it through untouched. Generic plumbing."],
            ["yield i", "Suspends the generator, emits `i`, and resumes right here on the next `next()` — locals preserved between yields."],
            ["list(evens(6))", "`list()` drains the generator. Until something consumes it, a generator does ZERO work — that's laziness."],
          ],
          mistakes: [
            "Decorator that forgets to `return fn(*args, **kwargs)` — the wrapped function silently returns None.",
            "Expecting a generator to restart: exhausted generators stay exhausted (`list(g)` twice → second is `[]`). Call the function again.",
            "Using `return` with a value inside a generator — that value becomes `StopIteration.value`, not a yielded item. (Bare `return` just ends it.)",
          ],
          challenge: "Write a `@timer` decorator using `time.perf_counter()` that prints elapsed seconds, decorate a `sum(range(10**6))` loop, and compare with printing before/after manually.",
        },
        {
          slug: "asyncio-basics", title: "Asyncio Basics", minutes: 15,
          what: [
            "`async def` defines a coroutine function; calling it creates a coroutine object that does nothing until awaited or scheduled. `await` pauses the coroutine while the event loop runs other tasks — perfect for I/O-bound work (HTTP, files, databases) where the CPU mostly waits. Asyncio is single-threaded cooperative concurrency: tasks must actually await to let others run.",
            "`asyncio.run(main())` starts the event loop. `asyncio.gather(...)` runs coroutines concurrently and collects results — total time ≈ slowest task, not the sum. CPU-bound work still belongs in threads/processes; asyncio won't speed up pure computation.",
          ],
          filename: "async_demo.py",
          code: `import asyncio

async def greet(name, delay):
    await asyncio.sleep(delay)   # non-blocking pause
    return f"Hello, {name}"

async def main():
    results = await asyncio.gather(
        greet("Aisha", 0.3),
        greet("Bob", 0.1),
        greet("Chen", 0.2),
    )
    print(results)   # order preserved, ~0.3s total

asyncio.run(main())`,
          breakdown: [
            ["async def greet(…):", "Defines a coroutine function. `greet(\"Aisha\", 0.3)` alone only CREATES a coroutine — nothing runs yet."],
            ["await asyncio.sleep(delay)", "Suspends this task without blocking the thread. The loop runs Bob and Chen meanwhile. (Plain `time.sleep` would freeze everything.)"],
            ["asyncio.gather(…)", "Schedules all three concurrently and awaits their completion. Results come back in ARGUMENT order, not finish order."],
            ["asyncio.run(main())", "Creates the event loop, runs `main()` to completion, closes the loop. Entry point of every asyncio program."],
            ["return f\"Hello, {name}\"", "The coroutine's result — what `await` evaluates to inside `gather`."],
          ],
          mistakes: [
            "Calling an async function without awaiting/scheduling and wondering why nothing happened (plus a RuntimeWarning: “coroutine never awaited”).",
            "Using blocking calls (`time.sleep`, heavy loops, sync HTTP) inside coroutines — they stall the whole event loop.",
            "Expecting asyncio to parallelise CPU work across cores — it gives concurrency for I/O, not parallelism. Use `run_in_executor` or multiprocessing for CPU.",
          ],
          challenge: "Gather three `greet` calls with delays 0.5/0.2/0.9 but sequentially await them instead of `gather`. Time both versions with `time.perf_counter()` and explain the difference in two sentences.",
        },
      ],
    },
    {
      slug: "type-hinting-and-performance",
      title: "Type Hinting & Performance",
      level: "Advanced", order: 8, minutes: 50,
      description: "Annotate for humans and checkers, model data with dataclasses, and think in Big-O.",
      lessons: [
        {
          slug: "type-hints-and-dataclasses", title: "Type Hints & Dataclasses", minutes: 15,
          what: [
            "Type hints are annotations — mostly ignored at runtime (except by tools like mypy and IDEs) but invaluable documentation: `def add(a: int, b: int) -> int:` tells every reader, including future-you, exactly what flows where. Modern Python uses `int | None` for “int or nothing”, `list[str]`, and `dict[str, int]`.",
            "`@dataclass` generates `__init__`, `__repr__` and `__eq__` from field declarations, deleting boilerplate. It validates nothing at runtime — pair it with `__post_init__` for invariants. Typed code catches whole classes of bugs before runtime; untyped code relies on tests alone.",
          ],
          filename: "typed.py",
          code: `from dataclasses import dataclass

@dataclass
class Student:
    name: str
    score: int
    passed: bool = False

    def __post_init__(self):
        if not 0 <= self.score <= 100:
            raise ValueError("score must be 0..100")
        self.passed = self.score >= 50

def honour_roll(students: list[Student]) -> list[str]:
    return [s.name for s in students if s.passed]

print(honour_roll([Student("Aisha", 82), Student("Bob", 40)]))`,
          breakdown: [
            ["@dataclass", "Class decorator that auto-generates `__init__` from the annotated fields below — no manual constructor."],
            ["name: str  /  score: int", "Field declarations double as constructor parameters (in order). `passed: bool = False` is an optional field with a default."],
            ["def __post_init__(self):", "Runs right after the generated `__init__` — the place for cross-field validation and derived values."],
            ["0 <= self.score <= 100", "Chained comparison: Python evaluates it as `0 <= score and score <= 100`. Raises early, close to the bad data."],
            ["def honour_roll(students: list[Student]) -> list[str]:", "Full signature typing. Animations aside, think of it as a contract mypy can verify across the whole codebase."],
          ],
          mistakes: [
            "Believing hints enforce types at runtime — `Student(\"A\", \"not-an-int\")` still constructs (only `__post_init__` saved us above). Enforcement is your job or mypy's.",
            "Using mutable defaults in dataclass fields (`tags: list = []`) — dataclasses reject this; use `field(default_factory=list)`.",
            "Over-annotating private trivial locals while leaving public APIs untyped — annotate boundaries first.",
          ],
          challenge: "Model a `Book` dataclass (title, author, pages) with `__post_init__` rejecting pages ≤ 0, then a typed function `total_pages(books: list[Book]) -> int`. Run a type checker (`mypy`) if available and fix what it flags.",
        },
        {
          slug: "big-o-and-performance", title: "Big-O & Performance Habits", minutes: 14,
          what: [
            "Big-O describes how cost grows with input size n: O(1) constant, O(log n) binary search, O(n) one pass, O(n log n) sorting, O(n²) nested loops. The constant factors matter at small n; the growth rate decides whether your program survives 10× the data. Measure before optimising — `timeit` and profilers beat guessing.",
            "The highest-leverage Python optimisations are usually algorithmic: replace `x in list` (O(n)) inside a loop with a set lookup (O(1)), precompute outside inner loops, and prefer comprehensions/`sum` over manual accumulation. Micro-optimisations (local variable binding, avoiding attribute lookups) come last, if at all.",
          ],
          filename: "performance.py",
          code: `import timeit

names = ["Aisha", "Bob", "Chen", "Dana"] * 2500  # 10 000 items

def slow_count(targets):
    total = 0
    for t in targets:
        if t in names:          # O(n) scan per target
            total += 1
    return total

def fast_count(targets):
    name_set = set(names)       # build once: O(n)
    return sum(1 for t in targets if t in name_set)  # O(1) each

print(timeit.timeit(lambda: slow_count(names[:50]), number=20))
print(timeit.timeit(lambda: fast_count(names[:50]), number=20))`,
          breakdown: [
            ["names = […] * 2500", "List multiplication repeats the 4 names 2500 times → 10 000 items, so scans hurt realistically."],
            ["if t in names:", "List membership is a linear scan — O(n). Inside a loop over targets it compounds to O(n × m)."],
            ["name_set = set(names)", "One O(n) build buys O(1) average lookups forever after. The classic space-for-time trade."],
            ["sum(1 for t in targets …)", "Generator expression feeds `sum` lazily — no intermediate list built. Same trick, less memory."],
            ["timeit.timeit(…, number=20)", "Runs the callable 20× and times it, warming caches. ALWAYS benchmark claims like “sets are faster” on your machine."],
          ],
          mistakes: [
            "Optimising the wrong thing: shaving microseconds while an O(n²) algorithm melts at production scale. Fix growth rates first.",
            "String concatenation in a hot loop (`s += piece` re-copies the string) — collect in a list and `\"\"`.join it.",
            "Premature micro-optimisation obscuring readable code. Profile, fix the 1% hot spot, keep the rest clear.",
          ],
          challenge: "Time `sum` over `list(range(10**6))` three ways: manual for-loop, built-in `sum`, and a numpy-less generator expression. Report ratios and explain each gap in Big-O terms.",
        },
      ],
    },
  ],
};

// Practical tests (English). One per course, three tasks each.
// Python tasks run `setup`, then the student's code, then `tests` (assertions).
// SQL tasks compare the student's result with `expected` on the same database.

export interface Task {
  id: string;
  title: string;
  prompt: string;        // what to build (markdown-lite: `code` spans allowed)
  starter: string;
  tests?: string;        // Python assertions
  expected?: string;     // SQL reference query
  ordered?: boolean;     // SQL: row order matters
  hints: [string, string, string]; // offline hint levels 1 → 3 (never the solution)
}

export interface Practical {
  courseId: string;
  title: string;
  intro: string;
  runtime: "python" | "sql";
  packages?: string[];
  setup?: string;        // Python setup code or SQL schema+data
  chain?: boolean;       // Python: earlier tasks' code runs first (task 2 builds on task 1)
  dataPreview?: string;  // shown to the student
  tasks: Task[];
}

const SALES_CSV = `date,branch,product,qty,price
2026-01-05, Olaya ,Coffee,3,12.5
2026-01-05,Malaz,Tea,2,8
2026-01-05,Malaz,Tea,2,8
2026-01-18,Narjis,Coffee,1,12.5
2026-02-02,Olaya,Juice,4,
2026-02-10,Suwaidi ,Coffee,5,12.5
2026-02-11,Malaz,Cake,2,18
2026-02-20,Narjis,Tea,6,8
2026-03-01,Olaya,Cake,3,18
2026-03-03,Olaya,Coffee,4,12.5
2026-03-09,Suwaidi,Juice,2,10
2026-03-15, Malaz,Coffee,6,12.5
2026-03-15,Narjis,Cake,1,
2026-03-21,Narjis,Coffee,2,12.5`;

const MOVIES_CSV = `title,genre,year,budget,gross
Desert Road,Action,2019,120,410
Quiet Harbor,Drama,2020,20,55
Night Signal,Thriller,2021,45,130
Sky Market,Action,2022,150,520
Paper Hearts,Romance,2019,15,60
Iron Valley,Action,2020,90,
Last Letter,Drama,2021,25,40
Blue Code,Thriller,2022,60,210
Home Again,Family,2020,70,300
Small Wins,Drama,2022,,35
Brave Steps,Family,2021,80,260
Echo Point,Thriller,2019,30,95`;

const SQL_SCHEMA = `
CREATE TABLE branches (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, branch_id INTEGER, order_date TEXT, status TEXT);
CREATE TABLE order_items (order_id INTEGER, product TEXT, qty INTEGER, unit_price REAL);
INSERT INTO branches VALUES (1,'Olaya','Riyadh'),(2,'Malaz','Riyadh'),(3,'Corniche','Jeddah'),(4,'Khobar Mall','Khobar');
INSERT INTO orders VALUES
 (1,1,'2026-08-01','completed'),(2,1,'2026-08-02','completed'),(3,2,'2026-08-02','returned'),
 (4,2,'2026-08-03','completed'),(5,3,'2026-08-03','completed'),(6,3,'2026-08-04','completed'),
 (7,4,'2026-08-05','completed'),(8,1,'2026-08-06','returned'),(9,2,'2026-08-06','completed'),
 (10,4,'2026-08-07','completed'),(11,3,'2026-08-08','completed'),(12,1,'2026-08-09','completed');
INSERT INTO order_items VALUES
 (1,'Coffee',3,12.5),(1,'Cake',1,18),(2,'Tea',4,8),(3,'Coffee',2,12.5),(4,'Juice',3,10),
 (4,'Coffee',1,12.5),(5,'Cake',2,18),(6,'Coffee',5,12.5),(7,'Tea',2,8),(7,'Juice',2,10),
 (8,'Cake',3,18),(9,'Coffee',3,12.5),(10,'Cake',4,18),(11,'Tea',6,8),(12,'Coffee',2,12.5),(12,'Juice',1,10);
`;

export const PRACTICALS: Practical[] = [
  {
    courseId: "python-basics", runtime: "python",
    title: "Practical: Python fundamentals",
    intro: "Write three small functions. Use print() to try them, then press Check to run the automatic tests.",
    tasks: [
      {
        id: "grade", title: "Letter grade",
        prompt: "Write `grade(score)` that returns \"A\" for 90 or more, \"B\" for 80–89, \"C\" for 70–79, and \"F\" for anything below 70.",
        starter: "def grade(score):\n    # your code here\n    pass\n\nprint(grade(85))",
        tests: `assert grade(95) == "A", "grade(95) should be 'A'"
assert grade(90) == "A", "90 is an A (the boundary is inclusive)"
assert grade(85) == "B", "grade(85) should be 'B'"
assert grade(70) == "C", "70 is a C"
assert grade(69) == "F", "grade(69) should be 'F'"`,
        hints: ["Check the highest grade first, then go down.", "An if / elif / else chain with >= comparisons works well here.", "Think about which condition should come first so 95 doesn't stop at the 'C' check."],
      },
      {
        id: "vowels", title: "Count vowels",
        prompt: "Write `count_vowels(text)` that returns how many vowels (a, e, i, o, u) are in the text. Uppercase letters count too.",
        starter: "def count_vowels(text):\n    # your code here\n    pass\n\nprint(count_vowels(\"Data Analysis\"))",
        tests: `assert count_vowels("Data Analysis") == 5, "'Data Analysis' has 5 vowels (y is not a vowel)"
assert count_vowels("SQL") == 0, "'SQL' has no vowels"
assert count_vowels("AEIOU aeiou") == 10, "Uppercase vowels must count too"
assert count_vowels("") == 0, "An empty string has 0 vowels"`,
        hints: ["Loop over each character in the text.", "Convert the text to one case first so 'A' and 'a' are treated the same.", "Keep a counter and check whether each character is in the string \"aeiou\"."],
      },
      {
        id: "total", title: "Price with tax",
        prompt: "Write `total_price(prices, tax)` that adds up a list of prices, applies the tax rate (e.g. 0.15), and returns the result rounded to 2 decimals.",
        starter: "def total_price(prices, tax):\n    # your code here\n    pass\n\nprint(total_price([10, 20], 0.15))",
        tests: `assert total_price([10, 20], 0.15) == 34.5, "total_price([10, 20], 0.15) should be 34.5"
assert total_price([], 0.15) == 0, "An empty list should return 0"
assert total_price([19.99, 5.01], 0.15) == 28.75, "Remember to round to 2 decimals"`,
        hints: ["First find the sum of all prices.", "Adding a 15% tax means multiplying by (1 + tax).", "Use the built-in round(value, 2) on the final result."],
      },
    ],
  },
  {
    courseId: "data-structures", runtime: "python",
    title: "Practical: Lists and dictionaries",
    intro: "Work with lists and dictionaries the way a data analyst does before reaching for pandas.",
    tasks: [
      {
        id: "unique", title: "Unique and sorted",
        prompt: "Write `unique_sorted(items)` that returns a new list with duplicates removed, sorted from smallest to largest.",
        starter: "def unique_sorted(items):\n    # your code here\n    pass\n\nprint(unique_sorted([3, 1, 3, 2, 1]))",
        tests: `assert unique_sorted([3, 1, 3, 2, 1]) == [1, 2, 3], "Expected [1, 2, 3]"
assert unique_sorted([]) == [], "An empty list should stay empty"
r = unique_sorted(["b", "a", "b"])
assert r == ["a", "b"], "It should work for strings too"
assert isinstance(r, list), "Return a list, not a set"`,
        hints: ["Which data structure keeps only unique values?", "Convert to that structure, then back to something you can sort.", "sorted() returns a new list from any iterable."],
      },
      {
        id: "words", title: "Word counter",
        prompt: "Write `word_count(text)` that returns a dictionary mapping each lowercase word to how many times it appears. Split on spaces.",
        starter: "def word_count(text):\n    # your code here\n    pass\n\nprint(word_count(\"Data is data\"))",
        tests: `assert word_count("Data is data") == {"data": 2, "is": 1}, "Expected {'data': 2, 'is': 1}"
assert word_count("a b a c a") == {"a": 3, "b": 1, "c": 1}, "Count every occurrence"
assert word_count("") == {}, "An empty string should give {}"`,
        hints: ["text.lower().split() gives you a list of words.", "Start with an empty dictionary and loop over the words.", "dict.get(word, 0) + 1 is a handy way to increase a count."],
      },
      {
        id: "top", title: "Top customer",
        prompt: "`orders` is a list of dictionaries like {\"customer\": \"Sara\", \"amount\": 120}. Write `top_customer(orders)` that returns the name with the highest total amount.",
        starter: "def top_customer(orders):\n    # your code here\n    pass\n\norders = [\n    {\"customer\": \"Sara\", \"amount\": 120},\n    {\"customer\": \"Omar\", \"amount\": 90},\n    {\"customer\": \"Omar\", \"amount\": 60},\n]\nprint(top_customer(orders))",
        tests: `o = [{"customer": "Sara", "amount": 120}, {"customer": "Omar", "amount": 90}, {"customer": "Omar", "amount": 60}]
assert top_customer(o) == "Omar", "Omar spent 150 in total, more than Sara's 120"
assert top_customer([{"customer": "Lina", "amount": 5}]) == "Lina", "A single order should return that customer"`,
        hints: ["You need a total per customer before you can compare.", "Build a dictionary {customer: total} with a loop.", "max(totals, key=totals.get) returns the key with the highest value."],
      },
    ],
  },
  {
    courseId: "pandas", runtime: "python", packages: ["pandas"], chain: true,
    title: "Practical: Clean and analyze café sales",
    intro: "A DataFrame `df` with café sales from four branches is already loaded. It has messy branch names, a duplicate row and missing prices. Tasks build on each other: your code from earlier tasks runs first.",
    setup: `import pandas as pd, io\ndf = pd.read_csv(io.StringIO("""${SALES_CSV}"""))`,
    dataPreview: SALES_CSV,
    tasks: [
      {
        id: "clean", title: "Clean the data",
        prompt: "Create a DataFrame `clean` from `df` where branch names have no extra spaces, duplicate rows are removed, and rows with a missing price are dropped.",
        starter: "clean = df.copy()\n# your code here\n\nprint(clean)",
        tests: `assert "clean" in dir(), "Create a variable named clean"
assert len(clean) == 11, f"Expected 11 rows after cleaning, got {len(clean)}"
assert clean["price"].notna().all(), "There are still missing prices"
assert set(clean["branch"]) == {"Olaya", "Malaz", "Narjis", "Suwaidi"}, "Branch names still have extra spaces"
assert not clean.duplicated().any(), "There are still duplicate rows"`,
        hints: ["Fix the branch names before removing duplicates — ' Malaz' and 'Malaz' look different to pandas.", "The .str accessor has a method that trims spaces at both ends.", "Look at drop_duplicates() and dropna(subset=[...])."],
      },
      {
        id: "revenue", title: "Revenue by branch",
        prompt: "Using `clean`, create `revenue_by_branch`: a Series of total revenue (qty × price) per branch, sorted from highest to lowest.",
        starter: "# your code here\nrevenue_by_branch = None\n\nprint(revenue_by_branch)",
        tests: `import pandas as pd
assert isinstance(revenue_by_branch, pd.Series), "revenue_by_branch should be a pandas Series"
assert list(revenue_by_branch.index) == ["Olaya", "Malaz", "Narjis", "Suwaidi"], "Check the order: highest revenue first"
assert round(float(revenue_by_branch["Olaya"]), 2) == 141.5, "Olaya's revenue should be 141.5"`,
        hints: ["Create a revenue column first by multiplying two columns.", "Group by branch and sum the revenue column.", "sort_values(ascending=False) puts the highest first."],
      },
      {
        id: "month", title: "Best month",
        prompt: "Create `best_month`, a string like \"2026-01\", for the month with the highest total revenue in `clean`.",
        starter: "# your code here\nbest_month = None\n\nprint(best_month)",
        tests: `assert isinstance(best_month, str), "best_month should be a string like '2026-01'"
assert best_month == "2026-03", "Recalculate: which month has the highest total revenue?"`,
        hints: ["Convert the date column with pd.to_datetime.", "dt.to_period('M') or dt.strftime('%Y-%m') gives you the month.", "Group by month, sum revenue, then idxmax() returns the label of the largest value."],
      },
    ],
  },
  {
    courseId: "sql", runtime: "sql",
    title: "Practical: Retail sales in SQL",
    intro: "A small retail database is loaded with branches, orders and order_items. Write one query per task. Returned orders should never count as sales.",
    setup: SQL_SCHEMA,
    dataPreview: "branches(id, name, city)\norders(id, branch_id, order_date, status)  -- status: 'completed' | 'returned'\norder_items(order_id, product, qty, unit_price)",
    tasks: [
      {
        id: "count", title: "Completed orders",
        prompt: "Return a single number: how many orders are not returned.",
        starter: "SELECT\n  -- your query here\n",
        expected: "SELECT COUNT(*) FROM orders WHERE status <> 'returned';",
        hints: ["You only need the orders table.", "Filter out the returned status with WHERE.", "COUNT(*) counts the rows that remain."],
      },
      {
        id: "branch-revenue", title: "Revenue per branch",
        prompt: "Return two columns — branch name and revenue (qty × unit_price) — for completed orders only, highest revenue first.",
        starter: "SELECT\n  -- your query here\n",
        expected: `SELECT b.name, SUM(oi.qty * oi.unit_price) AS revenue
FROM orders o JOIN branches b ON b.id = o.branch_id JOIN order_items oi ON oi.order_id = o.id
WHERE o.status <> 'returned' GROUP BY b.name ORDER BY revenue DESC;`,
        ordered: true,
        hints: ["You need all three tables: connect them with JOIN … ON.", "Multiply qty by unit_price inside SUM(), and group by the branch name.", "Filter returned orders before grouping, then ORDER BY the sum descending."],
      },
      {
        id: "top-product", title: "Best product per branch",
        prompt: "For each branch, return the branch name, the product with the highest total quantity sold (completed orders), and that quantity. One row per branch.",
        starter: "-- Tip: a CTE (WITH ...) and a window function make this easier\nSELECT\n  -- your query here\n",
        expected: `WITH q AS (
  SELECT b.name AS branch, oi.product, SUM(oi.qty) AS qty
  FROM orders o JOIN branches b ON b.id = o.branch_id JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status <> 'returned' GROUP BY b.name, oi.product
), r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY branch ORDER BY qty DESC) AS rn FROM q)
SELECT branch, product, qty FROM r WHERE rn = 1;`,
        hints: ["Start with total quantity per branch and product (GROUP BY two columns).", "Put that in a CTE, then rank products inside each branch.", "ROW_NUMBER() OVER (PARTITION BY … ORDER BY … DESC) = 1 keeps the top row per branch."],
      },
    ],
  },
  {
    courseId: "visualization", runtime: "python", packages: ["pandas", "matplotlib"],
    title: "Practical: Charts that tell the story",
    intro: "Monthly revenue and branch data are ready. Build three charts with matplotlib; the checks inspect your figures, and you'll see them rendered below.",
    setup: `import pandas as pd
import matplotlib.pyplot as plt
monthly = pd.Series([4200, 4650, 5100, 4980, 5600, 6100], index=["Jan", "Feb", "Mar", "Apr", "May", "Jun"])
branches = pd.Series({"Olaya": 9800, "Malaz": 7400, "Corniche": 6900, "Khobar Mall": 5200})
order_values = pd.Series([12, 25, 18, 40, 33, 22, 15, 60, 28, 19, 45, 38, 21, 26, 30, 17, 55, 24, 35, 29])`,
    dataPreview: "monthly       → Series: revenue per month (Jan–Jun)\nbranches      → Series: revenue per branch\norder_values  → Series: 20 order values in SAR",
    tasks: [
      {
        id: "line", title: "Revenue trend",
        prompt: "Create `fig1, ax1 = plt.subplots()` and draw `monthly` as a line chart on `ax1`, with a title and both axis labels.",
        starter: "fig1, ax1 = plt.subplots()\n# your code here\n",
        tests: `assert "ax1" in dir(), "Create fig1, ax1 with plt.subplots()"
assert len(ax1.lines) >= 1, "Draw the monthly series as a line on ax1"
assert ax1.get_title().strip(), "Add a title with ax1.set_title(...)"
assert ax1.get_xlabel().strip() and ax1.get_ylabel().strip(), "Label both axes"`,
        hints: ["ax1.plot(x, y) draws a line; the Series index and values are your x and y.", "set_title, set_xlabel and set_ylabel are methods on the axes object.", "A marker (marker='o') makes monthly points easier to read."],
      },
      {
        id: "barh", title: "Branch ranking",
        prompt: "Create `fig2, ax2` and draw `branches` as a horizontal bar chart on `ax2`, with the largest branch at the top.",
        starter: "fig2, ax2 = plt.subplots()\n# your code here\n",
        tests: `assert "ax2" in dir(), "Create fig2, ax2 with plt.subplots()"
bars = [p for p in ax2.patches]
assert len(bars) == 4, "Draw one bar per branch (4 bars)"
assert all(abs(b.get_height() - bars[0].get_height()) < 1e-9 for b in bars) and len({round(b.get_width()) for b in bars}) > 1, "Use horizontal bars (barh)"
top = max(bars, key=lambda b: b.get_y())
assert round(top.get_width()) == 9800, "The largest branch (Olaya) should be at the top"`,
        hints: ["barh(labels, values) draws horizontal bars.", "Matplotlib draws the first bar at the bottom.", "Sort the Series ascending before plotting, so the largest ends up on top."],
      },
      {
        id: "hist", title: "Order value distribution",
        prompt: "Create `fig3, ax3` and draw a histogram of `order_values` with 5 bins on `ax3`, plus a vertical line at the median.",
        starter: "fig3, ax3 = plt.subplots()\n# your code here\n",
        tests: `assert "ax3" in dir(), "Create fig3, ax3 with plt.subplots()"
assert len(ax3.patches) == 5, f"Use exactly 5 bins (found {len(ax3.patches)} bars)"
med = float(order_values.median())
vert = [l for l in ax3.lines if len(set(l.get_xdata())) == 1]
assert vert, "Add a vertical line with ax3.axvline(...)"
assert abs(float(vert[0].get_xdata()[0]) - med) < 1e-6, f"The line should be at the median ({med})"`,
        hints: ["ax3.hist(data, bins=...) draws a histogram.", "The Series has a .median() method.", "ax3.axvline(x) draws a vertical line across the chart."],
      },
    ],
  },
  {
    courseId: "portfolio-project", runtime: "python", packages: ["pandas"], chain: true,
    title: "Practical: Mini portfolio analysis",
    intro: "A small movies dataset `movies` is loaded (budget and gross in millions). Clean it, measure the relationship, and find the most profitable genre. Tasks build on each other: your code from earlier tasks runs first.",
    setup: `import pandas as pd, io\nmovies = pd.read_csv(io.StringIO("""${MOVIES_CSV}"""))`,
    dataPreview: MOVIES_CSV,
    tasks: [
      {
        id: "clean", title: "Clean the dataset",
        prompt: "Create `movies_clean` with rows missing budget or gross removed, and the year column stored as integers.",
        starter: "movies_clean = movies.copy()\n# your code here\n\nprint(movies_clean.dtypes)",
        tests: `assert len(movies_clean) == 10, f"Expected 10 rows after removing missing values, got {len(movies_clean)}"
assert movies_clean[["budget", "gross"]].notna().all().all(), "Budget and gross should have no missing values"
assert str(movies_clean["year"].dtype).startswith("int"), "Store year as an integer type"`,
        hints: ["dropna has a subset parameter for specific columns.", "astype(int) converts a column's type.", "Check your result with len() and .dtypes."],
      },
      {
        id: "corr", title: "Budget vs gross",
        prompt: "Create `corr_budget_gross`: the correlation between budget and gross in `movies_clean`, rounded to 2 decimals.",
        starter: "# your code here\ncorr_budget_gross = None\n\nprint(corr_budget_gross)",
        tests: `expected = round(float(movies_clean["budget"].corr(movies_clean["gross"])), 2)
assert isinstance(corr_budget_gross, float), "corr_budget_gross should be a number (float)"
assert corr_budget_gross == expected, f"Recalculate the correlation between budget and gross"`,
        hints: ["A Series has a .corr(other_series) method.", "Use the cleaned data, not the original.", "Wrap the result with round(value, 2)."],
      },
      {
        id: "genre", title: "Most profitable genre",
        prompt: "Add a profit column (gross − budget) to `movies_clean`, create `genre_profit` (average profit per genre, highest first), and set `top_genre` to the name of the best genre.",
        starter: "# your code here\ngenre_profit = None\ntop_genre = None\n\nprint(genre_profit)\nprint(top_genre)",
        tests: `import pandas as pd
assert "profit" in movies_clean.columns, "Add a profit column to movies_clean"
assert isinstance(genre_profit, pd.Series), "genre_profit should be a Series (average profit per genre)"
assert list(genre_profit.index)[0] == top_genre, "top_genre should be the first genre in genre_profit"
assert top_genre == "Action", "Recalculate the average profit per genre"
assert genre_profit.is_monotonic_decreasing, "Sort genre_profit from highest to lowest"`,
        hints: ["Profit is a new column made from two existing ones.", "Group by genre and take the mean of profit.", "After sorting descending, the first index label is the top genre."],
      },
    ],
  },
];

export function practicalFor(courseId: string) {
  return PRACTICALS.find((p) => p.courseId === courseId);
}

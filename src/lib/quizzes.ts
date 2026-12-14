// Post-lesson quizzes (English). Keyed by YouTube videoId.
// `answer` is the index of the correct option. Every question has an explanation.

export interface Question {
  q: string;
  code?: string;
  options: string[];
  answer: number;
  explain: string;
}

export const QUIZZES: Record<string, Question[]> = {
  // ─── Python Basics (Elzero) ──────────────────────────────────────────────
  zlkIcCHj3Dg: [
    { q: "What does type(3.0) return in Python?", options: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'decimal'>"], answer: 1, explain: "Any number written with a decimal point is a float, even if the fraction is zero." },
    { q: "Which of these values is a string?", options: ["42", "True", "\"42\"", "4.2"], answer: 2, explain: "Text wrapped in quotes is a str, even if it looks like a number." },
    { q: "Which data type stores True or False?", options: ["bool", "int", "str", "None"], answer: 0, explain: "True and False are the two values of the bool type." },
    { q: "What is the type of [1, 2, 3]?", options: ["tuple", "set", "dict", "list"], answer: 3, explain: "Square brackets create a list." },
  ],
  hQnZxqp3Q0Y: [
    { q: "Which is a valid variable name?", options: ["2name", "user-name", "user_name", "class"], answer: 2, explain: "Names can't start with a digit, can't contain '-', and can't be reserved keywords like class." },
    { q: "Python variable names are…", options: ["case-insensitive", "case-sensitive", "always uppercase", "limited to 8 characters"], answer: 1, explain: "name, Name and NAME are three different variables." },
    { q: "What does this print?", code: "a, b = 5, 7\nprint(b)", options: ["5", "7", "(5, 7)", "Error"], answer: 1, explain: "Multiple assignment gives a = 5 and b = 7." },
    { q: "Do you need to declare a variable's type before using it?", options: ["Yes, always", "Only for numbers", "No, Python infers it from the value", "Only inside functions"], answer: 2, explain: "Python is dynamically typed: the value decides the type." },
  ],
  j0Wktr70Cgw: [
    { q: "Which syntax creates a multi-line string?", options: ["'text'", "\"text\"", "'''text'''", "(text)"], answer: 2, explain: "Triple quotes (''' or \"\"\") keep line breaks inside the string." },
    { q: "How do you include a single quote inside a string?", options: ["Wrap it in double quotes: \"It's\"", "It's impossible", "Use a comma", "Use brackets: [It's]"], answer: 0, explain: "Wrapping with the other quote type (or escaping with \\') avoids ending the string early." },
    { q: "What does this print?", code: "print(\"ab\" * 3)", options: ["ab3", "ababab", "Error", "ab ab ab"], answer: 1, explain: "Multiplying a string repeats it." },
    { q: "What does this print?", code: "print(\"data\" + \"base\")", options: ["data base", "database", "Error", "data+base"], answer: 1, explain: "+ concatenates strings with no space added." },
  ],
  PEp4oqzthnw: [
    { q: "What is \"Python\"[0]?", options: ["P", "y", "n", "Error"], answer: 0, explain: "Indexing starts at 0." },
    { q: "What is \"Python\"[-1]?", options: ["P", "o", "n", "Error"], answer: 2, explain: "Negative indexes count from the end; -1 is the last character." },
    { q: "What is \"Python\"[1:4]?", options: ["Pyt", "yth", "ytho", "thon"], answer: 1, explain: "Slices include the start index and exclude the end index: indexes 1, 2, 3." },
    { q: "What is \"Python\"[::-1]?", options: ["Python", "nohtyP", "P", "Error"], answer: 1, explain: "A step of -1 walks the string backwards, reversing it." },
  ],
  prv7cVm2dxE: [
    { q: "What is 7 // 2?", options: ["3.5", "3", "4", "1"], answer: 1, explain: "// is floor division: it drops the fractional part." },
    { q: "What is 7 % 2?", options: ["1", "3", "3.5", "0"], answer: 0, explain: "% returns the remainder of the division." },
    { q: "What is 2 ** 3?", options: ["6", "5", "8", "9"], answer: 2, explain: "** is exponentiation: 2 × 2 × 2." },
    { q: "What does 10 / 2 return?", options: ["5", "5.0", "\"5\"", "Error"], answer: 1, explain: "The / operator always returns a float in Python 3." },
  ],
  v8ZehXS3XF0: [
    { q: "What does this print?", code: "x = 15\nif x > 20:\n    print(\"A\")\nelif x > 10:\n    print(\"B\")\nelse:\n    print(\"C\")", options: ["A", "B", "C", "B then C"], answer: 1, explain: "The first true condition wins (x > 10), and the rest are skipped." },
    { q: "How many elif blocks can one if statement have?", options: ["Only one", "Up to two", "As many as you need", "None"], answer: 2, explain: "You can chain any number of elif blocks." },
    { q: "What defines the body of an if block in Python?", options: ["Curly braces", "Indentation", "The word 'then'", "Semicolons"], answer: 1, explain: "Python uses indentation, not braces, to group statements." },
    { q: "Is the else block required?", options: ["Yes", "No, it's optional", "Only after elif", "Only in loops"], answer: 1, explain: "else is optional; it runs only if no previous condition was true." },
  ],
  "4YolrVX6f1Q": [
    { q: "How many times does this loop run?", code: "for i in range(3):\n    print(i)", options: ["2", "3", "4", "Infinite"], answer: 1, explain: "range(3) produces 0, 1, 2." },
    { q: "What is the last value printed by for i in range(1, 5)?", options: ["5", "4", "1", "0"], answer: 1, explain: "range stops before its end value, so it gives 1, 2, 3, 4." },
    { q: "When does the else block of a for loop run?", options: ["Always, before the loop", "When the loop finishes without break", "Only when break is used", "Never"], answer: 1, explain: "for…else runs the else part only if the loop was not stopped by break." },
    { q: "What does this print?", code: "for ch in \"hi\":\n    print(ch)", options: ["hi", "h then i", "0 then 1", "Error"], answer: 1, explain: "Looping over a string gives one character at a time." },
  ],
  "Izwd_n-Ufqo": [
    { q: "Which keyword defines a function?", options: ["func", "def", "function", "lambda only"], answer: 1, explain: "Functions are defined with def name(params):" },
    { q: "What does a function without a return statement return?", options: ["0", "An empty string", "None", "An error"], answer: 2, explain: "Python returns None automatically." },
    { q: "What does this print?", code: "def add(a, b):\n    return a + b\n\nprint(add(2, 3))", options: ["23", "5", "None", "a + b"], answer: 1, explain: "return sends the result back to the caller, which prints 5." },
    { q: "What happens to code written after return inside a function?", options: ["It runs normally", "It never runs", "It runs twice", "It raises an error"], answer: 1, explain: "return exits the function immediately." },
  ],

  // ─── Data Structures (Elzero) ────────────────────────────────────────────
  EpZH9JozUzA: [
    { q: "Are Python lists ordered and changeable?", options: ["Ordered and changeable", "Unordered and changeable", "Ordered and unchangeable", "Neither"], answer: 0, explain: "Lists keep insertion order and can be modified." },
    { q: "Can one list hold different data types?", options: ["No", "Yes", "Only numbers and strings", "Only if declared"], answer: 1, explain: "[1, \"a\", True] is a valid list." },
    { q: "What is nums after this code?", code: "nums = [1, 2, 3]\nnums[0] = 9", options: ["[1, 2, 3]", "[9, 2, 3]", "[1, 9, 3]", "Error"], answer: 1, explain: "Lists are mutable, so you can assign by index." },
    { q: "What does len([4, 5, 6]) return?", options: ["2", "3", "6", "15"], answer: 1, explain: "len counts the items." },
  ],
  b5cFjJ278Vk: [
    { q: "Which method adds one item to the end of a list?", options: ["add()", "append()", "insert()", "push()"], answer: 1, explain: "append(x) adds x at the end." },
    { q: "What is a after this code?", code: "a = [1, 2]\na.extend([3, 4])", options: ["[1, 2, [3, 4]]", "[1, 2, 3, 4]", "[3, 4, 1, 2]", "Error"], answer: 1, explain: "extend adds each element of the iterable; append would add the whole list as one item." },
    { q: "What does a.remove(5) do?", options: ["Removes the item at index 5", "Removes the first item equal to 5", "Removes all 5s", "Returns 5"], answer: 1, explain: "remove deletes the first matching value, not an index." },
    { q: "What does sort() return?", options: ["A new sorted list", "None — it sorts the list in place", "The first item", "True"], answer: 1, explain: "list.sort() changes the list itself and returns None; sorted(list) returns a new list." },
  ],
  gwKxpFG_h_8: [
    { q: "What is the main difference between a tuple and a list?", options: ["Tuples are unordered", "Tuples are immutable", "Tuples can't hold strings", "Tuples are faster to modify"], answer: 1, explain: "Once created, a tuple can't be changed." },
    { q: "How do you create a tuple with one item?", options: ["(5)", "(5,)", "[5]", "tuple 5"], answer: 1, explain: "The trailing comma makes it a tuple; (5) is just the number 5." },
    { q: "What does t.count(2) return for t = (2, 3, 2)?", options: ["1", "2", "3", "0"], answer: 1, explain: "count returns how many times the value appears." },
    { q: "What happens here?", code: "t = (1, 2)\nt[0] = 5", options: ["t becomes (5, 2)", "TypeError", "t becomes (1, 5)", "Nothing"], answer: 1, explain: "Tuples don't support item assignment." },
  ],
  PSc6QX4Py7k: [
    { q: "What is {1, 2, 2, 3}?", options: ["{1, 2, 2, 3}", "{1, 2, 3}", "[1, 2, 3]", "Error"], answer: 1, explain: "Sets store unique values only." },
    { q: "Can you access a set item by index, like s[0]?", options: ["Yes", "No, sets are unordered", "Only the first item", "Only with negative indexes"], answer: 1, explain: "Sets have no order, so they don't support indexing." },
    { q: "How do you create an empty set?", options: ["{}", "set()", "[]", "()"], answer: 1, explain: "{} creates an empty dictionary; use set() for an empty set." },
    { q: "Which items can a set contain?", options: ["Lists", "Dictionaries", "Immutable items like numbers, strings, tuples", "Anything"], answer: 2, explain: "Set items must be hashable (immutable)." },
  ],
  BQ7jFrysbQU: [
    { q: "A dictionary stores data as…", options: ["Indexes only", "Key-value pairs", "Unique values only", "Rows and columns"], answer: 1, explain: "Each value is accessed by its key." },
    { q: "Can a dictionary have two identical keys?", options: ["Yes", "No — the later one overwrites the earlier", "Only for strings", "Only in Python 2"], answer: 1, explain: "Keys are unique; repeating a key keeps the last value." },
    { q: "What does this print?", code: "user = {\"name\": \"Sara\", \"age\": 21}\nprint(user[\"name\"])", options: ["name", "Sara", "21", "Error"], answer: 1, explain: "Square brackets with the key return its value." },
    { q: "Which of these can't be a dictionary key?", options: ["\"id\"", "10", "(1, 2)", "[1, 2]"], answer: 3, explain: "Keys must be immutable; lists are mutable." },
  ],
  oNLaNJrU8r8: [
    { q: "What does user.get(\"email\") return if the key doesn't exist?", options: ["KeyError", "None", "\"\"", "False"], answer: 1, explain: "get returns None (or a default you pass) instead of raising an error." },
    { q: "What does user.keys() return?", options: ["All values", "All keys", "Key-value pairs", "The first key"], answer: 1, explain: "keys() returns a view of the dictionary's keys." },
    { q: "What does user.update({\"age\": 22}) do?", options: ["Adds a new dictionary inside", "Sets or replaces the age key", "Deletes age", "Returns 22"], answer: 1, explain: "update adds new keys or overwrites existing ones." },
    { q: "What does user.clear() do?", options: ["Deletes the variable", "Removes all items, leaving {}", "Removes the last item", "Resets values to None"], answer: 1, explain: "clear empties the dictionary but keeps the object." },
  ],
  zTLmupb3cKg: [
    { q: "What does this loop give you on each step?", code: "for k in scores:\n    ...", options: ["Values", "Keys", "(key, value) pairs", "Indexes"], answer: 1, explain: "Looping directly over a dictionary yields its keys." },
    { q: "Which method lets you loop over key and value together?", options: [".keys()", ".values()", ".items()", ".pairs()"], answer: 2, explain: "for k, v in d.items() unpacks each pair." },
    { q: "What does this print?", code: "d = {\"a\": 1, \"b\": 2}\nprint(sum(d.values()))", options: ["ab", "3", "2", "Error"], answer: 1, explain: "values() gives 1 and 2, and sum adds them." },
    { q: "Nested dictionaries are…", options: ["Not allowed", "Dictionaries whose values are dictionaries", "Lists of keys", "Only for JSON files"], answer: 1, explain: "A value can itself be a dictionary, e.g. {\"sara\": {\"age\": 21}}." },
  ],

  // ─── Pandas (Alex The Analyst) ───────────────────────────────────────────
  dUpyC40cF6Q: [
    { q: "Which function reads a CSV file into a DataFrame?", options: ["pd.open_csv()", "pd.read_csv()", "pd.load()", "pd.csv()"], answer: 1, explain: "pd.read_csv(\"file.csv\") returns a DataFrame." },
    { q: "Which function reads an Excel file?", options: ["pd.read_excel()", "pd.read_xlsx()", "pd.excel()", "pd.read_sheet()"], answer: 0, explain: "read_excel handles .xlsx and .xls (with a sheet_name option)." },
    { q: "What does df.head() show by default?", options: ["The first 5 rows", "The column names only", "The last 5 rows", "All rows"], answer: 0, explain: "head() returns the first 5 rows; head(10) returns 10." },
    { q: "A file uses tabs instead of commas. What do you pass to read_csv?", options: ["sep=\"\\t\"", "tabs=True", "delimiter=\",\"", "header=None"], answer: 0, explain: "sep (or delimiter) tells pandas which character separates columns." },
  ],
  "kB7FV-ijdqE": [
    { q: "How do you keep only rows where Sales is greater than 100?", options: ["df.filter(Sales > 100)", "df[df[\"Sales\"] > 100]", "df.where(\"Sales\" > 100)", "df[\"Sales\" > 100]"], answer: 1, explain: "A boolean condition inside df[...] keeps the matching rows." },
    { q: "How do you select two columns, Name and City?", options: ["df[\"Name\", \"City\"]", "df[[\"Name\", \"City\"]]", "df.Name.City", "df(\"Name\", \"City\")"], answer: 1, explain: "Pass a list of column names inside the brackets." },
    { q: "Which keeps rows whose Country is Saudi Arabia or Egypt?", options: ["df[df[\"Country\"].isin([\"Saudi Arabia\", \"Egypt\"])]", "df[df[\"Country\"] == [\"Saudi Arabia\", \"Egypt\"]]", "df.isin(\"Saudi Arabia\")", "df[\"Country\"].contains(\"Egypt\")"], answer: 0, explain: "isin checks membership in a list of values." },
    { q: "Which operator combines two conditions with AND?", options: ["and", "&&", "&", "+"], answer: 2, explain: "In pandas use & (and |) with each condition in parentheses." },
  ],
  mBCG9J1TVTc: [
    { q: "What does df.set_index(\"Country\") do?", options: ["Deletes the Country column", "Makes Country the row labels", "Sorts by Country", "Renames the index"], answer: 1, explain: "The column becomes the index used to label rows." },
    { q: "What is the difference between loc and iloc?", options: ["No difference", "loc uses labels, iloc uses integer positions", "loc is for columns only", "iloc uses labels"], answer: 1, explain: "df.loc[\"Egypt\"] uses the label; df.iloc[0] uses the position." },
    { q: "What does reset_index() do?", options: ["Removes all rows", "Moves the index back to a column and restores 0,1,2…", "Sorts the index", "Renames columns"], answer: 1, explain: "It turns the index back into a regular column." },
    { q: "Why set a meaningful index?", options: ["It's required", "Faster, clearer lookups by label", "It saves the file", "It removes duplicates"], answer: 1, explain: "Label-based lookups become simpler and quicker." },
  ],
  VRmXto2YA2I: [
    { q: "What does df.groupby(\"Branch\")[\"Sales\"].sum() return?", options: ["Total sales per branch", "Total sales overall", "Number of branches", "The first sale per branch"], answer: 0, explain: "Rows are grouped by branch, then Sales is summed inside each group." },
    { q: "Which function applies several aggregations at once?", options: [".agg()", ".many()", ".apply_all()", ".multi()"], answer: 0, explain: "e.g. .agg([\"mean\", \"max\", \"count\"])." },
    { q: "What does .count() return per group?", options: ["Sum of values", "Number of non-null values", "Unique values", "Average"], answer: 1, explain: "count ignores missing values." },
    { q: "How do you group by two columns?", options: ["groupby(\"A\" + \"B\")", "groupby([\"A\", \"B\"])", "groupby(\"A\").groupby(\"B\") only", "Not possible"], answer: 1, explain: "Pass a list of column names." },
  ],
  TPivN7tpdwc: [
    { q: "Which merge keeps only keys found in both tables?", options: ["left", "right", "outer", "inner"], answer: 3, explain: "An inner merge keeps matches only." },
    { q: "Which merge keeps every row from the left table?", options: ["left", "inner", "cross", "right"], answer: 0, explain: "Unmatched right-side values become NaN." },
    { q: "What does pd.concat() mainly do?", options: ["Joins on a key", "Stacks DataFrames together", "Sorts data", "Removes duplicates"], answer: 1, explain: "concat appends DataFrames along rows (or columns)." },
    { q: "Which parameter names the key column to merge on?", options: ["key=", "on=", "by=", "join="], answer: 1, explain: "e.g. df1.merge(df2, on=\"CustomerID\", how=\"left\")." },
  ],
  bDhvCp3_lYw: [
    { q: "Which method removes duplicate rows?", options: ["df.unique()", "df.drop_duplicates()", "df.remove_dupes()", "df.distinct()"], answer: 1, explain: "drop_duplicates keeps the first occurrence by default." },
    { q: "What does df[\"Name\"].str.strip() remove?", options: ["All spaces", "Spaces/characters at both ends", "Numbers", "The column"], answer: 1, explain: "strip trims leading and trailing characters (whitespace by default)." },
    { q: "Which method fills missing values?", options: ["fillna()", "dropna()", "isnull()", "replace_na()"], answer: 0, explain: "fillna(value) replaces NaN; dropna removes rows with NaN." },
    { q: "Why use inplace=True or reassign (df = df.drop(...))?", options: ["To speed up code", "Otherwise the change returns a new DataFrame and df stays the same", "To save to a file", "It is required for strings"], answer: 1, explain: "Most pandas methods return a new object; you must keep the result." },
  ],
  Liv6eeb1VfE: [
    { q: "What does df.info() show?", options: ["Charts", "Column types and non-null counts", "Only the first rows", "The file path"], answer: 1, explain: "info is a quick check for types and missing values." },
    { q: "What does df.describe() return?", options: ["Summary statistics for numeric columns", "Column names", "Duplicates", "Correlations"], answer: 0, explain: "count, mean, std, min, quartiles and max." },
    { q: "How do you count missing values per column?", options: ["df.isnull().sum()", "df.count_na()", "df.missing()", "df.null()"], answer: 0, explain: "isnull() marks NaN as True, and sum() counts them." },
    { q: "What does df.corr(numeric_only=True) help you find?", options: ["Duplicate rows", "Relationships between numeric columns", "Data types", "Outliers only"], answer: 1, explain: "It returns pairwise correlation coefficients." },
  ],

  // ─── SQL (Alex The Analyst) ──────────────────────────────────────────────
  wgRwITQHszU: [
    { q: "Which statement creates a new database?", options: ["NEW DATABASE shop;", "CREATE DATABASE shop;", "MAKE DATABASE shop;", "ADD DATABASE shop;"], answer: 1, explain: "CREATE DATABASE name; creates it." },
    { q: "Which command chooses the database to work in (MySQL)?", options: ["OPEN shop;", "USE shop;", "SELECT shop;", "GO shop;"], answer: 1, explain: "USE sets the current database." },
    { q: "A table is organized into…", options: ["Files and folders", "Rows and columns", "Keys only", "Slides"], answer: 1, explain: "Each row is a record and each column a field." },
    { q: "What is MySQL Workbench?", options: ["A programming language", "A visual tool to write queries and manage MySQL", "A spreadsheet", "A cloud database only"], answer: 1, explain: "It's the GUI used alongside the MySQL server." },
  ],
  HYD8KjPB9F8: [
    { q: "Which query returns every column of the employees table?", options: ["SELECT ALL employees;", "SELECT * FROM employees;", "GET * FROM employees;", "SELECT employees;"], answer: 1, explain: "* means all columns." },
    { q: "Which keyword removes duplicate values from the result?", options: ["UNIQUE", "DISTINCT", "DIFFERENT", "ONLY"], answer: 1, explain: "SELECT DISTINCT city FROM customers;" },
    { q: "Can SELECT compute new values, like salary * 1.1?", options: ["No", "Yes, calculations are allowed in SELECT", "Only with a function", "Only in WHERE"], answer: 1, explain: "Expressions in SELECT create calculated columns." },
    { q: "In which order are these clauses written?", options: ["FROM … SELECT", "SELECT … FROM", "WHERE … SELECT … FROM", "Any order"], answer: 1, explain: "SELECT columns FROM table is the basic shape." },
  ],
  MARn_mssG4A: [
    { q: "Which query returns employees older than 30?", options: ["SELECT * FROM emp WHERE age > 30;", "SELECT * FROM emp IF age > 30;", "SELECT * WHERE age > 30 FROM emp;", "SELECT * FROM emp HAVING age > 30;"], answer: 0, explain: "WHERE filters rows before any grouping." },
    { q: "Which pattern matches names that start with 'A'?", options: ["LIKE '%A'", "LIKE 'A%'", "= 'A*'", "LIKE '_A'"], answer: 1, explain: "% matches any characters after A." },
    { q: "What does the _ wildcard match in LIKE?", options: ["Any number of characters", "Exactly one character", "Nothing", "A space"], answer: 1, explain: "Use _ for a single character and % for any length." },
    { q: "How do you combine two conditions that must both be true?", options: ["OR", "AND", "NOT", "BOTH"], answer: 1, explain: "AND requires both conditions; OR requires at least one." },
  ],
  zgYqUP_PhQo: [
    { q: "What does GROUP BY department do with AVG(salary)?", options: ["Averages across all rows", "Gives one average per department", "Sorts departments", "Deletes duplicates"], answer: 1, explain: "Aggregations are calculated inside each group." },
    { q: "Default sort direction of ORDER BY is…", options: ["DESC", "ASC", "Random", "By insertion order"], answer: 1, explain: "Add DESC for highest-to-lowest." },
    { q: "Which query sorts by salary from highest to lowest?", options: ["ORDER BY salary ASC", "ORDER BY salary DESC", "SORT salary DESC", "GROUP BY salary DESC"], answer: 1, explain: "DESC = descending." },
    { q: "Non-aggregated columns in SELECT with GROUP BY should…", options: ["Be anything", "Appear in the GROUP BY", "Be numbers", "Be removed"], answer: 1, explain: "Otherwise the result is ambiguous (and rejected in strict mode)." },
  ],
  dCNjUOc1cBY: [
    { q: "What is the key difference between WHERE and HAVING?", options: ["No difference", "WHERE filters rows before grouping; HAVING filters groups after aggregation", "HAVING is faster", "WHERE only works on text"], answer: 1, explain: "Use HAVING for conditions on aggregates like AVG(salary) > 5000." },
    { q: "Which is valid?", options: ["WHERE AVG(salary) > 5000", "HAVING AVG(salary) > 5000", "GROUP AVG(salary) > 5000", "ORDER AVG(salary) > 5000"], answer: 1, explain: "Aggregates can't be used in WHERE." },
    { q: "HAVING usually comes…", options: ["Before FROM", "After GROUP BY", "Before WHERE", "At the start"], answer: 1, explain: "Order: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY." },
    { q: "Can one query use both WHERE and HAVING?", options: ["No", "Yes", "Only with JOIN", "Only in MySQL 5"], answer: 1, explain: "WHERE trims rows first, HAVING filters the grouped results." },
  ],
  lXQzD09BOH0: [
    { q: "Which JOIN returns only rows with a match in both tables?", options: ["LEFT JOIN", "INNER JOIN", "RIGHT JOIN", "FULL JOIN"], answer: 1, explain: "INNER JOIN keeps matches only." },
    { q: "A LEFT JOIN keeps…", options: ["Only matches", "All rows from the left table, with NULLs where there's no match", "All rows from the right table", "No rows"], answer: 1, explain: "Unmatched right-side columns become NULL." },
    { q: "Which clause states how two tables match?", options: ["WHERE", "ON", "WITH", "BY"], answer: 1, explain: "JOIN orders o ON o.customer_id = c.id" },
    { q: "What is a self join?", options: ["Joining a table to itself", "Joining without ON", "A join on views", "Not allowed"], answer: 0, explain: "Useful for comparing rows inside the same table, e.g. employees and their managers." },
  ],
  RYIiOG4LsvQ: [
    { q: "What does a CASE statement do?", options: ["Deletes rows", "Returns different values based on conditions", "Creates tables", "Joins tables"], answer: 1, explain: "It's SQL's if/else inside a query." },
    { q: "How does a CASE expression end?", options: ["STOP", "END", "DONE", "CLOSE"], answer: 1, explain: "CASE WHEN … THEN … ELSE … END" },
    { q: "If no WHEN matches and there is no ELSE, the result is…", options: ["0", "An error", "NULL", "The first value"], answer: 2, explain: "Missing ELSE defaults to NULL." },
    { q: "What label does age 25 get?", code: "CASE\n  WHEN age < 30 THEN 'Young'\n  WHEN age < 50 THEN 'Mid'\n  ELSE 'Senior'\nEND", options: ["Young", "Mid", "Senior", "Young and Mid"], answer: 0, explain: "CASE stops at the first true condition." },
  ],
  "7NBt0V8ebGk": [
    { q: "How do window functions differ from GROUP BY?", options: ["They delete rows", "They calculate across rows but keep every row", "They only sort", "No difference"], answer: 1, explain: "GROUP BY collapses rows; window functions add a column while keeping rows." },
    { q: "Which clause defines the window's groups?", options: ["PARTITION BY", "GROUP WITH", "SPLIT BY", "WINDOW ON"], answer: 0, explain: "e.g. AVG(salary) OVER (PARTITION BY dept)." },
    { q: "Salaries 100, 100, 90 — what does RANK() give the third row?", options: ["2", "3", "1", "NULL"], answer: 1, explain: "RANK skips after ties (1, 1, 3); DENSE_RANK would give 2." },
    { q: "What does ROW_NUMBER() do?", options: ["Counts all rows", "Gives each row a unique sequential number", "Ranks with ties", "Returns the row count"], answer: 1, explain: "Even ties get different numbers." },
  ],

  // ─── Visualization (Corey Schafer) ───────────────────────────────────────
  UO98lJQ3QGI: [
    { q: "Which import is standard for Matplotlib plotting?", options: ["import matplotlib as plt", "import matplotlib.pyplot as plt", "import plot", "from pandas import plt"], answer: 1, explain: "pyplot provides the plotting functions." },
    { q: "Which function draws a line chart?", options: ["plt.line()", "plt.plot()", "plt.draw()", "plt.chart()"], answer: 1, explain: "plt.plot(x, y) draws lines." },
    { q: "What does plt.legend() need to show labels?", options: ["Nothing", "label= in each plot call", "A title", "Colors"], answer: 1, explain: "Set label=\"...\" when plotting, then call legend()." },
    { q: "Which function adds axis titles?", options: ["plt.xlabel() / plt.ylabel()", "plt.axis_title()", "plt.labels()", "plt.name()"], answer: 0, explain: "Also plt.title() for the chart title." },
  ],
  nKxLfUrkLE8: [
    { q: "Which function draws a vertical bar chart?", options: ["plt.bar()", "plt.barh()", "plt.hist()", "plt.column()"], answer: 0, explain: "barh draws horizontal bars." },
    { q: "Why use horizontal bars (barh) for many categories?", options: ["They're faster", "Long labels are easier to read", "They're required for CSVs", "They show time better"], answer: 1, explain: "Horizontal bars leave room for long category names." },
    { q: "Which Python tool counts how often each item appears?", options: ["collections.Counter", "math.count", "list.sum", "set.count"], answer: 0, explain: "Counter(...).most_common(15) returns the top items." },
    { q: "To place bars side by side for two groups, you…", options: ["Use the same x values", "Shift x positions by the bar width", "Use plt.pie", "Can't"], answer: 1, explain: "Offset each group's x positions so bars don't overlap." },
  ],
  XDv6T4a0RNc: [
    { q: "What does a histogram show?", options: ["Parts of a whole", "The distribution of values across ranges (bins)", "Trends over time", "Relationships between two variables"], answer: 1, explain: "Each bar counts how many values fall in a range." },
    { q: "What does the bins parameter control?", options: ["Colors", "How values are split into ranges", "Chart size", "Labels"], answer: 1, explain: "You can pass a number of bins or explicit edges." },
    { q: "How can you mark the median on a histogram?", options: ["plt.axvline(median)", "plt.median()", "plt.line(median)", "It's automatic"], answer: 0, explain: "axvline draws a vertical reference line." },
    { q: "When is log=True useful for a histogram?", options: ["Always", "When a few bins are much taller than the rest", "For text data", "Never"], answer: 1, explain: "A log scale keeps small bins visible." },
  ],
  zZZ_RCwp49g: [
    { q: "What is a scatter plot best for?", options: ["Parts of a whole", "Relationship between two numeric variables", "One category's total", "Time series only"], answer: 1, explain: "Each point is an (x, y) pair." },
    { q: "Which function draws a scatter plot?", options: ["plt.scatter()", "plt.points()", "plt.dot()", "plt.plot(kind='dots')"], answer: 0, explain: "plt.scatter(x, y)" },
    { q: "What does the c= argument control?", options: ["Chart size", "Point colors (can map to a value)", "Number of points", "Axis limits"], answer: 1, explain: "Pass a column to color points by a third variable, with a colorbar." },
    { q: "When most points are crowded near zero, what helps?", options: ["A pie chart", "Log scale on the axes", "Removing axes", "Bigger title"], answer: 1, explain: "plt.xscale('log') / plt.yscale('log') spread them out." },
  ],
  _LWjaAiKaf8: [
    { q: "Which function plots dates on the x-axis?", options: ["plt.plot_date() / plt.plot() with datetime values", "plt.dates()", "plt.timeline()", "plt.calendar()"], answer: 0, explain: "Matplotlib understands datetime values on the axis." },
    { q: "What does plt.gcf().autofmt_xdate() do?", options: ["Sorts dates", "Rotates and aligns date labels so they don't overlap", "Removes dates", "Converts to strings"], answer: 1, explain: "It makes crowded date labels readable." },
    { q: "Why convert a column with pd.to_datetime()?", options: ["To save memory only", "So dates are sorted and plotted as time, not text", "To remove NaN", "It's required for CSVs"], answer: 1, explain: "Text dates sort alphabetically and plot incorrectly." },
    { q: "Which class helps format date labels?", options: ["matplotlib.dates.DateFormatter", "plt.DateStyle", "pandas.Formatter", "datetime.Label"], answer: 0, explain: "e.g. DateFormatter('%b %d, %Y')." },
  ],
  "XFZRVnP-MTU": [
    { q: "What does fig, ax = plt.subplots() return?", options: ["Two charts", "A figure and an axes object", "A list of lines", "Data"], answer: 1, explain: "The figure is the whole image; each axes is one chart." },
    { q: "How do you create two charts stacked vertically?", options: ["plt.subplots(nrows=2, ncols=1)", "plt.subplots(2, 2)", "plt.stack(2)", "plt.figure(2)"], answer: 0, explain: "nrows=2, ncols=1 gives two axes, one above the other." },
    { q: "What does sharex=True do?", options: ["Copies data", "Makes subplots share the same x-axis", "Merges charts", "Hides the x-axis"], answer: 1, explain: "Useful when comparing series over the same range." },
    { q: "Why use the object-oriented style (ax.plot) over plt.plot?", options: ["It's shorter", "It's clearer which chart you're editing when there are several", "It's required", "It's faster to render"], answer: 1, explain: "Each axes is controlled explicitly." },
  ],

  // ─── Portfolio Project (Alex The Analyst) ────────────────────────────────
  qfyynHBFOsM: [
    { q: "What is the goal of data exploration in a project?", options: ["To make charts pretty", "To understand the data and find patterns before conclusions", "To delete data", "To write the final report"], answer: 1, explain: "Exploration shapes the questions you can answer." },
    { q: "Why use CAST or CONVERT when calculating ratios?", options: ["To rename columns", "To avoid integer division and wrong results", "To speed up queries", "To remove NULLs"], answer: 1, explain: "Dividing integers can truncate; convert to a decimal type first." },
    { q: "What is a CTE?", options: ["A temporary named result used inside one query (WITH …)", "A permanent table", "A type of index", "A chart"], answer: 0, explain: "CTEs make multi-step queries readable." },
    { q: "Why create a VIEW at the end of exploration?", options: ["To store the query for later use, e.g. in a visualization", "To delete the raw table", "To export to Excel automatically", "Views are faster than tables"], answer: 0, explain: "A view saves a query you can reuse like a table." },
    { q: "What is a rolling count (e.g. cumulative vaccinations)?", options: ["A random sample", "A running total that adds each new row to the previous total", "An average", "A duplicate check"], answer: 1, explain: "Often done with SUM(...) OVER (PARTITION BY … ORDER BY …)." },
  ],
  "8rO7ztF4NtU": [
    { q: "Why standardize a date column during cleaning?", options: ["To look nicer", "Inconsistent formats break sorting, filtering and joins", "Dates can't be cleaned", "To delete time zones"], answer: 1, explain: "Clean dates behave consistently in every query." },
    { q: "How can you fill missing addresses using other rows?", options: ["Delete them", "Self join on a shared ID and copy the non-null value", "Replace with 'N/A' always", "Use ORDER BY"], answer: 1, explain: "Rows with the same parcel ID should share an address." },
    { q: "Which function helps split '123 Main St, Nashville' into parts?", options: ["SUBSTRING with CHARINDEX (or PARSENAME)", "SUM", "ROUND", "COUNT"], answer: 0, explain: "String functions locate the comma and cut the text." },
    { q: "How can you find duplicate rows in SQL?", options: ["ROW_NUMBER() OVER (PARTITION BY the identifying columns) > 1", "SELECT DISTINCT only", "ORDER BY", "GROUP BY with no aggregate"], answer: 0, explain: "Rows numbered 2+ inside the same partition are duplicates." },
    { q: "What is a good practice before deleting data?", options: ["Delete directly", "Work on a copy or keep the raw table untouched", "Drop the database", "Nothing"], answer: 1, explain: "Keep raw data so mistakes are recoverable." },
  ],
  iPYVYBtUTyE: [
    { q: "A correlation of 0.9 between budget and gross means…", options: ["No relationship", "A strong positive relationship", "A strong negative relationship", "Budget causes gross"], answer: 1, explain: "Correlation shows association, not causation." },
    { q: "Which pandas method returns a correlation matrix?", options: ["df.corr()", "df.matrix()", "df.relate()", "df.cov_only()"], answer: 0, explain: "Use numeric_only=True when text columns exist." },
    { q: "Which chart is common for showing a correlation matrix?", options: ["Pie chart", "Heatmap", "Line chart", "Histogram"], answer: 1, explain: "sns.heatmap(df.corr(), annot=True)." },
    { q: "Why convert text categories to numeric codes before correlation?", options: ["corr() only works with numbers", "To make them shorter", "To delete them", "To sort them"], answer: 0, explain: "e.g. df[col].astype('category').cat.codes." },
    { q: "Why check for missing values before analysis?", options: ["They can distort results or break calculations", "They don't matter", "They speed things up", "They are always zero"], answer: 0, explain: "Decide whether to drop, fill, or flag them." },
  ],
};

export function quizFor(videoId: string) {
  return QUIZZES[videoId] ?? [];
}

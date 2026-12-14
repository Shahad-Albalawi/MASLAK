// Reference solutions used only by the dev validation page (never linked in the app).
// Key: `${courseId}:${taskId}`.

export const SOLUTIONS: Record<string, string> = {
  "python-basics:grade": `def grade(score):
    if score >= 90:
        return "A"
    elif score >= 80:
        return "B"
    elif score >= 70:
        return "C"
    return "F"`,
  "python-basics:vowels": `def count_vowels(text):
    return sum(1 for ch in text.lower() if ch in "aeiou")`,
  "python-basics:total": `def total_price(prices, tax):
    return round(sum(prices) * (1 + tax), 2)`,

  "data-structures:unique": `def unique_sorted(items):
    return sorted(set(items))`,
  "data-structures:words": `def word_count(text):
    counts = {}
    for w in text.lower().split():
        counts[w] = counts.get(w, 0) + 1
    return counts`,
  "data-structures:top": `def top_customer(orders):
    totals = {}
    for o in orders:
        totals[o["customer"]] = totals.get(o["customer"], 0) + o["amount"]
    return max(totals, key=totals.get)`,

  "pandas:clean": `clean = df.copy()
clean["branch"] = clean["branch"].str.strip()
clean = clean.drop_duplicates().dropna(subset=["price"])`,
  "pandas:revenue": `clean = df.copy()
clean["branch"] = clean["branch"].str.strip()
clean = clean.drop_duplicates().dropna(subset=["price"])
clean["revenue"] = clean["qty"] * clean["price"]
revenue_by_branch = clean.groupby("branch")["revenue"].sum().sort_values(ascending=False)`,
  "pandas:month": `clean = df.copy()
clean["branch"] = clean["branch"].str.strip()
clean = clean.drop_duplicates().dropna(subset=["price"])
clean["revenue"] = clean["qty"] * clean["price"]
clean["month"] = pd.to_datetime(clean["date"]).dt.strftime("%Y-%m")
best_month = clean.groupby("month")["revenue"].sum().idxmax()`,

  "sql:count": `SELECT COUNT(*) AS completed_orders FROM orders WHERE status != 'returned';`,
  "sql:branch-revenue": `SELECT b.name AS branch, SUM(oi.qty * oi.unit_price) AS revenue
FROM orders o
JOIN branches b ON b.id = o.branch_id
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'completed'
GROUP BY b.name
ORDER BY revenue DESC;`,
  "sql:top-product": `WITH totals AS (
  SELECT b.name AS branch, oi.product, SUM(oi.qty) AS qty
  FROM orders o
  JOIN branches b ON b.id = o.branch_id
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status = 'completed'
  GROUP BY b.name, oi.product
)
SELECT branch, product, qty FROM totals t
WHERE qty = (SELECT MAX(qty) FROM totals t2 WHERE t2.branch = t.branch);`,

  "visualization:line": `fig1, ax1 = plt.subplots()
ax1.plot(monthly.index, monthly.values, marker="o")
ax1.set_title("Monthly revenue")
ax1.set_xlabel("Month")
ax1.set_ylabel("Revenue (SAR)")`,
  "visualization:barh": `fig2, ax2 = plt.subplots()
s = branches.sort_values()
ax2.barh(s.index, s.values)
ax2.set_title("Revenue by branch")`,
  "visualization:hist": `fig3, ax3 = plt.subplots()
ax3.hist(order_values, bins=5)
ax3.axvline(order_values.median(), color="red", linestyle="--")`,

  "portfolio-project:clean": `movies_clean = movies.dropna(subset=["budget", "gross"]).copy()
movies_clean["year"] = movies_clean["year"].astype(int)`,
  "portfolio-project:corr": `movies_clean = movies.dropna(subset=["budget", "gross"]).copy()
movies_clean["year"] = movies_clean["year"].astype(int)
corr_budget_gross = round(float(movies_clean["budget"].corr(movies_clean["gross"])), 2)`,
  "portfolio-project:genre": `movies_clean = movies.dropna(subset=["budget", "gross"]).copy()
movies_clean["profit"] = movies_clean["gross"] - movies_clean["budget"]
genre_profit = movies_clean.groupby("genre")["profit"].mean().sort_values(ascending=False)
top_genre = genre_profit.index[0]`,
};

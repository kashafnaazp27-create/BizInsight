
from flask import Flask, render_template, request, redirect,jsonify
from datetime import date

app = Flask(__name__)

sales = []
expenses = []



@app.route("/")
def home():
    total_sales = sum(sale["total"] for sale in sales)
    total_expenses = sum(expense["amount"] for expense in expenses)
    profit = total_sales - total_expenses

    highest_product = "No sales yet"
    highest_expense = "No expenses yet"

    if sales:
        product_totals = {}

        for sale in sales:
            product = sale["product"]
            product_totals[product] = product_totals.get(product, 0) + sale["quantity"]

        highest_product = max(product_totals, key=product_totals.get)

    if expenses:
        highest = max(expenses, key=lambda expense: expense["amount"])
        highest_expense = highest["name"]

    current_month = date.today().strftime("%Y-%m")

    monthly_sales = sum(
        sale["total"] for sale in sales
        if sale["date"].startswith(current_month)
    )

    monthly_expenses = sum(
        expense["amount"] for expense in expenses
        if expense["date"].startswith(current_month)
    )

    monthly_profit = monthly_sales - monthly_expenses

    return render_template(
        "index.html",
        sales=sales,
        expenses=expenses,
        total_sales=total_sales,
        total_expenses=total_expenses,
        profit=profit,
        highest_product=highest_product,
        highest_expense=highest_expense,
        monthly_sales=monthly_sales,
        monthly_expenses=monthly_expenses,
        monthly_profit=monthly_profit
       
    )



@app.route("/add-sale", methods=["POST"])
def add_sale():
    product = request.form["product"]
    quantity = int(request.form["quantity"])
    price = float(request.form["price"])

    total = quantity * price

    sales.append({
        "product": product,
        "quantity": quantity,
        "price": price,
        "total": total,
        "date": date.today().strftime("%Y-%m-%d")
    })

    return jsonify({"success": True})

@app.route("/add-expense", methods=["POST"])
def add_expense():
    name = request.form["name"]
    amount = float(request.form["amount"])

    expenses.append({
        "name": name,
        "amount": amount,
        "date": date.today().strftime("%Y-%m-%d")
    })

    return jsonify({"success": True})
@app.route("/reset-demo", methods=["POST"])
def reset_demo():
    sales.clear()
    expenses.clear()

    return jsonify({"success": True})

if __name__ == "__main__":
    app.run(debug=True)

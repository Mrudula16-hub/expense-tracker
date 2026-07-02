import React, { useState, useEffect } from 'react'
import { Pie } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import './App.css'

ChartJS.register(ArcElement, Tooltip, Legend)

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Other']
const COLORS = ['#ff6384', '#36a2eb', '#ffce56', '#4bc0c0', '#9966ff', '#ff9f40']

function App() {
  const [expenses, setExpenses] = useState([])
  const [category, setCategory] = useState('Food')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => { fetchExpenses() }, [])

  const fetchExpenses = async () => {
    const res = await fetch('http://localhost:5000/expenses')
    const data = await res.json()
    setExpenses(data)
  }

  const addExpense = async () => {
    if (!amount || isNaN(amount)) return alert('enter a valid amount')
    await fetch('http://localhost:5000/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, amount: parseFloat(amount), description })
    })
    setAmount('')
    setDescription('')
    fetchExpenses()
  }

  const deleteExpense = async (id) => {
    await fetch(`http://localhost:5000/expenses/${id}`, { method: 'DELETE' })
    fetchExpenses()
  }

  const total = expenses.reduce((sum, e) => sum + e.amount, 0)

  const categoryTotals = CATEGORIES.map((cat, i) => ({
    name: cat,
    total: expenses.filter(e => e.category === cat).reduce((sum, e) => sum + e.amount, 0),
    color: COLORS[i]
  })).filter(c => c.total > 0)

  const pieData = {
    labels: categoryTotals.map(c => c.name),
    datasets: [{
      data: categoryTotals.map(c => c.total),
      backgroundColor: categoryTotals.map(c => c.color),
      borderWidth: 2,
      borderColor: '#fff'
    }]
  }

  return (
    <div className="app">

      {/* header */}
      <div className="header">
        <h1>💰 expense tracker</h1>
        <div className="total-badge">total: ₹{total.toLocaleString()}</div>
      </div>

      {/* add expense form */}
      <div className="card">
        <h2>add expense</h2>
        <div className="form-row">
          <select value={category} onChange={e => setCategory(e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <input
            type="number"
            placeholder="amount (₹)"
            value={amount}
            onChange={e => setAmount(e.target.value)}
          />
          <input
            type="text"
            placeholder="description (optional)"
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
          <button onClick={addExpense}>+ add</button>
        </div>
      </div>

      {/* chart + category breakdown */}
      {categoryTotals.length > 0 && (
        <div className="card two-col">

          {/* pie chart */}
          <div className="pie-wrap">
            <h2>spending breakdown</h2>
            <Pie data={pieData} options={{
              plugins: {
                legend: { display: false },
                tooltip: {
                  callbacks: {
                    label: ctx => ` ₹${ctx.parsed.toLocaleString()} (${Math.round(ctx.parsed / total * 100)}%)`
                  }
                }
              }
            }} />
          </div>

          {/* category bars */}
          <div className="bars-wrap">
            <h2>by category</h2>
            {categoryTotals.map(c => (
              <div key={c.name} className="category-row">
                <span className="cat-dot" style={{ background: c.color }} />
                <span className="cat-name">{c.name}</span>
                <div className="bar-wrap">
                  <div className="bar" style={{
                    width: `${(c.total / total) * 100}%`,
                    background: c.color
                  }} />
                </div>
                <span className="cat-amount">₹{c.total.toLocaleString()}</span>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* expense list */}
      <div className="card">
        <h2>all expenses {expenses.length > 0 && `(${expenses.length})`}</h2>
        {expenses.length === 0 ? (
          <p className="empty">no expenses yet. add one above!</p>
        ) : (
          <div className="expense-list">
            {[...expenses].reverse().map(e => (
              <div key={e.id} className="expense-item">
                <div className="expense-left">
                  <span className="expense-cat" style={{
                    background: COLORS[CATEGORIES.indexOf(e.category)]
                  }}>{e.category}</span>
                  <span className="expense-desc">{e.description || '—'}</span>
                  <span className="expense-date">{e.date}</span>
                </div>
                <div className="expense-right">
                  <span className="expense-amount">₹{e.amount.toLocaleString()}</span>
                  <button className="delete-btn" onClick={() => deleteExpense(e.id)}>✕</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}

export default App
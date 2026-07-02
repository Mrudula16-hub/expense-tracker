const express = require('express')
const cors = require('cors')

const app = express()

app.use(cors())
app.use(express.json())

let expenses = []

app.get('/expenses', (req, res) => {
  res.json(expenses)
})

app.post('/expenses', (req, res) => {
  const expense = {
    id: Date.now(),
    category: req.body.category,
    amount: req.body.amount,
    date: new Date().toLocaleDateString()
  }
  expenses.push(expense)
  res.json({ message: 'expense added!', expense })
})

app.delete('/expenses/:id', (req, res) => {
  expenses = expenses.filter(e => e.id !== parseInt(req.params.id))
  res.json({ message: 'deleted!' })
})

app.listen(5000, () => {
  console.log('server running on port 5000')
})
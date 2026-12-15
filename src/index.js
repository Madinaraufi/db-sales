import { Hono } from 'hono'
import { sql } from 'bun'

const app = new Hono()

const layout = (body) => `
  <!DOCTYPE html>
  <html>
    <head>
      <title>Daily Sales Register</title>
      <style>
  body {
    background-color: black;
    color: yellow;
    font-family: Arial, sans-serif;
    padding: 2rem;
  }
  table {
    border-collapse: collapse;
    margin-top: 1rem;
  }
  th, td {
    border: 1px solid yellow;
    padding: 0.5rem 1rem;
    text-align: left;
  }
  button {
    background-color: black;
    color: yellow;
    border: 1px solid yellow;
    padding: 0.25rem 0.75rem;
    cursor: pointer;
  }
</style>
    </head>
    <body>
      <h1>Daily Sales Register</h1>
      ${body}
    </body>
  </html>
`

// main page route: you will edit this line often
// READ: one page with the form and every row
app.get('/', async (c) => {
  // (5) the sales query goes here
  // (7) the total query goes here
  return c.html(layout(`
    <form method="post" action="/add">
      <input type="date" name="sale_date" required />
      <input type="number" name="amount" step="0.01" min="0"
             placeholder="amount" required />
      <button>add</button>
    </form>
    <!-- (5) the sales table goes here -->
    <!-- (7) the Total sales line goes here -->
  `))
})


// CREATE / UPDATE: the date is the primary key,
// so re-entering a day replaces its amount
app.post('/add', async (c) => {
  const body = await c.req.parseBody()
  await sql`INSERT INTO sales (sale_date, amount)
            VALUES (${body.sale_date}, ${body.amount})
            ON CONFLICT (sale_date) DO UPDATE SET amount = EXCLUDED.amount`
  return c.redirect('/')
})
// DELETE
app.post('/delete', async (c) => {
  const body = await c.req.parseBody()
  await sql`DELETE FROM sales WHERE sale_date = ${body.sale_date}`
  return c.redirect('/')
})
app.get('/db-test', async (c) => {
  try {
    const rows = await sql`SELECT COUNT(*) AS n FROM sales`
    return c.text(`Connected to Neon! Sales records: ${rows[0].n}`)
  } catch (error) {
    return c.text(`Database error: ${error.message}`, 500)
  }
})
export default app
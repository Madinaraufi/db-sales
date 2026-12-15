import { Hono } from 'hono'
import { sql } from 'bun'

const app = new Hono()

// connection test: count the rows in the sales table
app.get('/', async (c) => {
  const [row] = await sql`SELECT COUNT(*) AS n FROM sales`
  return c.text(`Connected to Neon. Rows in sales: ${row.n}`)
})

export default app
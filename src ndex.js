import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { serveStatic } from '@hono/node-server/serve-static'

const app = new Hono()

// Todoデータ
let todos = [
  {
    id: 1,
    title: 'Honoを勉強する',
    completed: false
  }
]

let nextId = 2

// 静的ファイル
app.use('/*', serveStatic({ root: './public' }))

// Todo一覧
app.get('/api/todos', (c) => {
  return c.json(todos)
})

// Todo作成
app.post('/api/todos', async (c) => {
  const body = await c.req.json()

  if (!body.title || body.title.trim() === '') {
    return c.json(
      { error: 'タイトルを入力してください' },
      400
    )
  }

  const todo = {
    id: nextId++,
    title: body.title.trim(),
    completed: false
  }

  todos.push(todo)

  return c.json(todo, 201)
})

// Todo更新
app.put('/api/todos/:id', async (c) => {
  const id = Number(c.req.param('id'))
  const body = await c.req.json()

  const todo = todos.find((todo) => todo.id === id)

  if (!todo) {
    return c.json({ error: 'Todoが見つかりません' }, 404)
  }

  if (typeof body.title === 'string') {
    todo.title = body.title.trim()
  }

  if (typeof body.completed === 'boolean') {
    todo.completed = body.completed
  }

  return c.json(todo)
})

// Todo削除
app.delete('/api/todos/:id', (c) => {
  const id = Number(c.req.param('id'))

  const index = todos.findIndex((todo) => todo.id === id)

  if (index === -1) {
    return c.json({ error: 'Todoが見つかりません' }, 404)
  }

  todos.splice(index, 1)

  return c.json({ message: '削除しました' })
})

const port = 3000

console.log(`Server is running on http://localhost:${port}`)

serve({
  fetch: app.fetch,
  port
})

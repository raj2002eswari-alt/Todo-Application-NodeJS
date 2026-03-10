const express = require("express")
const {open} = require("sqlite")
const sqlite3 = require("sqlite3")
const path = require("path")
const app = express()
app.use(express.json())

let db = null
const dbPath = path.join(__dirname, 'todoApplication.db')

const intializeDBAndServer = async () =>{
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database
    })
    app.listen(3000, ()=>{
      console.log('Server Runnig at http://localhost:3000/')
    })
  }
  catch (e) {
    console.log(`DB Error: ${e.message}`)
    process.exit(1)
  }
}
intializeDBAndServer()

const hasPriorityAndStatusProperties = reqQuery =>{
  return (
    reqQuery.priority !== undefined && reqQuery.status !== undefined
  )
}
const hasPriorityProperties = reqQuery =>{
  return (
    reqQuery.priority !== undefined
  )
}
const hasStatusProperties = reqQuery =>{
  return (
    reqQuery.status !== undefined
  )
}

//api1
app.get('/todos/', async (req, res)=>{
  let dta = null
  let getTodoQuery = ''
  const {search_q = '', priority, status} = req.query

  switch (true) {
    case hasPriorityAndStatusProperties(req.query):
      getTodoQuery = `
            SELECT *
            FROM 
              todo
            WHERE
               todo LIKE '%${search_q}%'
               AND status = '${status}'
               AND priority = '${priority}';`
      break

    case hasPriorityProperties(req.query):
      getTodoQuery = `
            SELECT *
            FROM 
              todo
            WHERE
               todo LIKE '%${search_q}%' AND 
               priority = '${priority}';`
      break

    case hasStatusProperties(req.query):
      getTodoQuery = `
            SELECT *
            FROM 
              todo
            WHERE
               todo LIKE '%${search_q}%' AND 
               status = '${status}';`
      break

    default:
      getTodoQuery = `
            SELECT *
            FROM 
              todo
            WHERE
               todo LIKE '%${search_q}%';`
  }
  data = await db.all(getTodoQuery)
  res.send(data)
})
//API 2
app.get('/todos/:todoId/', async (req, res) => {
  const {todoId} = req.params
  const getTodoQuery = `
            SELECT *
            FROM 
              todo
            WHERE
               id= '${todoId}';`
  const todo = await db.get(getTodoQuery)
  res.send(todo)
})

//API3
app.post('/todos/', async (req, res) => {
  const {id, todo, priority, status} = req.body

  const postTodoQuery = `
            INSERT INTO 
            todo(id, todo, priority, status)
            VALUES
           ('${id}', '${todo}', '${priority}', '${status}');`
  await db.run(postTodoQuery)
  res.send('Todo Successfully Added')
})

//API4
app.put('/todos/:todoId/', async (req, res) => {
  const {todoId} = req.params
  let updateColumn = ''
  const requestBody = req.body

  switch (true) {
    case requestBody.status !== undefined:
      updateColumn = 'Status'
      break

    case requestBody.priority !== undefined:
      updateColumn = 'Priority'
      break

    case requestBody.todo !== undefined:
      updateColumn = 'Todo'
      break
  }

  const previousTodoQuery = `
            SELECT *
            FROM 
              todo
            WHERE
               id= '${todoId}';`
  const previousTodo = await db.get(previousTodoQuery)

  const {
    todo = previousTodo.todo,
    priority = previousTodo.priority,
    status = previousTodo.status,
  } = req.body

  const updateTodoQuery = `
            UPDATE 
              todo
            SET
               todo = '${todo}',
               priority = '${priority}',
               status = '${status}'
            WHERE
               id= '${todoId}';`
  await db.run(updateTodoQuery)
  res.send(`${updateColumn} Updated`)
})

//API 5
app.delete('/todos/:todoId/', async (req, res) => {
  const {todoId} = req.params
  const deleteTodoQuery = `
            DELETE FROM 
              todo
            WHERE
               id= '${todoId}';`
  await db.get(deleteTodoQuery)
  res.send('Todo Deleted')
})

module.exports = app

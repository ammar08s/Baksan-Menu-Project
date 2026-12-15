import express from 'express'
import { healthRouter } from './features/health/health.routes.js'
import { notFound } from './middleware/not-found.middleware.js'

const app = express()

app.use(express.json())
app.use(healthRouter)
app.use(notFound)

export { app }

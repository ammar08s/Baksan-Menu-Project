import express from 'express'
import { healthRouter } from './features/health/health.routes.js'
import { notFound } from './middleware/not-found.middleware.js'
import { errorHandler } from './middleware/error-handler.middleware.js'
import { authRouter } from './features/auth/auth.routes.js'
import { sessionMiddleware } from './middleware/session.middleware.js'
import { usersRouters } from './features/users/users.routes.js'
import { branchOwnerMenuRouter } from './features/branch-owner-me/branch-owner-menu.routes.js'
import { publicMenuRouter } from './features/public-menu/public-menu.routes.js'
import { catalogRouter } from './features/catalog/catalog.routes.js'
import { branchesRouter } from './features/branches/branches.router.js'

const app = express()

app.use(express.json())
app.use(sessionMiddleware)
app.use(catalogRouter)
app.use(branchesRouter)
app.use(publicMenuRouter)
app.use(branchOwnerMenuRouter)
app.use(authRouter)
app.use(usersRouters)
app.use(healthRouter)
app.use(notFound)
app.use(errorHandler)

export { app }

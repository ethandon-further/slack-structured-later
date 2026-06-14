import { Router } from 'express'

export default function tabsRouter(data) {
  const router = Router()

  router.get('/', (_req, res) => {
    res.json(data.tabs)
  })

  return router
}

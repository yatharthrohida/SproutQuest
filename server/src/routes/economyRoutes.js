import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireCsrf } from '../middleware/csrfProtection.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { getTodayIsoDate, isValidIsoDate, isValidUuid } from '../utils/validation.js';
import { createTodo, listTodos, updateTodo, deleteTodo, setTodoCompletion } from '../services/todoService.js';
import { getWallet, getFlowerCatalog, purchaseFlower } from '../services/coinService.js';

const router = Router();
router.use(requireAuth);
const today = (req) => getTodayIsoDate(req.get('X-Time-Zone'));
function dateValue(value) {
  if (!isValidIsoDate(value)) throw new AppError('Expected a valid YYYY-MM-DD date.', 400, 'INVALID_DATE');
  return value;
}
function todoId(req) {
  if (!isValidUuid(req.params.id)) throw new AppError('Invalid todo ID.', 400, 'INVALID_TODO_ID');
  return req.params.id;
}
function titleValue(value) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > 160) {
    throw new AppError('Title must contain 1 to 160 characters.', 400, 'INVALID_TITLE');
  }
  return value.trim();
}

router.get('/todos', asyncHandler(async (req, res) => {
  const date = req.query.date === undefined ? today(req) : dateValue(req.query.date);
  res.json({ status: 'ok', date, todos: await listTodos(req.userId, date) });
}));
router.post('/todos', requireCsrf, asyncHandler(async (req, res) => {
  const title = titleValue(req.body?.title);
  const date = req.body?.date === undefined ? today(req) : dateValue(req.body.date);
  res.status(201).json({ status: 'ok', todo: await createTodo(req.userId, title, date) });
}));
router.patch('/todos/:id', requireCsrf, asyncHandler(async (req, res) => {
  const id = todoId(req);
  const title = req.body?.title === undefined ? null : titleValue(req.body.title);
  const date = req.body?.date === undefined ? null : dateValue(req.body.date);
  if (title === null && date === null) throw new AppError('Provide title or date.', 400, 'VALIDATION_ERROR');
  res.json({ status: 'ok', todo: await updateTodo(req.userId, id, title, date) });
}));
router.delete('/todos/:id', requireCsrf, asyncHandler(async (req, res) => {
  await deleteTodo(req.userId, todoId(req));
  res.json({ status: 'ok' });
}));
router.patch('/todos/:id/completion', requireCsrf, asyncHandler(async (req, res) => {
  if (typeof req.body?.completed !== 'boolean') throw new AppError('completed must be a boolean.', 400, 'VALIDATION_ERROR');
  const result = await setTodoCompletion(req.userId, todoId(req), req.body.completed, today(req));
  res.json({ status: 'ok', ...result });
}));
router.get('/wallet', asyncHandler(async (req, res) => {
  res.json({ status: 'ok', ...await getWallet(req.userId) });
}));
router.get('/flowers', asyncHandler(async (req, res) => {
  res.json({ status: 'ok', flowers: await getFlowerCatalog(req.userId) });
}));
router.post('/flowers/:id/purchase', requireCsrf, asyncHandler(async (req, res) => {
  const result = await purchaseFlower(req.userId, req.params.id);
  res.status(201).json({ status: 'ok', ...result });
}));
export default router;

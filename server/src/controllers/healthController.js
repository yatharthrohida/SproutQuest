import { getHealthStatus } from '../services/healthService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getHealth = asyncHandler(async (_req, res) => {
  const { httpStatus, body } = await getHealthStatus();
  res.status(httpStatus).json(body);
});

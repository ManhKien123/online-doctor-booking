import { StatusCodes } from 'http-status-codes';

export const notFoundHandler = (_, res) => {
  res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Route not found' });
};

export const errorHandler = (err, _, res, __) => {
  console.error(err);
  res.status(err.status || StatusCodes.INTERNAL_SERVER_ERROR).json({
    success: false,
    message: err.message || 'Internal Server Error',
    errors: err.errors || []
  });
};

import swaggerJSDoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Online Doctor Booking API',
      version: '1.0.0',
      description: 'REST API for online doctor booking system'
    },
    servers: [{ url: 'http://localhost:3000' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
      }
    }
  },
  apis: []
};

export const swaggerSpec = swaggerJSDoc(options);
swaggerSpec.paths = {
  '/api/auth/register': { post: { summary: 'Register', responses: { '201': { description: 'Created' } } } },
  '/api/auth/login': { post: { summary: 'Login', responses: { '200': { description: 'OK' } } } },
  '/api/doctors': { get: { summary: 'Search doctors', responses: { '200': { description: 'OK' } } } },
  '/api/schedules/available-slots': { get: { summary: 'Get available slots', responses: { '200': { description: 'OK' } } } },
  '/api/appointments': {
    get: { summary: 'List appointments', security: [{ bearerAuth: [] }], responses: { '200': { description: 'OK' } } },
    post: { summary: 'Create appointment', security: [{ bearerAuth: [] }], responses: { '201': { description: 'Created' } } }
  },
  '/api/payments/appointments/{appointmentId}/create': { post: { summary: 'Create online payment', security: [{ bearerAuth: [] }], responses: { '200': { description: 'OK' } } } },
  '/api/payments/appointments/{appointmentId}/pay-at-clinic': { post: { summary: 'Confirm pay at clinic', security: [{ bearerAuth: [] }], responses: { '200': { description: 'OK' } } } },
  '/api/payments/{paymentId}/mock-callback': { post: { summary: 'Mock payment callback', responses: { '200': { description: 'OK' } } } },
  '/api/admin/dashboard': { get: { summary: 'Admin dashboard', security: [{ bearerAuth: [] }], responses: { '200': { description: 'OK' } } } }
};

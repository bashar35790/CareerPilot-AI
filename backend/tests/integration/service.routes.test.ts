import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../../src/index';

describe('service discovery and health routes', () => {
  it('serves service information at the root URL', async () => {
    const response = await request(app).get('/');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toMatchObject({
      service: 'careerpilot-backend',
      status: 'healthy',
      apiBase: '/api/v1',
      health: '/api/v1/health',
    });
  });

  it('answers HEAD probes at the root URL with a 200', async () => {
    const response = await request(app).head('/');

    expect(response.status).toBe(200);
  });

  it('serves the root-level health probe', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('healthy');
  });

  it('serves the versioned health probe', async () => {
    const response = await request(app).get('/api/v1/health');

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('healthy');
  });

  it('still returns a JSON 404 for unknown routes', async () => {
    const response = await request(app).get('/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });
});

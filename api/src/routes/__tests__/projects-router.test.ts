import request from 'supertest';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import app from '@/config/server/server';
import ProjectModel from '@/components/Projects/model';
import { buildProject, resetProjectFactory } from '@/tests/factories/projectFactory';
import { clearDatabase } from '@/tests/db-helper';

function makeAuthHeader(payload?: any) {
    const data = payload ?? { userId: 'test-user' };
    const token = jwt.sign(data, app.get('secret'));
    return `Bearer ${token}`;
}

describe('ProjectsRouter API', () => {
    beforeAll(async () => {
        // Ensure mongoose is connected to the in-memory server from global setup
        const state = mongoose.connection.readyState;
        if (state !== 1) {
            const uri = process.env.MONGO_URI as string;
            await mongoose.connect(uri);
        }
    });

    beforeEach(async () => {
        await clearDatabase();
        resetProjectFactory();
    });

    // Debe devolver lista vacía inicialmente
    test('GET /v1/projects returns empty array initially', async () => {
        const res = await request(app).get('/v1/projects').expect(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body).toHaveLength(0);
    });

    // Debe crear un proyecto (requiere autorización)
    test('POST /v1/projects creates a project (auth required)', async () => {
        const project = buildProject({ title: 'Proj A', description: 'Desc', version: '1.0.0', link: 'https://example.com', tag: 'demo', timestamp: 1 });

        const res = await request(app)
            .post('/v1/projects')
            .set('Authorization', makeAuthHeader())
            .send(project)
            .expect(201);

        expect(res.body).toMatchObject(project);
        expect(res.body._id).toBeDefined();

        const inDb = await ProjectModel.find({});
        expect(inDb).toHaveLength(1);
        expect(inDb[0].title).toBe('Proj A');
    });

    // Debe listar proyectos ordenados por timestamp ascendente
    test('GET /v1/projects returns projects sorted by timestamp asc', async () => {
        // Seed two projects out of order using factory
        await ProjectModel.create(buildProject({ title: 'B', description: '', version: '0.0.1', link: '', tag: 't', timestamp: 10 }) as any);
        await ProjectModel.create(buildProject({ title: 'A', description: '', version: '0.0.1', link: '', tag: 't', timestamp: 1 }) as any);

        const res = await request(app).get('/v1/projects').expect(200);
        expect(res.body.map((p: any) => p.title)).toEqual(['A', 'B']);
    });

    // Debe reemplazar un proyecto (elimina y crea el nuevo)
    test('PUT /v1/projects replaces a project (remove + insert)', async () => {
        const created = await ProjectModel.create({ title: 'Old', description: 'x', version: '0.0.1', link: '', tag: 't', timestamp: 5 });


       
        const replacement = {
            _id: created._id.toString(),
            title: 'New',
            description: 'y',
            version: '1.0.0',
            link: 'https://new',
            tag: 't2',
            timestamp: 6
        };

        const res = await request(app)
            .put('/v1/projects')
            .set('Authorization', makeAuthHeader())
            .send(replacement)
            .expect(201);

        expect(res.body.title).toBe('New');

        const all = await ProjectModel.find({});
        expect(all).toHaveLength(1);
        expect(all[0].title).toBe('New');
    });

    // Debe eliminar un proyecto por id
    test('DELETE /v1/projects removes a project by id', async () => {
        const created = await ProjectModel.create({ title: 'ToRemove', description: '', version: '0.0.1', link: '', tag: 't', timestamp: 2 });

        const res = await request(app)
            .delete('/v1/projects')
            .set('Authorization', makeAuthHeader())
            .send({ id: created._id.toString() })
            .expect(200);

        expect(res.body._id).toBe(created._id.toString());

        const remaining = await ProjectModel.find({});
        expect(remaining).toHaveLength(0);
    });

    // Debe fallar sin cabecera Authorization en rutas protegidas
    test('Protected routes fail without Authorization header', async () => {
        const project = { title: 'X', description: '', version: '0.0.1', link: '', tag: 't', timestamp: 1 };
        await request(app).post('/v1/projects').send(project).expect(400);
        await request(app).put('/v1/projects').send({}).expect(400);
        await request(app).delete('/v1/projects').send({ id: '123' }).expect(400);
    });
});

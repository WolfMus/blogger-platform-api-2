import { HttpStatus, INestApplication, ValidationPipe } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Connection } from 'mongoose';
import { App } from 'supertest/types';
import { AppModule } from '../../../src/app.module';
import request from 'supertest';
import { QuestionViewModel } from '../../../src/modules/quiz-game/dto/question/question-view-model';

describe('Quiz', () => {
  let app: INestApplication<App>;
  let connection: Connection;
  let createdQuestionId: string;

  beforeAll(async () => {
    const testingModuleBuilder = Test.createTestingModule({
      imports: [AppModule],
    });
    const moduleFixture: TestingModule = await testingModuleBuilder.compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
      }),
    );
    await app.init();

    // получаем подключение к базе данных
    connection = moduleFixture.get<Connection>(getConnectionToken());

    // очистка всех коллекций в тестовой базе данных
    // надо тут поменять
    if (connection.db) {
      const collections = await connection.db?.listCollections().toArray();
      for (const collection of collections) {
        await connection.db?.collection(collection.name).deleteMany({});
      }
    }

    const createdQuestion = await request(app.getHttpServer())
      .post('/sa/quiz/questions')
      .auth('admin', 'qwerty')
      .send({
        body: 'What is 2 + 2?',
        correctAnswers: ['1', '2', '4'],
      });
    createdQuestionId = (createdQuestion.body as QuestionViewModel).id;
  });
  afterAll(async () => {
    await app.close();
  });

  it('sa/quiz/questions/:id (PUT) should update question by id', async () => {
    const dto = {
      body: 'What is 3 + 3?',
      correctAnswers: ['1', '2', '3'],
    };
    await request(app.getHttpServer())
      .put(`/sa/quiz/questions/${createdQuestionId}`)
      .auth('admin', 'qwerty')
      .send(dto)
      .expect(HttpStatus.NO_CONTENT);
  });

  it('Pagination test', async () => {
    const response = await request(app.getHttpServer())
      .get('/pair-game-quiz/users/top')
      .query({
        sort: ['avgScores desc', 'winsCount asc'],
        pageNumber: 1,
        pageSize: 10,
      });

    console.log('Status: ', response.status);
    console.log('Body with sort: ', JSON.stringify(response.body, null, 2));
    console.log('=====================');

    const response1 = await request(app.getHttpServer())
      .get('/pair-game-quiz/users/top')
      .query({
        pageNumber: 1,
        pageSize: 10,
      });

    console.log('Status: ', response1.status);
    console.log('Body without sort: ', JSON.stringify(response1.body, null, 2));
    console.log('=====================');
  });

  it('Finish game with queue test', async () => {
    // const user1 = {
    //   login: '111',
    //   password: 'qwerty',
    //   email: '11@gmail.com',
    // };
    // const user2 = {
    //   login: '222',
    //   password: 'qwerty',
    //   email: '22@gmail.com',
    // };

    // await request(app.getHttpServer())
    //   .post('/sa/users')
    //   .auth('admin', 'qwerty')
    //   .send(user1)
    //   .expect(HttpStatus.OK);
    // await request(app.getHttpServer())
    //   .post('/sa/users')
    //   .auth('admin', 'qwerty')
    //   .send(user2)
    //   .expect(HttpStatus.OK);
    const firstUserLogin = {
      loginOrEmail: '111',
      password: 'qwerty',
    };
    const secondUserLogin = {
      loginOrEmail: '222',
      password: 'qwerty',
    };
    const firstUserSession = await request(app.getHttpServer())
      .post('/auth/login')
      .send(firstUserLogin)
      .expect(HttpStatus.OK);
    const firstUserAccessToken = (
      firstUserSession.body as { accessToken: string }
    ).accessToken;

    const secondUserSession = await request(app.getHttpServer())
      .post('/auth/login')
      .send(secondUserLogin)
      .expect(HttpStatus.OK);
    const secondUserAccessToken = (
      secondUserSession.body as { accessToken: string }
    ).accessToken;

    await request(app.getHttpServer())
      .post('/pair-game-quiz/pairs/connection')
      .set('Authorization', `Bearer ${firstUserAccessToken}`)
      .expect(HttpStatus.OK);
    await request(app.getHttpServer())
      .post('/pair-game-quiz/pairs/connection')
      .set('Authorization', `Bearer ${secondUserAccessToken}`)
      .expect(HttpStatus.OK);

    for (let i = 0; i < 5; i++) {
      await request(app.getHttpServer())
        .post('/pair-game-quiz/pairs/my-current/answers')
        .set('Authorization', `Bearer ${firstUserAccessToken}`)
        .send({ answer: 'Correct Answer' })
        .expect(HttpStatus.OK);
    }

    await new Promise<void>((resolve) => {
      setTimeout(() => resolve(), 1000);
    });

    for (let i = 0; i < 3; i++) {
      await request(app.getHttpServer())
        .post('/pair-game-quiz/pairs/my-current/answers')
        .set('Authorization', `Bearer ${secondUserAccessToken}`)
        .send({ answer: 'Correct Answer' })
        .expect(HttpStatus.OK);
    }

    await new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        request(app.getHttpServer())
          .post('/pair-game-quiz/pairs/my-current/answers')
          .set('Authorization', `Bearer ${secondUserAccessToken}`)
          .send({ answer: 'Correct Answer' })
          .expect(HttpStatus.OK)
          .then(() => resolve())
          .catch((err: unknown) =>
            reject(err instanceof Error ? err : new Error(String(err))),
          );
      }, 11000);
    });
  }, 15000);
});

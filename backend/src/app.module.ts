import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ArticlesModule } from './modules/articles/articles.module';
import { TagsModule } from './modules/tags/tags.module';
import { UploadModule } from './modules/upload/upload.module';
import { LearnModule } from './modules/learn/learn.module';
import { JwtAuthGuard } from './modules/auth/jwt-auth.guard';
import { User } from './modules/users/user.entity';
import { Article } from './modules/articles/article.entity';
import { Tag } from './modules/tags/tag.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get('DB_HOST', '127.0.0.1'),
        port: Number(config.get('DB_PORT', 3306)),
        username: config.get('DB_USER', 'nest'),
        password: config.get('DB_PASSWORD', 'nest123'),
        database: config.get('DB_NAME', 'nest_learning'),
        entities: [User, Article, Tag],
        synchronize: true, // 学习项目可用；生产请改 migration
      }),
    }),
    AuthModule,
    UsersModule,
    ArticlesModule,
    TagsModule,
    UploadModule,
    LearnModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}

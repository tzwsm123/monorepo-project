import { existsSync, mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';

/** 上传成功后返回给前端的结构 */
export type UploadResult = {
  /** 用户原始文件名 */
  originalName: string;
  /** 服务器落盘后的文件名（防冲突已重命名） */
  filename: string;
  /** 字节大小 */
  size: number;
  /** MIME 类型，如 image/png */
  mimetype: string;
  /** 可通过静态目录访问的相对 URL */
  url: string;
  /** 教学提示文案 */
  tip: string;
};

const uploadDir = join(process.cwd(), 'uploads');
if (!existsSync(uploadDir)) mkdirSync(uploadDir, { recursive: true });

@ApiTags('upload')
@ApiBearerAuth()
@Controller('upload')
export class UploadController {
  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: uploadDir,
        filename: (_req, file, cb) => {
          const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
          cb(null, `${unique}${extname(file.originalname)}`);
        },
      }),
      limits: { fileSize: 2 * 1024 * 1024 },
    }),
  )
  upload(@UploadedFile() file: Express.Multer.File): UploadResult {
    return {
      originalName: file.originalname,
      filename: file.filename,
      size: file.size,
      mimetype: file.mimetype,
      url: `/uploads/${file.filename}`,
      tip: '演示：文件落在 backend/uploads，生产常改对象存储（OSS/S3）',
    };
  }
}

import { Module } from '@nestjs/common';
import { CastingService } from './casting.service';
import { CastingController } from './casting.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [CastingController],
  providers: [CastingService],
  exports: [CastingService],
})
export class CastingModule {}

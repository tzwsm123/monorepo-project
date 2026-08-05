import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Tag } from './tag.entity';

@Injectable()
export class TagsService {
  constructor(
    @InjectRepository(Tag)
    private readonly tagsRepo: Repository<Tag>,
  ) {}

  findAll() {
    return this.tagsRepo.find({ order: { id: 'ASC' } });
  }

  async findOrCreateMany(names: string[]) {
    const unique = [...new Set(names.map((n) => n.trim()).filter(Boolean))];
    if (unique.length === 0) return [];

    const existing = await this.tagsRepo.find({
      where: { name: In(unique) },
    });
    const existingNames = new Set(existing.map((t) => t.name));
    const toCreate = unique
      .filter((name) => !existingNames.has(name))
      .map((name) => this.tagsRepo.create({ name }));

    const created = toCreate.length
      ? await this.tagsRepo.save(toCreate)
      : [];
    return [...existing, ...created];
  }
}

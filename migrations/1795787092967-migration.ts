import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1795787092967 implements MigrationInterface {
    name = 'Migration1795787092967'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "playerStatistic" ALTER COLUMN "avgScores" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "playerStatistic" ALTER COLUMN "avgScores" SET NOT NULL`);
    }

}

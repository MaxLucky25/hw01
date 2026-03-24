import {
    type MigrationInterface,
    type QueryRunner,
    TableForeignKey,
} from 'typeorm';

export class CreateForeignKeys1774372405771 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createForeignKey(
            'vinyls',
            new TableForeignKey({
                name: 'FK_vinyl_review',
                columnNames: ['first_review_id'],
                referencedTableName: 'reviews',
                referencedColumnNames: ['id'],
                onDelete: 'SET NULL',
            })
        );

        await queryRunner.createForeignKey(
            'reviews',
            new TableForeignKey({
                name: 'FK_review_vinyl_id',
                columnNames: ['vinyl_id'],
                referencedTableName: 'vinyls',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            })
        );

        await queryRunner.createForeignKey(
            'reviews',
            new TableForeignKey({
                name: 'FK_review_user_id',
                columnNames: ['user_id'],
                referencedTableName: 'users',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            })
        );

        await queryRunner.createForeignKey(
            'purchases',
            new TableForeignKey({
                name: 'FK_purchase_user_id',
                columnNames: ['user_id'],
                referencedTableName: 'users',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            })
        );

        await queryRunner.createForeignKey(
            'purchases',
            new TableForeignKey({
                name: 'FK_purchase_vinyl_id',
                columnNames: ['vinyl_id'],
                referencedTableName: 'vinyls',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            })
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropForeignKey('purchases', 'FK_purchase_vinyl_id');
        await queryRunner.dropForeignKey('purchases', 'FK_purchase_user_id');
        await queryRunner.dropForeignKey('reviews', 'FK_review_user_id');
        await queryRunner.dropForeignKey('reviews', 'FK_review_vinyl_id');
        await queryRunner.dropForeignKey('vinyls', 'FK_vinyl_review');
    }
}

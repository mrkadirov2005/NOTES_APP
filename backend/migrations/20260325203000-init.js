'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.sequelize.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto";', { transaction });

      await queryInterface.sequelize.query(
        `
        CREATE TABLE IF NOT EXISTS users (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          name VARCHAR(120) NOT NULL,
          email VARCHAR(160) NOT NULL UNIQUE,
          password_hash VARCHAR(255) NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        `,
        { transaction }
      );

      await queryInterface.sequelize.query(
        `
        CREATE TABLE IF NOT EXISTS notes (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          owner_id UUID NOT NULL,
          title VARCHAR(200) NOT NULL,
          content TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          CONSTRAINT fk_notes_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
        );
        `,
        { transaction }
      );

      await queryInterface.sequelize.query(
        `
        CREATE TABLE IF NOT EXISTS note_collaborators (
          note_id UUID NOT NULL,
          user_id UUID NOT NULL,
          role VARCHAR(20) NOT NULL DEFAULT 'editor',
          added_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          CONSTRAINT fk_collaborators_note FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE,
          CONSTRAINT fk_collaborators_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          CONSTRAINT uniq_note_collaborator UNIQUE (note_id, user_id)
        );
        `,
        { transaction }
      );

      await queryInterface.sequelize.query(
        `
        CREATE TABLE IF NOT EXISTS note_versions (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          note_id UUID NOT NULL,
          content TEXT NOT NULL,
          created_by UUID,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          CONSTRAINT fk_versions_note FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE,
          CONSTRAINT fk_versions_user FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
        );
        `,
        { transaction }
      );

      await queryInterface.sequelize.query(
        `
        CREATE TABLE IF NOT EXISTS comments (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          note_id UUID NOT NULL,
          user_id UUID NOT NULL,
          body TEXT NOT NULL,
          resolved BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          CONSTRAINT fk_comments_note FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE,
          CONSTRAINT fk_comments_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        `,
        { transaction }
      );
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.sequelize.query('DROP TABLE IF EXISTS comments;', { transaction });
      await queryInterface.sequelize.query('DROP TABLE IF EXISTS note_versions;', { transaction });
      await queryInterface.sequelize.query('DROP TABLE IF EXISTS note_collaborators;', { transaction });
      await queryInterface.sequelize.query('DROP TABLE IF EXISTS notes;', { transaction });
      await queryInterface.sequelize.query('DROP TABLE IF EXISTS users;', { transaction });
    });
  }
};

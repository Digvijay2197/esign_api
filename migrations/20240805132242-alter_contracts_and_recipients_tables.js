'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      await queryInterface.addColumn('contracts', 'submitted_mid_recipients_id', {
        type: Sequelize.DataTypes.JSON,
        defaultValue: []
      }, { transaction });
      await queryInterface.addColumn('contracts', 'mid_recipients_count', {
        type: Sequelize.DataTypes.INTEGER,
        defaultValue: 0
      }, { transaction });
      await queryInterface.addColumn('recipients', 'type', {
        type: Sequelize.DataTypes.STRING,
        defaultValue: 'recipient'
      }, { transaction });
      await queryInterface.addColumn('recipients', 'authentication', {
        type: Sequelize.DataTypes.STRING,
        defaultValue: null
      }, { transaction });
      await queryInterface.addColumn('recipients', 'conversational_form_link', {
        type: Sequelize.DataTypes.STRING,
        defaultValue: null
      }, { transaction });
      await transaction.commit();
    } catch(error) {
      await transaction.rollback();
      console.error(error);
    }
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
  }
};

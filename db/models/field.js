
module.exports = (sequelize, DataTypes) => {
    const field = sequelize.define('fields', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },
        field_name: {
            type: DataTypes.STRING,
            defaultValue: null,
        },
        field_value: {
            type: DataTypes.STRING,
            defaultValue: null,
        },
        recipient_id: {
            type: DataTypes.UUID,
            foreignKey: true,
            onDelete: 'cascade',
            references: {
                model: 'recipients',
                key: 'id'
            }

        }
    })

    return field;
};
module.exports = (sequelize, DataTypes) => {
    const userSignatures = sequelize.define('user_signatures', {
        email:{
            type: DataTypes.STRING,
            allowNull: false
        },
        signature_name: {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: null
        },
        type: {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: null
        },
        signature_url: {
            type: DataTypes.STRING,
            defaultValue: null
        }
    },{
        timestamps: true,
        underscored: true
    });
    
    return userSignatures;
}
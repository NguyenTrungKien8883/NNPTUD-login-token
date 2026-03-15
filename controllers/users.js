let userModel = require("../schemas/users");
let bcrypt = require('bcrypt')
let jwt = require('jsonwebtoken')
let fs = require('fs')

const privateKey = fs.readFileSync('./private.pem', 'utf8');
const publicKey = fs.readFileSync('./public.pem', 'utf8');

module.exports = {
    CreateAnUser: async function (username, password, email, role, fullName, avatarUrl, status, loginCount) {
        let newItem = new userModel({
            username: username,
            password: password,
            email: email,
            fullName: fullName || "",
            avatarUrl: avatarUrl || "https://i.sstatic.net/l60Hf.png",
            status: status || false,
            role: role,
            loginCount: loginCount || 0
        });
        await newItem.save();
        return newItem;
    },

    GetAllUser: async function () {
        return await userModel.find({ isDeleted: false })
    },

    GetUserById: async function (id) {
        try {
            return await userModel.findOne({ isDeleted: false, _id: id })
        } catch (error) {
            return false;
        }
    },

    ChangePassword: async function (userId, oldPassword, newPassword) {
        let user = await userModel.findOne({ _id: userId, isDeleted: false })
        if (!user) return false;

        if (!bcrypt.compareSync(oldPassword, user.password)) {
            return false;
        }

        user.password = newPassword;
        await user.save();
        return true;
    },

    QueryLogin: async function (username, password) {
        if (!username || !password) return false;

        let user = await userModel.findOne({
            username: username,
            isDeleted: false
        })
        if (user && bcrypt.compareSync(password, user.password)) {
            return jwt.sign({ id: user._id }, privateKey, {
                algorithm: 'RS256',
                expiresIn: '1d'
            });
        }
        return false;
    }
}